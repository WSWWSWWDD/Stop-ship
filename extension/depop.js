// Depop: as listings scroll into view, check each one and put a badge on it.
const LABELS = { likely: "Likely dropshipped", possible: "Maybe dropshipped", unlikely: "Looks original" };
const seen = new WeakSet();

const observer = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    observer.unobserve(e.target);
    check(e.target);
  }
}, { rootMargin: "200px" });

function findTiles() {
  for (const link of document.querySelectorAll('a[href*="/products/"]')) {
    if (seen.has(link) || !link.querySelector("img")) continue;
    seen.add(link);
    observer.observe(link);
  }
}

function check(link) {
  const img = link.querySelector("img");
  const listing = {
    imageUrl: img.currentSrc || img.src,
    title: img.alt || link.textContent.trim().slice(0, 100),
    price: parsePrice(link.textContent),
    pageUrl: link.href,
  };
  const badge = addBadge(link, "sship-loading", "Checking…");
  chrome.runtime.sendMessage({ type: "check", listing }, (res) => {
    if (!res || res.error) return badge.remove();
    const d = res.data;
    badge.className = "sship-badge sship-" + d.verdict;
    badge.textContent = LABELS[d.verdict];
    const cheapest = d.matches[0];
    if (cheapest && d.verdict !== "unlikely") {
      badge.title = "Open the cheaper listing";
      badge.textContent += ` · ${cheapest.marketplace} $${cheapest.price.toFixed(2)}`;
      badge.onclick = (ev) => { ev.preventDefault(); ev.stopPropagation(); window.open(cheapest.url, "_blank", "noopener"); };
    }
  });
}

function parsePrice(text) {
  const m = text.match(/[$£€]\s?(\d+(?:[.,]\d{2})?)/);
  return m ? parseFloat(m[1].replace(",", ".")) : null;
}

function addBadge(link, cls, text) {
  const host = link.querySelector("img").parentElement;
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  const badge = document.createElement("span");
  badge.className = "sship-badge " + cls;
  badge.textContent = text;
  host.append(badge);
  return badge;
}

findTiles();
new MutationObserver(findTiles).observe(document.body, { childList: true, subtree: true });
