# Chrome extension

Load it: `chrome://extensions` → turn on Developer mode → **Load unpacked** → pick this folder. Open any product page and click the Stop-ship icon.

The popup reads the product image, title and price from the page (JSON-LD, Open Graph or schema.org markup) and sends them to `api.js`. While `API_BASE` is empty it returns mock results; set it to the backend URL and add that URL to `host_permissions` in `manifest.json`.
