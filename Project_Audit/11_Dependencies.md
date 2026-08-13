# Dependencies

## Runtime Dependencies

### Google Apps Script

- `SpreadsheetApp`
- `HtmlService`
- `Utilities`
- V8 runtime

### Browser Runtime

- Standard DOM APIs
- `google.script.run`

## Deployment/Tooling Dependencies

- `clasp` via `.clasp.json`

## Manifest Dependencies

The manifest currently declares no explicit Apps Script library dependencies.

## Data Dependencies

- Spreadsheet bound to the active Apps Script project
- Required sheets:
  - `Auth`
  - `Hierarchy`
  - `Data`

## Hidden Couplings

- Role names are string literals used across frontend and backend
- Sheet names are string literals
- Column meanings are numeric-index literals
- Bank names are hardcoded in backend constant `BANKS`

## Dependency Risks

- Bound spreadsheet dependency makes environment portability weaker
- No schema validator means sheet changes can break code silently
- Hardcoded bank list requires code deployment for data changes
- Hardcoded Apps Script project ID is exposed in `.clasp.json`
