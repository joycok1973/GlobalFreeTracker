# PRD — Carrier Picker Web App (Shipment Tracking)

| | |
|---|---|
| **Product** | Shipment Tracking — carrier picker for the MBL And Container Tracker extension |
| **Type** | One static HTML page (plain HTML/CSS/JS, no build step, no dependencies) |
| **Source** | `web-app/index.html` (deployed copy: `deploy/tracker.html`, identical) |
| **Live URL** | `https://tracking.globaltechmentor.com/extension/tracker.html` |
| **Companion** | [chrome-extension-prd.md](chrome-extension-prd.md) |
| **Last reviewed** | 2026-11-09 |

---

## 1. Problem

The extension picks the carrier from the number's 4-letter prefix. Some numbers have no
known prefix:

- leased containers (TGHU, CAIU, FCIU, …) that don't belong to any one carrier,
- house BLs, booking numbers or numbers without a SCAC prefix,
- carriers with no `containerPrefixes` configured (Sea-Lead, Seth, Vanguard).

The user needs a quick way to say which carrier it is, without retyping the number.

## 2. Goal

A page the extension opens **already filled with the number**, where **one click on a
carrier** opens that carrier's tracking page with the search run.

### Non-goals
- Detecting the carrier (that logic lives only in the extension).
- Working without the extension. The page has no backend and can't open a carrier on
  its own.
- Accounts, history or analytics.

## 3. User flow

```
User right-clicks "TGHU1234567" → Track Shipment
   │  (extension: no carrier detected; number copied to clipboard)
   ▼
New tab: tracker.html?v=1.0.6&refno=TGHU1234567
   │  input already filled and upper-cased
   ▼
User clicks a carrier chip, e.g. "MSC"
   │  window.postMessage({ action:'OPEN_SHIPPING_URL', bookingNo, scac:'MSCU' }, '*')
   ▼
Extension content script → background
   │  the SAME tab navigates to the MSC tracking page and fills it
   ▼
Results
```

People can also open the page directly, type a number and pick a carrier. This only
works if the extension is installed.

## 4. Functional requirements

### FR-1 Pre-fill from the URL
- Read the `refno` query parameter, trim and upper-case it, and put it in the input.
- Ignore `v`. It is only a cache-buster set by the extension (the extension's manifest
  version).

### FR-2 Number input
- Label "MBL# / Container#", placeholder `e.g. MEDUXO992739`.
- Upper-cases as the user types; `autocomplete` and `spellcheck` are off.

### FR-3 Carrier chips
- One button per entry in the inline `CARRIERS` array (`{ name, scac }`), in this
  order: ONE Line, MSC, OOCL, Evergreen, CMA-CGM, Maersk, HMM, Hapag-Lloyd, COSCO,
  Wan Hai, Yang Ming, Emirates Line, ZIM, SM Line, HEDE Hong Kong, PIL, Sea-Lead, Seth
  Shipping, Vanguard Logistics, Interasia, KMTC (21 carriers).
- Hovering a chip shows its SCAC as a tooltip.
- Track-Trace (`TRTR`) is deliberately left out.

### FR-4 Send the choice to the extension
- On click: if the input is empty, show the error "Enter an MBL or Container number
  first."
- Otherwise call `window.postMessage({ action: 'OPEN_SHIPPING_URL', bookingNo, scac },
  '*')` and show the success message "Opening <carrier>…".
- Status messages hide themselves after 3.5 s.

### FR-5 Footer
- "Powered by Chrome Extension" and a "More details ↗" link to the Chrome Web Store
  listing (opens in a new tab, `noopener noreferrer`).
- A disclaimer below the footer: "This tool is completely free. Your privacy matters: we do not collect, store, or share any information you enter." plus "If you have any suggestions or need a custom product, please contact the
  developer. To see the email, click here." Clicking reveals "Email: joycok@gmail.com" (mailto link); the address is built in JS, not in the HTML.

## 5. Contract with the extension

| Item | Value |
|---|---|
| Hosting | Must match the manifest `content_scripts.matches`: `https://tracking.globaltechmentor.com/extension/*` |
| Opened by the extension at | `MANUAL_SELECT_URL` in `chrome-extension/background.js` + `?v=<version>&refno=<number>` |
| Message | `{ action: 'OPEN_SHIPPING_URL', bookingNo: string, scac: string }` sent to `window` |
| Receiver | `content-script.js` (same-window messages only) → `chrome.runtime.sendMessage` |
| SCAC values | Must match `scac` in `chrome-extension/carriers/*.js` |
| Error UI | The extension's content script shows its own banner if it can't reach the background |

**Changing the hosting URL** means changing all of these together: `MANUAL_SELECT_URL`
in `background.js`, `content_scripts.matches` in `manifest.json`, and a new extension
release.

## 6. Non-functional requirements

- **Size:** one file of a few KB that loads instantly. It replaced an Angular app of
  about 1.3 MB.
- **No dependencies:** no frameworks, CDNs or web fonts (Inter is used only if it is
  already installed, with system fallbacks).
- **Responsive:** the card is 500 px wide, capped at 95vw; the chips wrap.
- **Privacy:** nothing is stored or sent anywhere other than to the extension in the
  same window.
- **Caching:** each extension release changes `v=`, which forces a fresh copy.

## 7. UI

- Dark gradient background with a frosted "glass" card.
- Blue header with 🚢, the title "Shipment Tracking" and the subtitle "Enter an MBL# /
  Container#, then pick its carrier to track".
- Body: the input, a grid of carrier chips and a status banner (green for success, red
  for errors).

## 8. Deployment

1. Edit `web-app/index.html`.
2. Copy it to `deploy/tracker.html`. The two must stay identical.
3. Upload it to the host at `/extension/tracker.html`.
4. Optionally bump the extension version so `v=` changes and users get the new file.

**Local testing:** serve `web-app/` on port 8080 (the `web-app` config in
`.claude/launch.json`, or `python -m http.server 8080 --bind 127.0.0.1 --directory
web-app`). The manifest already lets the content script run on `localhost:8080`. To have
the extension open the local copy, temporarily set `MANUAL_SELECT_URL` to
`http://localhost:8080/index.html`.

## 9. Known gaps and open items

- `CARRIERS` is copied by hand from the extension's carrier configs, so a new carrier
  needs edits in both places. Possible fix: generate it, or have the extension supply
  the list.
- `web-app/index.html` and `deploy/tracker.html` are two copies kept in sync by hand.
- The page can't tell whether the extension is installed: a click with no extension
  still shows "Opening…". Possible fix: have the content script send a "ready" message
  so the page can show an "Install the extension" hint instead.
- `postMessage` uses target origin `'*'`. That's acceptable because the receiver checks
  `event.source === window`, but it could be tightened.
