# Stop-ship Chrome extension

## Install (no coding needed)

1. Download `stop-ship-extension.zip` and unzip it (right-click → Extract All on Windows).
2. In Chrome, go to `chrome://extensions`.
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and pick the unzipped `stop-ship-extension` folder.
5. Open depop.com and scroll. Each listing gets a badge.

## What it does on Depop

As listings scroll into view, each one gets a badge on its photo:

- **Red, "Likely dropshipped"**, **amber, "Maybe dropshipped"** or **green, "Looks secondhand"**.
- Click a badge to see why, plus one-click reverse image searches (Google Lens, Yandex, Bing) and AliExpress and Temu searches to find the same item cheaper.

The badge is worked out automatically from these signs:

- Supplier-style photo: clean white or flat studio background (`background.js` samples the photo's edges).
- Odd prices like $24.30 that come from a markup formula.
- Listed as brand new.
- Made-up all-caps factory brand names (e.g. "SDNGED").
- Store-style wording: long delivery windows, "processing time", "multiple colours available", mentions of AliExpress, Temu or SHEIN.

It does **not** automatically reverse image search every listing: there's no free service for that. The reverse image search is the one-click links in the panel. The badge is an estimate, not proof.

## Other shopping sites

Click the toolbar icon on any product page. The popup reads the product and calls `api.js`. While `API_BASE` in `api.js` is empty, that popup shows **sample data**. It becomes real once the backend URL is set there and added to `host_permissions` in `manifest.json`.
