# Knowledge Base

Product requirements documents (PRDs) for the products in this repo.

| Doc | Product | Source |
|---|---|---|
| [chrome-extension-prd.md](chrome-extension-prd.md) | **MBL And Container Tracker**: right-click any MBL or container number to open the carrier's tracking page with the search already run | `chrome-extension/` |
| [web-app-prd.md](web-app-prd.md) | **Carrier picker**: the fallback page where the user picks the carrier when the extension can't detect it | `web-app/` (deployed as `deploy/tracker.html`) |

## How the two fit together

```
right-click number ──► extension detects carrier? ──yes──► carrier page, auto-filled
                                   │
                                   no
                                   ▼
                         picker web app (?refno=…)
                                   │ user clicks a carrier
                                   ▼
                         extension ──► carrier page, auto-filled
```

## Not covered

- `not-using-angular-app/`: the old Angular picker, no longer used (replaced by `web-app/`).
- Store assets (`*.png`, `images/`) and packaging (`dist/`, `*.crx`, `pem/`).

## Keeping these docs current

Update the PRDs whenever you add or change a carrier (prefixes, SCAC, fill behaviour),
change the picker URL, or change the message contract between the web app and the
extension.
