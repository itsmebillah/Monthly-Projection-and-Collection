# Runtime Verification Report

## Scope
Runtime execution trace review of the current application flow:

Login -> Landing Page -> Navigation -> Projection -> Collection -> Comparison -> Reports -> Logout

This verification was performed by tracing:

- `google.script.run` calls
- backend function existence and parameter order
- returned object shapes
- client-side render paths
- submit/reload/refresh behavior in code

## Trace Summary

### Login
- Frontend call: `loginUser(id, pass)`
- Backend exists: Yes
- Parameters match: Yes
- Success/failure callbacks exist: Yes
- Return shape used correctly: `status`, `message`, `user.id`, `user.role`, `user.name`
- Result: PASS

### Landing Page
- Post-login entry point: `initApp()`
- Role-based nav toggling present: Yes
- Dashboard load call exists: `getDashboardData(currentUser)`
- Result: PASS

### Navigation
- Frontend router: `nav(viewName)`
- Bound views:
  - `home`
  - `proj`
  - `coll`
  - `comparison`
  - `report`
  - `bank-report`
  - `rsm-report`
  - `asm-report`
- Result: PASS

### Projection
- Frontend call: `getEntryData(currentUser, 'Projection')`
- Backend exists: Yes
- Expected return shape present:
  - `dealers`
  - `existing`
  - `userMeta`
  - `targetDate`
  - `displayDate`
  - `secondaryData`
  - `dealerCollectionThisMonth`
- Submit call: `submitTransaction(formData, currentUser, 'Projection', currentMeta)`
- Result: PASS

### Collection
- Frontend call: `getEntryData(currentUser, 'Collection')`
- Backend exists: Yes
- Expected return shape present:
  - `dealers`
  - `existing`
  - `userMeta`
  - `targetDate`
  - `displayDate`
  - `banks`
- Submit call: `submitTransaction(formData, currentUser, 'Collection', currentMeta)`
- Result: PASS

### Comparison
- Frontend call: `getDealerWiseComparison(currentUser)`
- Expanded-detail call: `getDealerWiseComparison(currentUser, id)`
- Backend exists: Yes
- Result: PASS after bug fix

### Reports
- Frontend call: `getFilteredReportData(currentUser, selectedDate, selectedDealer)`
- Backend exists: Yes
- Dealer filter data source now present: `getAccessibleDealers(currentUser)`
- Result: PASS after bug fix

### Bank Report
- Frontend calls:
  - `getBankWiseReport(currentUser)`
  - `getBankWiseReport(currentUser, bankName)`
- Backend exists: Yes
- Result: PASS

### Monthly Reports
- RSM:
  - `getRSMMonthlyReport(currentUser, selectedMonth)`
  - `getTSMDealersReport(currentUser, tsmId, month)`
- ASM:
  - `getASMMonthlyReport(currentUser, selectedMonth)`
  - `getRSMTSMReport(currentUser, rsmId, month)`
  - `getASMTSMDealersReport(currentUser, rsmId, tsmId, month)`
- Backend exists: Yes
- Result: PASS

### Logout
- Frontend action: `logout()`
- Behavior: clears `currentUser` and reloads page
- Result: PASS

## Issues Found

### RV-001
- Module: Comparison
- Screen: Comparison
- Function: `renderRoleWiseSummary()` / `getDealerWiseComparison()`
- Root Cause:
  - Comparison row expansion passed `item.rsmId || item.asmId` for all roles.
  - For `Admin`, backend expansion expects an `asmId`, but the frontend passed `rsmId` first when present.
- Risk:
  - High
  - Admin drill-down could return incorrect detail scope or empty data.
- Fix Required:
  - Pass role-correct expansion IDs:
    - `ASM` -> `rsmId`
    - `Admin` -> `asmId`
    - other roles -> no expansion ID
- Priority:
  - High
- Fix Applied:
  - Yes
- Files Modified:
  - [Index.html](/D:/Masum/Projects/Ready_sale-with_Projection/Index.html)
- Status:
  - PASS

### RV-002
- Module: Reports
- Screen: Report Filter
- Function: `loadReport()`
- Root Cause:
  - Dealer dropdown depended on `availableDealers`, which was only populated from entry-screen loading.
  - For non-TSM roles, entry screens are hidden, so the dealer filter never received dealer options.
  - Even for TSM, opening Reports before an entry screen left the dealer filter incomplete.
- Risk:
  - High
  - Dealer-specific report filtering could be unavailable at runtime.
- Fix Required:
  - Load accessible dealers directly when opening Reports instead of depending on prior screen navigation.
- Priority:
  - High
- Fix Applied:
  - Yes
- Files Modified:
  - [Code.js](/D:/Masum/Projects/Ready_sale-with_Projection/Code.js)
  - [Index.html](/D:/Masum/Projects/Ready_sale-with_Projection/Index.html)
- Status:
  - PASS

## Google Script Run Audit

| Frontend Call | Backend Exists | Params Match | Success Callback | Failure Callback | Result |
|---|---|---|---|---|---|
| `loginUser(id, pass)` | Yes | Yes | Yes | Yes | PASS |
| `getDashboardData(currentUser)` | Yes | Yes | Yes | Yes | PASS |
| `getEntryData(currentUser, type)` | Yes | Yes | Yes | Yes | PASS |
| `submitTransaction(formData, currentUser, type, currentMeta)` | Yes | Yes | Yes | Yes | PASS |
| `getDealerWiseComparison(currentUser)` | Yes | Yes | Yes | Yes | PASS |
| `getDealerWiseComparison(currentUser, id)` | Yes | Yes | Yes | Yes | PASS |
| `getFilteredReportData(currentUser, selectedDate, selectedDealer)` | Yes | Yes | Yes | Yes | PASS |
| `getBankWiseReport(currentUser)` | Yes | Yes | Yes | Yes | PASS |
| `getBankWiseReport(currentUser, bankName)` | Yes | Yes | Yes | Yes | PASS |
| `getRSMMonthlyReport(currentUser, selectedMonth)` | Yes | Yes | Yes | Yes | PASS |
| `getTSMDealersReport(currentUser, tsmId, month)` | Yes | Yes | Yes | Yes | PASS |
| `getASMMonthlyReport(currentUser, selectedMonth)` | Yes | Yes | Yes | Yes | PASS |
| `getRSMTSMReport(currentUser, rsmId, month)` | Yes | Yes | Yes | Yes | PASS |
| `getASMTSMDealersReport(currentUser, rsmId, tsmId, month)` | Yes | Yes | Yes | Yes | PASS |
| `getAccessibleDealers(currentUser)` | Yes | Yes | Yes | Yes | PASS |

## Residual Notes

- This verification was done by code-path tracing rather than live browser/device execution.
- I did not find additional verified runtime mismatches in the current implemented flow after the fixes above.
- The current code paths for submit, reload, and refresh are internally consistent:
  - submit reloads entry data after success
  - dashboard refresh is triggered after successful entry submission
  - logout forces a full page reload

## Final Status

- Verified runtime bugs found: 2
- Fixed: 2
- Critical: 0
- High: 2
- Medium: 0
- Low: 0

Current traced runtime status: PASS
