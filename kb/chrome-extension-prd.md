# PRD — MBL And Container Tracker (Chrome Extension)

| | |
|---|---|
| **Product** | MBL And Container Tracker |
| **Type** | Chrome extension, Manifest V3 |
| **Current version** | 1.0.6 (`chrome-extension/manifest.json`) |
| **Store listing** | https://chromewebstore.google.com/detail/mbl-and-container-tracker/liioidcjhlojlenmofmbpbaojhkielcb |
| **Source** | `chrome-extension/` |
| **Companion** | Carrier picker web app — see [web-app-prd.md](web-app-prd.md) |
| **Last reviewed** | 2026-11-09 |

---

## 1. Problem

Logistics and freight people deal with Master Bill of Lading (MBL), booking and
container numbers all day, in emails, spreadsheets, ERPs and portals. To check a
shipment they have to:

1. work out which shipping line the number belongs to,
2. find that carrier's tracking page,
3. get past cookie banners, pick the right search type (B/L or container), paste the
   number and click search.

That is 30–60 seconds of repetitive work per lookup, across about 20 carrier websites
that all look and behave differently.

## 2. Goal

**Select a number on any web page → right-click → "Track Shipment" → land on the
carrier's results page with the search already run.**

### Success criteria
- One right-click, no typing, for every supported carrier.
- The correct carrier is detected automatically from the number's prefix whenever
  possible.
- When detection fails, the user can pick the carrier in one click (the web app),
  without retyping the number.
- If auto-fill fails on a carrier page, the number is already on the clipboard to paste.

### Non-goals
- Scraping or showing tracking results inside the extension (the `scrape()` hooks in
  the carrier configs are TODO stubs and are not used).
- Solving CAPTCHAs or bot checks. The extension waits for the user to do these.
- Storing history, accounts or any user data.

## 3. Users

| Persona | Need |
|---|---|
| Freight forwarder / customs broker ops | Dozens of MBL lookups a day from emails and TMS screens |
| Importer / exporter logistics staff | Occasional container status checks across many carriers |
| Sales / customer service | Quick answers to "where is my container?" |

## 4. How it is invoked

The **right-click context menu is the only real entry point.**

| Entry point | Status |
|---|---|
| Context menu `Track Shipment: "<selection>"` on selected text, any page | **Primary** |
| `postMessage` from the carrier picker web app (manual carrier choice) | **Secondary**, only reached when auto-detection fails |
| `postMessage` from the web app served at `http://localhost:8080` | Local testing only |

The toolbar action has a title only and no popup.

## 5. Functional requirements

### FR-1 Context menu
- Registered on install/update with id `track-shipment`, contexts `['selection']`.
- Title shows the selected text: `Track Shipment: "%s"`.
- The selection is trimmed and upper-cased before it is processed.

### FR-2 Classify the number
- Strip spaces and hyphens, then test against ISO 6346:
  `^[A-Z]{3}[UJZ]\d{7}$` → **container**; anything else → **bl** (BL, booking, etc.).
- Example: `TGHU 123456-7` → container `TGHU1234567`.

### FR-3 Detect the carrier
Two separate prefix namespaces are built from all carrier configs at startup:

| Map | Key | Used for |
|---|---|---|
| `MBL_PREFIX_TO_CONFIG` | first 4 chars of a BL/booking no. (`prefixes`) | `bl` numbers |
| `CONTAINER_PREFIX_TO_CONFIG` | 4-char container owner code (`containerPrefixes`) | `container` numbers |
| `HOSTNAME_TO_CONFIG` | carrier hostname | picking the config again at fill time |

