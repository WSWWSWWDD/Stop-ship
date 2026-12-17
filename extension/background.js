// Runs checks for content scripts, so backend requests come from the
// extension (no page CORS limits) and all go through api.js.
importScripts("api.js");

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg.type !== "check") return;
  checkItem(msg.listing).then(
    (data) => reply({ data }),
    (err) => reply({ error: err.message })
  );
  return true; // reply asynchronously
});
