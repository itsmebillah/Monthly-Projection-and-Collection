# System Architecture

## Runtime Topology

The system is a 2-tier Apps Script web application:

1. Browser client rendered from `Index.html`
2. Google Apps Script backend in `Code.js`

The backend uses Google Sheets as the only persistence layer.

## Architectural Style

- Presentation: single-page app with manual view switching
- Backend: function-oriented Apps Script service layer
- Persistence: spreadsheet-as-database
- State management: browser globals plus sheet reads

## Active Components

### Frontend

- Login screen
- Dashboard view
- Projection entry view
- Collection entry view
- Comparison view
- Filtered report view
- Admin bank report view
- RSM monthly report view
- ASM monthly report view

### Backend

- Routing: `doGet`
- Authentication: `loginUser`
- Transaction entry support: `getEntryData`, `submitTransaction`
- Dashboard aggregation: `getDashboardData`
- Operational reporting: `getFilteredReportData`, `getDealerWiseComparison`, `getBankWiseReport`
- Hierarchy/monthly reporting: `getRSMMonthlyReport`, `getTSMDealersReport`, `getASMMonthlyReport`, `getRSMTSMReport`, `getASMTSMDealersReport`
- Access scoping helper: `getHierarchyScope`

### Data Store

- `Auth`
- `Hierarchy`
- `Data`

## Request/Response Model

- Client calls server via `google.script.run`
- Server returns plain objects/arrays
- Client renders responses into DOM using `innerHTML` and `innerText`

No API versioning, no DTO validation layer, no transport schema enforcement, and no session token validation exist.

## Role Model

- `TSM`: enters projections and collections; sees dealer detail
- `RSM`: sees TSM-level monthly views
- `ASM`: sees RSM and TSM monthly views
- `Admin`: sees bank report and broad comparison scope

Important: this role model exists mostly in UI logic and in client-supplied parameters. It is not securely anchored on the server after login.

## Key Architectural Risks

- Identity is not server-owned after login
- Authorization is parameter-driven instead of session-driven
- Data access control depends on a mutable frontend global
- Aggregation logic is duplicated instead of centralized
- Spreadsheet column meaning is implicit through numeric indices

## Historical/Removed Architecture Notes

Git history shows deleted PWA and print-related artifacts:

- `manifest.json`
- `service-worker.js`
- `PrintView.html`

These indicate the project previously had broader app-shell or printable-report ambitions, but those features are not part of the current live architecture.