- **BL:** look up the 4-char prefix in the MBL map.
- **Container:** look it up in the container map, then fall back to the MBL map (for
  codes like MSC's `MEDU` that are both).
- No match → the result is `TRTR` (Track-Trace), which starts the manual-selection
  flow (FR-4).
- Leased container codes (TGHU, CAIU, FCIU, …) are deliberately not mapped, so they go
  to manual selection.

### FR-4 Manual carrier selection (fallback)
When no carrier is detected and none was chosen:
- Copy the number to the clipboard.
- Open a new tab at
  `https://tracking.globaltechmentor.com/extension/tracker.html?v=<manifest version>&refno=<number>`.
  - `v` busts the cache, so bumping the manifest version forces the latest picker.
- The picker sends back `{action:'OPEN_SHIPPING_URL', bookingNo, scac}`. The extension
  then **navigates that same tab** to the chosen carrier (it does not open another tab).
- A SCAC chosen by the user always overrides auto-detection.

### FR-5 Build the carrier URL
- **Container numbers** are always sent whole (prefix included, no spaces or hyphens).
- **BL numbers** lose their 4-char prefix when the carrier sets `stripPrefix: true`
  (e.g. ONE: `ONEYABC123` → `ABC123`).
- URL priority: `urlTemplateByType[searchType]` → `urlTemplate` → plain `url`.
- If the URL is built from a template, the number is already in the URL, so there is no
  form to fill. The extension only injects a script if there is a cookie banner to
  dismiss.

### FR-6 Copy to clipboard
- Every lookup copies **exactly what will go into the carrier's search box** (after
  prefix stripping), so pasting by hand works if auto-fill fails.
- Done through an offscreen document (`offscreen.html` / `offscreen.js`, reason
  `CLIPBOARD`) using `execCommand('copy')`, because MV3 service workers have no DOM.

### FR-7 Auto-fill and submit (fill engine)
`engine/fill-engine.js` → `fillBookingNumber(bookingNo, hostname, config, searchType)`
is injected with `chrome.scripting.executeScript`.

**When it injects**
- Only after `tabs.onUpdated` reports `status === 'complete'`, never on DOMContentLoaded.
- At most 15 attempts and 10 minutes per tab; the pending entry is removed when the tab
  closes.
- A new main-frame navigation (`webNavigation.onCommitted`) re-arms injection. This
  covers bot-check pages that redirect to the real page once the user passes them
  (OOCL).

**Steps**
1. Optional `initialDelay`.
2. Optional `waitForVerification`: wait for a Cloudflare Turnstile token to appear in
   the page. The engine never touches the widget itself.
3. Consent-only carriers (no `inputSelectors`): poll for about 5 s to dismiss the cookie
   banner, then stop.
4. Dismiss the cookie banner: carrier `consentSelectors` first, then generic
   agree/accept selectors, then a text match ("I agree", "Accept all", "Got it"). It
   never auto-clicks a generic "Reject" (on Evergreen that reloads the page).
5. Shadow-DOM carriers (`shadowHost`, e.g. ZIM `<tracing-v1>`): poll up to 10 s for
   the form to render.
6. Set the search type if the carrier has a selector (`searchType`):
   - `mode: 'radio'` (Evergreen, Sea-Lead), `mode: 'select'` (Wan Hai, SM Line), or a
     listbox / bootstrap-select dropdown matched by label (ONE, OOCL).
   - `afterInput: true` (OOCL): the dropdown only appears after typing, so the engine
     types, sets the type, and types again only if the type changed (changing it clears
     the box).
7. Find the input: `inputSelectorsByType[searchType]` or `inputSelectors`; it must be
   visible and editable.
8. Type the number. The default is **instant fill** through the native value setter
   plus `input`/`change` events, which keeps React/Vue/Alpine in sync. `typeMethod:
   'char'` types one character at a time with realistic key events instead.
9. Submit by `submitMethod`:
   - `enter` (key events), `click` (first **visible** `submitSelectors` match, retried
     for about 3.6 s, waiting `submitEnableWaitMs` for it to become enabled),
     `request-submit` (`form.requestSubmit()`, MSC), or `none`.
   - `submitNearInput` (Hapag): click the magnifier icon in the input box, skipping
     info and clear (×) icons. If the click empties the box, refill it and press Enter.
   - Fallbacks: the form's own submit button, then `form.submit()` (skipped when
     `noFormSubmit`), then Enter.
10. `consentPoll`: some sites only show the cookie banner after the results render
    (Yang Ming, Sea-Lead, Seth, Vanguard), so poll for about 4 s after submitting.
11. If no input was found:
    - `injectOnComplete` carriers stop (wrong page, e.g. a bot check) and wait for the
      next navigation.
    - Others watch for DOM changes (debounced to 400 ms) and retry for up to 15 s.

