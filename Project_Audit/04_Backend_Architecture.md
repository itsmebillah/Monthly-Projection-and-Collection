# Backend Architecture

## Backend Style

`Code.js` is a function collection rather than a layered service architecture. Data access, business rules, authorization checks, and response shaping are mixed inside each function.

## Entry Points

- `doGet(e)`
- `loginUser(userId, password)`
- `getFilteredReportData(user, selectedDate, selectedDealer)`
- `getDashboardData(user)`
- `getEntryData(user, type)`
- `submitTransaction(formObject, user, contextType, meta)`
- `getDealerWiseComparison(user, expandedID)`
- `getBankWiseReport(user, selectedBank)`
- `getRSMMonthlyReport(user, month)`
- `getTSMDealersReport(user, tsmId, month)`
- `getASMMonthlyReport(user, month)`
- `getRSMTSMReport(user, rsmId, month)`
- `getASMTSMDealersReport(user, rsmId, tsmId, month)`

## Helper Functions

- `getSecondaryData(user)`
- `getDealerCollectionThisMonth(user)`
- `getHierarchyScope(user)`

## Data Access Pattern

Common pattern in almost every function:

1. `SpreadsheetApp.openById(SHEET_ID)`
2. `getSheetByName(...)`
3. `getDataRange().getValues()`
4. In-memory filtering and aggregation
5. Return plain JS objects

## Write Path

Only one active write path exists:

- `submitTransaction()` writes batched rows into `Data`

Write quality is partly good because it uses one `setValues()` call, but it lacks concurrency protection and server-side user validation.

## Business Rule Locations

- Date logic: spread across dashboard, entry, reporting, and submission functions
- Role scoping: mostly `getHierarchyScope()` plus direct `user.role` branching
- Projection vs collection rules: embedded in multiple functions
- Monthly secondary logic: split across `Hierarchy` and `Data`

## Backend Risks

- No session abstraction
- No repository/data-access abstraction
- No validation abstraction
- No shared constants for sheet columns
- Silent failures return empty arrays or zeroed objects, making diagnosis hard
- Excessive logging in production paths

## Deployment Exposure

The manifest exposes the app as:

- `access: ANYONE_ANONYMOUS`
- `executeAs: USER_DEPLOYING`

This means requests run with the deployer’s authority while access is broad. That combination greatly raises the impact of auth flaws.
