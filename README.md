# MBL And Container Tracker — Chrome Extension + Web App

Select an MBL, booking or container number on any web page, right-click, and choose
**Track Shipment**. The extension detects the carrier, opens its tracking page, and
fills in and submits the search for you.

If the carrier can't be detected, the extension opens the **web app**, a lightweight
HTML/JavaScript page where you pick the carrier with one click.

Full product docs are in [kb/](kb/README.md).

---

## Project structure

```
chrome-extension/        ← the extension (load this folder unpacked)
  manifest.json
  background.js          ← context menu, carrier detection, tab + fill orchestration
  content-script.js      ← bridge between the web app and the extension
  offscreen.html/.js     ← clipboard copy (MV3 service workers have no DOM)
  engine/fill-engine.js  ← injected into carrier pages: consent → type → submit
  carriers/*.js          ← one config per carrier (prefixes, URL, selectors)

web-app/                 ← fallback carrier picker (one static index.html, no build)
deploy/                  ← hosted files: tracker.html (= web-app/index.html), privacy policy
kb/                      ← PRDs / knowledge base
dist/                    ← release zips for the Chrome Web Store
```

`not-using-angular-app/` is the old Angular picker. It has been replaced by `web-app/`
and is not used.

---

## How it works

```
Select text → right-click → "Track Shipment"
    │
    ▼
background.js: classify (container vs BL) → detect carrier from 4-char prefix
    │                                   │
 detected                          not detected
    │                                   │
    │                                   ▼
    │                 web app (tracker.html?v=<ver>&refno=<no>)
    │                    user clicks a carrier
    │                    window.postMessage({ action:'OPEN_SHIPPING_URL', bookingNo, scac })
    │                    → content-script.js → background.js
    ▼                                   ▼
Carrier tracking page opens → fill engine dismisses cookies, sets search type,
enters the number and submits. The number is also copied to the clipboard.
```

---

## Setup

### Load the extension
1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select the `chrome-extension/` folder.
3. Select a number on any page → right-click → **Track Shipment**.

### Web app
- Production: `https://tracking.globaltechmentor.com/extension/tracker.html`
  (`MANUAL_SELECT_URL` in `background.js`).
- Local test: serve `web-app/` on port 8080 (this is the `web-app` config in
  `.claude/launch.json`):

  ```bash
  python -m http.server 8080 --bind 127.0.0.1 --directory web-app
  ```

  Open `http://localhost:8080/index.html?refno=TGHU1234567`. The manifest already lets
  the content script run on `localhost:8080`. To make the extension's fallback open the
  local copy, temporarily set `MANUAL_SELECT_URL` to `http://localhost:8080/index.html`.

### Deploy the web app
Copy `web-app/index.html` to `deploy/tracker.html` and upload it to the host.

---

## Release
1. Bump `version` in `chrome-extension/manifest.json` (this also cache-busts the web app).
2. Zip `chrome-extension/` → `dist/mbl-container-tracker-<version>.zip`.
3. Upload to the Chrome Web Store.