**Two-step carriers (`followUp`)**
Hapag-Lloyd's home-page search redirects to `/solutions/tracking`, which asks for the
number again. After the first page succeeds, the entry is kept. When the tab URL
contains `followUp.urlIncludes`, the follow-up config is merged over the base and the
fill runs again.

**Diagnostic flags** (keep these; they are used to debug anti-bot sites such as OOCL)
- `openOnly`: open the carrier page without injecting anything.
- `skipSubmit`: fill the box but don't click search.

### FR-8 Carrier configuration
There is one file per carrier in `carriers/`. Each file adds an entry to the global
`CARRIER_CONFIGS` defined in `carriers/_registry.js`, and `background.js` loads them all
with `importScripts`.

Main config fields: `scac`, `prefixes`, `containerPrefixes`, `stripPrefix`, `hostname`,
`url`, `urlTemplate`, `urlTemplateByType`, `inputSelectors`, `inputSelectorsByType`,
`submitSelectors`, `submitMethod`, `typeMethod`, `searchType`, `consentSelectors`,
`consentPoll`, `injectOnComplete`, `initialDelay`, `shadowHost`, `waitForVerification`,
`followUp`, `submitNearInput`, `submitEnableWaitMs`, `noFormSubmit`, `openOnly`,
`skipSubmit`, `scrape` (removed before injection, because functions can't be passed to
the page).

**To add a carrier:** create `carriers/<name>.js`, add it to `importScripts` in
`background.js`, add its host to `host_permissions` in `manifest.json`, and add it to
the `CARRIERS` list in the web app.

## 6. Supported carriers

| SCAC | Carrier | BL prefixes | Container prefixes | How it opens |
|---|---|---|---|---|
| ONEY | ONE Line | ONEY (stripped) | ONEU NYKU MOLU MOAU KKLU KKFU | Form, listbox type selector, instant fill |
| MSCU | MSC | MSCU MEDU MSCW | MSCU MEDU MSDU MSMU MSNU | Form, `requestSubmit`, OneTrust consent |
| OOLU | OOCL | OOLU OOCL | OOLU OOCU | Form, type selected after input, `injectOnComplete` (anti-bot) |
| EGLV | Evergreen (ShipmentLink) | EGLV (stripped) | EGHU EGSU EISU EITU EMCU HMCU IMTU LTIU UGMU | Form, radio type selector |
| CMDU | CMA CGM | CMDU CGMU (stripped) | CMAU CGMU CMCU CXDU CXRU ECMU APLU APRU APHU APZU ANLU CNCU | Form, click |
| MAEU | Maersk | MAEU MRKU MSKU (stripped) | MAEU MSKU MRKU MRSU MHHU MNBU MGLU MVIU MCAU MWCU MIEU MSAU PONU SEAU SLLU SEKU SAFU | URL template, consent only |
| HDMU | HMM | HDMU HYDA | HDMU HMMU HAMU | Form, separate input per type |
| HLCU | Hapag-Lloyd | HLCU HLXU | HLBU HLXU HPLU HLCU UACU | Two-step: home page, then tracking app (Turnstile wait, in-box search icon) |
| COSU | COSCO | COSU COSE (stripped) | COSU CBHU CCLU CSNU CSLU CBXU | URL template per type |
| WHLC | Wan Hai | WHLC (stripped) | WHLU WHSU TPCU | Form, `<select>` type selector |
| YMLU | Yang Ming | YMLU YMJA | YMLU YMMU | Form, Enter, late consent |
| EMIU | Emirates Line | EMIV EMIU ESPU | ESPU ESDU | Form, click |
| ZIMU | ZIM | ZIMU | ZIMU ZCSU ZCLU JXLU | Form inside shadow DOM |
| SMLU | SM Line | SMLM (stripped) | SMCU | Form, type selector |
| HDUJ | HEDE Hong Kong | HDUJ | HDUJ | Form, separate input per type (http only) |
| PABV | PIL | PABV (stripped) | PCIU | URL template per type |
| SJHH | Sea-Lead | SJHH | — | Form, radio type selector, late consent |
| SSPH | Seth Shipping | SSPH | — | Form, late consent |
| VSLG | Vanguard Logistics | VSLG (stripped) | — | Form, late consent |
| KMTC | KMTC | KMTC | — (site has no container search) | Form on hash-routed SPA, full B/L number |
| IAAU | Interasia Lines | A98G, IAAU | IAAU | Form scoped to the Cargo Tracking box; results URL is encrypted, so no URL template |
| TRTR | Track-Trace | — | — | Internal "not detected" marker; triggers manual selection |

