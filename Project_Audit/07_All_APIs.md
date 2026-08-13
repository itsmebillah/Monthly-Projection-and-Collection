# All APIs

## Backend RPC Surface

These functions are callable from the browser through `google.script.run`:

| RPC | Client Caller | Purpose |
|---|---|---|
| `loginUser` | `handleLogin()` | Authenticate user |
| `getDashboardData` | `loadDashboard()` | Dashboard metrics |
| `getEntryData` | `loadEntry()` | Entry form model |
| `submitTransaction` | `handleSubmit()` | Write projection/collection rows |
| `getDealerWiseComparison` | `loadComparison()`, `expandView()` | Daily comparison summary/drilldown |
| `getFilteredReportData` | `applyReportFilters()` | Filtered transaction feed |
| `getBankWiseReport` | `loadBankReport()`, `viewBankDetails()` | Admin bank report |
| `getRSMMonthlyReport` | `loadRSMReport()` | RSM monthly TSM summary |
| `getTSMDealersReport` | `viewTSMDealers()` | RSM dealer detail |
| `getASMMonthlyReport` | `loadASMReport()` | ASM monthly RSM summary |
| `getRSMTSMReport` | `viewRSMTSMs()` | ASM TSM detail |
| `getASMTSMDealersReport` | `viewTSMDealersASM()` | ASM dealer detail |

## Google Apps Script Services Used

- `SpreadsheetApp`
- `HtmlService`
- `Utilities`
- `console`

## Browser APIs Used

- `document.getElementById`
- `document.querySelectorAll`
- `document.createElement`
- `addEventListener`
- `setTimeout`
- `location.reload`
- `Date`
- `toLocaleTimeString`

## Missing API Concerns

- No authentication/session API abstraction
- No CSRF token or nonce API
- No validation middleware
- No reusable response/error wrapper
- No cache API usage despite repeated full scans
- No lock API usage despite write path

## External Network Dependencies

No third-party HTTP APIs are used by the active code.

## API Contract Quality

- Contracts are implicit, not documented
- Payload shape depends on role and context
- Error contracts are inconsistent
- Empty arrays/objects are often used for both “no data” and “error fallback”
