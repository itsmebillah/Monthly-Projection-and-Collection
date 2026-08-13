# Module Details

## Active Logical Modules

The codebase has no physical modules, but it does contain the following logical modules.

## 1. Routing Module

Files:

- `Code.js`

Functions:

- `doGet`

Notes:

- Minimal route handling
- Always returns the same SPA
- Uses `ALLOWALL` frame mode

## 2. Authentication Module

Files:

- `Code.js`
- `Index.html`

Functions:

- `loginUser`
- `handleLogin`
- `initApp`
- `logout`
- `showError`

Notes:

- Auth is login-only, not session-based
- Role display is cosmetic after login
- No server session store

## 3. Dashboard Module

Files:

- `Code.js`
- `Index.html`

Functions:

- `getDashboardData`
- `getSecondaryData`
- `loadDashboard`
- `updateDashboard`

Notes:

- Reads multiple data sources per request
- Secondary metrics are TSM-specific

## 4. Entry Module

Files:

- `Code.js`
- `Index.html`

Functions:

- `getEntryData`
- `getDealerCollectionThisMonth`
- `submitTransaction`
- `loadEntry`
- `renderEntryForm`
- `renderMonthlySummary`
- `handleSubmit`
- `calcTotal`

Notes:

- Central business workflow for TSM users
- Most sensitive write path in the app

## 5. Comparison Module

Files:

- `Code.js`
- `Index.html`

Functions:

- `getDealerWiseComparison`
- `loadComparison`
- `renderComparisonData`
- `renderRoleWiseSummary`
- `expandView`
- `renderDealerWiseDetails`
- `getCompletionClass`

Notes:

- Role-dependent behavior is packed into one backend function
- Expansion model is inconsistent across roles

## 6. Filtered Report Module

Files:

- `Code.js`
- `Index.html`

Functions:

- `getFilteredReportData`
- `loadReport`
- `populateDealerDropdown`
- `applyReportFilters`
- `resetReportFilters`
- `renderFilteredReport`
- `updateReportSummary`

Notes:

- Report summary is recomputed on client
- Dealer filter data source is weakly coupled to projection load

## 7. Bank Report Module

Files:

- `Code.js`
- `Index.html`

Functions:

- `getBankWiseReport`
- `loadBankReport`
- `renderBankReport`
- `viewBankDetails`

Notes:

- Admin-only by intent
- Only reads today’s collection rows

## 8. RSM Reporting Module

Files:

- `Code.js`
- `Index.html`

Functions:

- `getRSMMonthlyReport`
- `getTSMDealersReport`
- `initRSMReport`
- `loadRSMReport`
- `renderTSMSummary`
- `viewTSMDealers`
- `renderDealerDetails`
- `backToTSMList`

Notes:

- Aggregation and rendering are both substantial
- Strong duplication with ASM reporting module

## 9. ASM Reporting Module

Files:

- `Code.js`
- `Index.html`

Functions:

- `getASMMonthlyReport`
- `getRSMTSMReport`
- `getASMTSMDealersReport`
- `initASMReport`
- `loadASMReport`
- `renderRSMSummary`
- `viewRSMTSMs`
- `renderTSMDetailsASM`
- `viewTSMDealersASM`
- `renderDealerDetailsASM`
- `backToRSMList`
- `backToTSMListASM`

Notes:

- Most duplicated and complex reporting slice
- Nested drilldown is still handled in one page without state abstraction

## 10. Utility Module

Files:

- `Code.js`
- `Index.html`

Functions:

- `getHierarchyScope`
- `toggleLoader`
- `showToast`
- `formatMoney`

Notes:

- `getHierarchyScope` is security-critical despite being labeled a utility

## Historical Deleted Modules

- Print rendering module in deleted `PrintView.html`
- PWA shell artifacts in deleted `manifest.json` and `service-worker.js`
