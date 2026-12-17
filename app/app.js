const $ = (id) => document.getElementById(id);
let file = null;

function pick(f) {
  if (!f || !f.type.startsWith("image/")) return;
  file = f;
  $("preview").src = URL.createObjectURL(f);
  $("preview").hidden = false;
  $("dropText").textContent = f.name;
  $("go").disabled = false;
  $("result").hidden = true;
}

$("file").addEventListener("change", (e) => pick(e.target.files[0]));
$("drop").addEventListener("dragover", (e) => { e.preventDefault(); $("drop").classList.add("over"); });
$("drop").addEventListener("dragleave", () => $("drop").classList.remove("over"));
$("drop").addEventListener("drop", (e) => {
  e.preventDefault();
  $("drop").classList.remove("over");
  pick(e.dataTransfer.files[0]);
});

$("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!file) return;
  $("go").disabled = true;
  $("result").hidden = true;
  showStatus("Checking…");
  try {
    const price = $("price").value;
    const data = await checkItem({ file, price: price ? Number(price) : null });
    render(data);
    $("status").hidden = true;
  } catch (err) {
    showStatus(err.message || "Something went wrong.", true);
  }
  $("go").disabled = false;
});

function showStatus(text, isError) {
  $("status").textContent = text;
  $("status").classList.toggle("error", !!isError);
  $("status").hidden = false;
}

const LABELS = {
  likely: "Likely dropshipped",
  possible: "Possibly dropshipped",
  unlikely: "Probably not dropshipped",
};

function money(n, cur) {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: cur || "USD" }).format(n);
}

function render(d) {
  const v = $("verdict");
  v.className = "verdict " + d.verdict;
  v.textContent = LABELS[d.verdict] + " · " + Math.round(d.confidence * 100) + "% confidence";

  $("reasons").replaceChildren(...d.reasons.map((r) => Object.assign(document.createElement("li"), { textContent: r })));

  $("noMatches").hidden = d.matches.length > 0;
  $("matches").replaceChildren(...d.matches.map((m) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = m.url;
    a.target = "_blank";
    a.rel = "noopener";
    const name = document.createElement("span");
    name.className = "name";
    name.innerHTML = "<b></b><small></small>";
    name.querySelector("b").textContent = m.marketplace;
    name.querySelector("small").textContent = m.title + " · " + Math.round(m.similarity * 100) + "% match";
    const price = document.createElement("span");
    price.className = "price";
    price.textContent = money(m.price, m.currency);
    if (d.listingPrice) {
      const save = document.createElement("small");
      save.textContent = "save " + money(d.listingPrice - m.price, m.currency);
      if (d.listingPrice > m.price) price.append(save);
    }
    a.append(name, price);
    li.append(a);
    return li;
  }));

  $("result").hidden = false;
}
