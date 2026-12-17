# Chrome extension

Load it: `chrome://extensions` → turn on Developer mode → **Load unpacked** → pick this folder. Open any product page and click the Stop-ship icon.

The popup reads the product image, title and price from the page (JSON-LD, Open Graph or schema.org markup) and sends them to `api.js`. While `API_BASE` is empty it returns mock results; set it to the backend URL and add that URL to `host_permissions` in `manifest.json`.

## Depop overlay

On depop.com, every listing tile gets a badge as it scrolls into view: red "Likely dropshipped", amber "Maybe dropshipped" or green "Looks original". Red and amber badges show the cheapest match; click the badge to open it. Checks run in `background.js` through `api.js`, so the real backend only needs to be set in one place. Depop's markup can change; tiles are found as links to `/products/` that contain an image (`depop.js`).
