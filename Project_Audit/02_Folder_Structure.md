# Folder Structure

## Current Working Tree

```text
Ready_sale-with_Projection/
├─ .clasp.json
├─ appsscript.json
├─ Code.js
└─ Index.html
```

## Structure Assessment

- Very flat repo
- No separation of frontend and backend concerns
- No modules, services, tests, docs, or schema files
- No build pipeline
- No linting or formatting config visible

## File Roles

| File | Purpose |
|---|---|
| `.clasp.json` | Local clasp deployment configuration |
| `appsscript.json` | Apps Script manifest and web app exposure settings |
| `Code.js` | Entire backend logic and data access layer |
| `Index.html` | Entire UI markup, styling, and client-side logic |

## Hidden Operational Constraint

The codebase appears small, but `Code.js` and `Index.html` are each doing the work of several logical layers:

- routing
- auth
- authorization
- data access
- reporting
- rendering
- styling
- state management

## Historical Tracked Files Currently Deleted

Git shows these tracked files are currently deleted from the working tree:

- `.vscode/launch.json`
- `PrintView.html`
- `manifest.json`
- `service-worker.js`

## Structure Risks

- Single-file frontend increases merge conflicts and regression risk
- Single-file backend hides domain boundaries
- No typed schema or contract documentation
- No test folders suggests manual verification only
- Flat structure encourages more copy/paste growth