## 7. Permissions

| Permission | Why |
|---|---|
| `contextMenus` | The right-click entry point |
| `scripting` | Inject the fill engine into carrier pages |
| `webNavigation` | Detect redirects (bot check → real page, two-step carriers) |
| `offscreen` + `clipboardWrite` | Copy the number to the clipboard from the service worker |
| `host_permissions` (carrier hosts; Interasia has both `www.` and bare) | Inject only on supported carrier sites |
| content script on `tracking.globaltechmentor.com/extension/*` | Talk to the carrier picker |
| content script on `localhost:8080/*` | Local testing of the web app |

**Privacy:** no data collection, storage, analytics or remote calls of its own. The
number goes only to the carrier site the user is sent to. The policy is in
`deploy/privacy_policy/privacy-policy.html`.

## 8. Architecture

```
 Any web page                     Carrier picker (web app)
  │ select text → right-click       │ window.postMessage({OPEN_SHIPPING_URL, bookingNo, scac})
  ▼                                 ▼
 contextMenus.onClicked          content-script.js ──runtime.sendMessage──┐
  │                                                                       │
  └──────────────► background.js (service worker) ◄───────────────────────┘
                     classify → detect carrier → copy to clipboard (offscreen.html)
                     │
        ┌────────────┴─────────────┐
   not detected                 detected / chosen
        │                            │
  open picker tab              open or reuse tab at carrier URL
  (?v=&refno=)                 pendingFills[tabId] = {...}
                                     │ tabs.onUpdated 'complete'
                                     ▼
                         scripting.executeScript(fillBookingNumber)
                         consent → search type → type → submit
```

**Content script** (`content-script.js`): accepts `postMessage` only from the same
window (`event.source === window`) with `action === 'OPEN_SHIPPING_URL'`. It retries
`sendMessage` twice, 300 ms apart. If the extension can't be reached it shows an orange
banner; if the extension was reloaded it shows a red banner and reloads the page.

## 9. Constraints and risks

| # | Item | Notes |
|---|---|---|
| R-1 | Carrier sites change their HTML | Selectors break silently. Mitigations: multiple fallback selectors, clipboard copy, SPA retry. |
| R-2 | Anti-bot protection (OOCL, Hapag Cloudflare) | Inject only on load-complete, behave like a human, never try to solve challenges. |
| R-3 | `pendingFills` lives only in service-worker memory | If Chrome stops the worker during a long bot check, the pending fill is lost and the user has to paste from the clipboard. Could move to `chrome.storage.session`. |
| R-4 | Prefix collisions / leased boxes | Leased codes deliberately go to manual selection. |
| R-5 | SCAC list duplicated in the web app | `CARRIERS` in the web app must match `carriers/*.js` by hand. |

## 10. Known gaps and open items

- The supported-carriers comment in `carriers/_registry.js` is out of date: it lists
  Vanguard as `VGLD` and Emirates as `EMCU`, but the configs use `VSLG` and `EMIU`.
- The `scrape()` hooks are unimplemented stubs.
- Interasia: only one real B/L prefix is known so far (`A98G`, from `A98GX07222`). Other Interasia B/L prefixes go to the manual picker until they are added.
- Sea-Lead, Seth and Vanguard have no `containerPrefixes`, so their container numbers
  always go to manual selection.
- `pem/chrome-extension.pem` (the signing key) is committed to the repo.

## 11. Release process

1. Bump `version` in `chrome-extension/manifest.json`. This also busts the cache for
   the picker (`?v=`).
2. Zip `chrome-extension/` → `dist/mbl-container-tracker-<version>.zip`.
3. Upload to the Chrome Web Store dashboard.
4. If the picker changed, deploy `web-app/index.html` to the hosted `tracker.html`.
