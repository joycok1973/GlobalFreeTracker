# web-app — fallback carrier picker

A single self-contained `index.html` (vanilla HTML/CSS/JS, no build step) used as the
extension's **fallback carrier selector**: when the extension can't auto-detect the
carrier, it opens this page (`?refno=<number>`); the user picks a carrier, and the page
sends the chosen SCAC back to the extension via `window.postMessage`.

It replaced the old Angular app (now `../not-using-angular-app`, unused): same behavior,
a few KB instead of a ~1.3 MB Angular bundle.

## Deploy
Host `index.html` at the URL configured in the extension's `MANUAL_SELECT_URL`
(`chrome-extension/background.js`), currently
`https://tracking.globaltechmentor.com/extension/tracker.html` (copy it to
`../deploy/tracker.html` first). The same host must be listed in the manifest's
`content_scripts.matches` so the page can talk to the extension.

For local dev, serve this folder on port 8080 (already allowed in the manifest):
`python -m http.server 8080 --bind 127.0.0.1 --directory web-app` from the repo root,
then open `http://localhost:8080/index.html?refno=TGHU1234567`. Point
`MANUAL_SELECT_URL` at it temporarily if you want the extension to open the local copy.

## Maintenance
The `CARRIERS` array (name + SCAC) is inline in `index.html`. Keep the SCAC codes in
sync with `chrome-extension/carriers/*.js`.
