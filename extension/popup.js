const $ = (id) => document.getElementById(id);

// Runs inside the shopping page: pull the main image, title and price
// from standard product markup (JSON-LD, Open Graph, schema.org itemprop).
function readListing() {
  const meta = (sel) => document.querySelector(sel)?.content || null;
  let product = null;
  for (const s of document.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const items = [].concat(JSON.parse(s.textContent));
      const all = items.flatMap((i) => i["@graph"] || [i]);
      product = all.find((i) => [].concat(i["@type"]).includes("Product"));
      if (product) break;
    } catch (e) {}
  }
  const offer = product && [].concat(product.offers || [])[0];
  let image = product && [].concat(product.image || [])[0];
  if (image && typeof image === "object") image = image.url;
  const priceText =
    offer?.price ?? offer?.lowPrice ??
    meta('meta[property="product:price:amount"]') ?? meta('meta[property="og:price:amount"]') ??
    document.querySelector('[itemprop="price"]')?.getAttribute("content") ??
    document.querySelector('[itemprop="price"]')?.textContent;
  const price = priceText != null ? parseFloat(String(priceText).replace(/[^0-9.]/g, "")) : null;
  return {
    title: product?.name || meta('meta[property="og:title"]') || document.title,
    imageUrl: image || meta('meta[property="og:image"]') || document.querySelector("main img, img")?.src || null,
    price: Number.isFinite(price) ? price : null,
    pageUrl: location.href,
  };
}

const LABELS = { likely: "Likely dropshipped", possible: "Possibly dropshipped", unlikely: "Probably not dropshipped" };
const money = (n, cur) => new Intl.NumberFormat(undefined, { style: "currency", currency: cur || "USD" }).format(n);

async function run() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const [{ result: listing }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: readListing });
    if (!listing.imageUrl) throw new Error("No product image found on this page.");

    $("img").src = listing.imageUrl;
    $("title").textContent = listing.title;
    $("price").textContent = listing.price != null ? money(listing.price) : "Price not found";
    $("item").hidden = false;
    $("status").textContent = "Checking…";

    render(await checkItem(listing));
    $("status").hidden = true;
  } catch (err) {
    $("status").textContent = err.message.includes("Cannot access")
      ? "This page can't be checked. Open a product page and try again."
      : err.message;
    $("status").classList.add("error");
  }
}

function render(d) {
  $("verdict").className = "verdict " + d.verdict;
  $("verdict").textContent = LABELS[d.verdict] + " · " + Math.round(d.confidence * 100) + "%";
  $("reasons").replaceChildren(...d.reasons.map((r) => Object.assign(document.createElement("li"), { textContent: r })));
  $("noMatches").hidden = d.matches.length > 0;
  $("matches").replaceChildren(...d.matches.map((m) => {
    const li = document.createElement("li");
    const a = Object.assign(document.createElement("a"), { href: m.url, target: "_blank", rel: "noopener" });
    const name = Object.assign(document.createElement("b"), { textContent: m.marketplace });
    const price = Object.assign(document.createElement("span"), { textContent: money(m.price, m.currency) });
    if (d.listingPrice > m.price) {
      price.append(Object.assign(document.createElement("small"), { textContent: " save " + money(d.listingPrice - m.price, m.currency) }));
    }
    a.append(name, price);
    li.append(a);
    return li;
  }));
  $("result").hidden = false;
}

run();
