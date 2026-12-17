// The only place the extension talks to the backend. Keep in step with app/api.js.
// Set API_BASE to the real backend URL once the backend PR merges, and add that
// URL to host_permissions in manifest.json. While it is empty, results come from local mock data below.
const API_BASE = "";

// Check an item. Pass { file } for an uploaded photo, or
// { imageUrl, title, price, pageUrl } for a listing.
// Resolves to:
// {
//   verdict: "likely" | "possible" | "unlikely",   // likely dropshipped?
//   confidence: 0..1,
//   reasons: [string],
//   listingPrice: number | null,
//   matches: [{ marketplace, title, price, currency, url, image, similarity }]
// }
async function checkItem(input) {
  if (!API_BASE) return mockCheck(input);

  let res;
  if (input.file) {
    const form = new FormData();
    form.append("image", input.file);
    res = await fetch(API_BASE + "/api/check", { method: "POST", body: form });
  } else {
    res = await fetch(API_BASE + "/api/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  }
  if (!res.ok) throw new Error("Check failed (" + res.status + ")");
  return res.json();
}

// ---- Mock data (used only while API_BASE is empty) ----

function mockCheck(input) {
  const seedText = input.file ? input.file.name + input.file.size : (input.imageUrl || "") + (input.title || "");
  let seed = 0;
  for (const ch of seedText) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;

  const title = input.title || "Wireless earbuds with charging case";
  const q = encodeURIComponent(title.slice(0, 80));
  const listingPrice = input.price != null ? Number(input.price) : null;
  const base = listingPrice || 30;
  const verdicts = ["likely", "likely", "possible", "unlikely"];
  const verdict = verdicts[seed % verdicts.length];

  const reasons = {
    likely: [
      "Same photo found on several mass-market seller listings",
      "Background and watermark-cropping match supplier stock images",
      "Price is well above the supplier price",
    ],
    possible: [
      "Similar items exist on mass-market sites, but the photo is not an exact match",
      "Product is a common generic design",
    ],
    unlikely: ["No close photo matches on mass-market seller sites", "Photo looks original (no stock-image signs)"],
  }[verdict];

  const markets = [
    ["AliExpress", "https://www.aliexpress.com/wholesale?SearchText=" + q, 0.18],
    ["Temu", "https://www.temu.com/search_result.html?search_key=" + q, 0.22],
    ["Alibaba", "https://www.alibaba.com/trade/search?SearchText=" + q, 0.12],
    ["DHgate", "https://www.dhgate.com/wholesale/search.do?searchkey=" + q, 0.2],
  ];
  const count = verdict === "unlikely" ? 1 : verdict === "possible" ? 2 : 4;
  const matches = markets.slice(0, count).map(([marketplace, url, ratio], i) => ({
    marketplace,
    title: title,
    price: Math.max(0.99, Math.round(base * ratio * 100) / 100),
    currency: "USD",
    url,
    image: input.imageUrl || null,
    similarity: verdict === "likely" ? 0.95 - i * 0.04 : 0.7 - i * 0.08,
  }));
  matches.sort((a, b) => a.price - b.price);

  const confidence = { likely: 0.88, possible: 0.6, unlikely: 0.8 }[verdict];
  return new Promise((r) => setTimeout(() => r({ verdict, confidence, reasons, listingPrice, matches }), 600));
}
