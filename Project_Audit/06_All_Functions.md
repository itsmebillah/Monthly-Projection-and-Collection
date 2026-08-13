# All Functions

## Backend Functions

| Function | Purpose | Called By | Returns | Dependencies | Sheets | Cache/Props | Bugs/Risks | Improvements | Complexity |
|---|---|---|---|---|---|---|---|---|---|
| `doGet(e)` | Serves SPA HTML | Web app route | `HtmlOutput` | `HtmlService` | None | None | `ALLOWALL` clickjacking risk | Restrict framing and add route strategy | Low |
| `loginUser(userId, password)` | Authenticates against sheet | `handleLogin()` | status + user/message | `SpreadsheetApp` | `Auth` | None | Plaintext password, no throttling, no session | Hash passwords, create server session | Medium |
| `getFilteredReportData(user, selectedDate, selectedDealer)` | Returns filtered daily entries | `applyReportFilters()` | entry array | `getHierarchyScope`, `Utilities` | `Data`, `Hierarchy` | None | Trusts client user, full scan, no input validation | Server auth, indexed query pattern, validate inputs | Medium |
| `getSecondaryData(user)` | Gets TSM secondary targets | `getDashboardData`, `getEntryData` | secondary summary | `SpreadsheetApp`, `Utilities` | `Hierarchy` | None | Unused `thisMonth`, trusts user | Centralize target loading, validate role | Low |
| `getDealerCollectionThisMonth(user)` | Sums TSM collections this month by dealer | `getEntryData` | object map | `SpreadsheetApp`, `Utilities` | `Data` | None | Full scan every entry load | Pre-aggregate monthly stats | Medium |
| `getDashboardData(user)` | Builds home dashboard metrics | `loadDashboard()` | metrics object | `getHierarchyScope`, `getSecondaryData`, `Utilities` | `Data`, `Hierarchy` | None | Trusts client user, full scan, likely wrong `last30FailAmt` semantics | Shared aggregation layer, fix metric meaning | High |
| `getEntryData(user, type)` | Builds projection/collection entry model | `loadEntry()` | dealers + existing + meta | `getDealerCollectionThisMonth`, `getSecondaryData`, `Utilities` | `Hierarchy`, `Data` | None | Trusts client user, full scan, hidden coupling to TSM-only behavior | Validate role/type and normalize schema | High |
| `submitTransaction(formObject, user, contextType, meta)` | Writes new projection/collection rows | `handleSubmit()` | status object | `SpreadsheetApp`, `Utilities` | `Data` | None | Client can spoof user/meta/bank, no lock, no idempotency | Server-side identity lookup, lock, validation | High |
| `getDealerWiseComparison(user, expandedID)` | Builds today comparison rollup | `loadComparison`, `expandView` | summary object | `getHierarchyScope`, `Utilities` | `Data`, `Hierarchy` | None | Trusts user, full scan, confusing expansion behavior | Separate role-specific endpoints | High |
| `getBankWiseReport(user, selectedBank)` | Admin bank report | `loadBankReport`, `viewBankDetails` | bank/rsm report | `SpreadsheetApp`, `Utilities` | `Data`, `Hierarchy` | None | Unused `rsmMap`, trusts client role | Remove dead code, server auth | Medium |
| `getRSMMonthlyReport(user, month)` | RSM monthly TSM summary | `loadRSMReport()` | array | `SpreadsheetApp`, `Utilities` | `Hierarchy`, `Data` | None | Full scan, trusts client role, synthetic names | Add real names, validate month | High |
| `getTSMDealersReport(user, tsmId, month)` | RSM dealer details for TSM | `viewTSMDealers()` | array | `SpreadsheetApp`, `Utilities` | `Hierarchy`, `Data` | None | No explicit check that requested TSM belongs to caller except sheet match pattern | Centralized scope validator | Medium |
| `getASMMonthlyReport(user, month)` | ASM monthly RSM/TSM summary | `loadASMReport()` | array | `SpreadsheetApp`, `Utilities` | `Hierarchy`, `Data` | None | Large duplicated logic and full scans | Shared report engine | High |
| `getRSMTSMReport(user, rsmId, month)` | ASM detail of TSMs under RSM | `viewRSMTSMs()` | array | `SpreadsheetApp`, `Utilities` | `Hierarchy`, `Data` | None | Trusts client role and params | Validate scope server-side | Medium |
| `getASMTSMDealersReport(user, rsmId, tsmId, month)` | ASM dealer details for selected TSM | `viewTSMDealersASM()` | array | `SpreadsheetApp`, `Utilities` | `Hierarchy`, `Data` | None | Trusts client role and params | Validate scope server-side | Medium |
| `getHierarchyScope(user)` | Resolves visible TSM IDs for a user | Multiple backend functions | `{allowedTSMs}` | `SpreadsheetApp` | `Hierarchy` | None | Core auth dependency still trusts passed user | Resolve scope from server identity | Medium |

## Frontend Functions

| Function | Purpose | Called By | Returns | Dependencies | Risks | Improvements | Complexity |
|---|---|---|---|---|---|---|---|
| `handleLogin()` | Starts login RPC | Login button, Enter key | void | `google.script.run` | No client throttling | Disable button during submit | Low |
| `initApp()` | Bootstraps app after login | `handleLogin` | void | DOM globals | UI-only role gating | Separate auth/session init | Medium |
| `logout()` | Clears local state | Logout button | void | `location.reload` | No real logout/session invalidation | Add server session clear | Low |
| `showError(message)` | Displays login error | login flow | void | DOM | Temporary only | Shared error component | Low |
| `nav(viewName)` | View switching/router | nav items | void | DOM | No route validation | Formal router state | Medium |
| `loadDashboard()` | Fetch dashboard | `nav`, init | void | backend RPC | Repeated reloads | Cache on recent fetch | Low |
| `updateDashboard(data)` | Writes dashboard values | `loadDashboard` | void | DOM | Assumes shape | Null-safe formatter | Low |
| `loadEntry(type)` | Fetches form data | `nav`, post-submit reload | void | backend RPC | Dealer list side effect | Split form model and report model | Medium |
| `renderEntryForm(res, type, containerId)` | Builds dynamic form HTML | `loadEntry` | void | `innerHTML` | XSS/injection via dealer names | DOM node creation or escaping | Medium |
| `renderMonthlySummary(data)` | Renders monthly TSM progress | `loadEntry` | void | `innerHTML` | XSS via dealer names | Safe rendering helpers | Medium |
| `handleSubmit(type)` | Gathers and submits form | submit buttons | void | backend RPC | Client-side validation only | Disable duplicate submit, stronger validation | Medium |
| `calcTotal(type)` | Recomputes total | input `oninput` | void | DOM | None major | Debounce large forms | Low |
| `loadComparison()` | Fetches comparison data | `nav` | void | backend RPC | Full reload each visit | Cache short-lived result | Low |
| `renderComparisonData(data)` | Chooses comparison view | `loadComparison`, `expandView` | void | DOM | Role assumptions | Separate per-role renderer | Medium |
| `renderRoleWiseSummary(roleWise)` | Builds summary table | comparison render | void | `innerHTML` | Inline onclick injection | Event delegation + escaping | Medium |
| `expandView(id)` | Requests drilldown | dynamic rows | void | backend RPC | Misaligned behavior for RSM | Role-specific drilldown IDs | Low |
| `renderDealerWiseDetails(dealerWise)` | Builds dealer breakdown | comparison render | void | `innerHTML` | XSS via dealer names | Safe render helpers | Low |
| `getCompletionClass(percentage)` | Maps percent to CSS class | multiple renderers | string | none | None | Centralize thresholds | Low |
| `loadReport()` | Initializes report filter view | `nav` | void | DOM | Browser timezone drift | Use server-provided date | Low |
| `populateDealerDropdown(dealers)` | Fills dealer select | `loadReport` | void | DOM | Data source incomplete | Load independently per role | Low |
| `applyReportFilters()` | Fetches filtered report | Apply button | void | backend RPC | No debounce | Validate date source and caching | Low |
| `resetReportFilters()` | Restores default filters | Reset button | void | DOM | Browser timezone drift | Use server date | Low |
| `renderFilteredReport(reportData, selectedDate, selectedDealer)` | Renders report cards | report fetch | void | `innerHTML` | XSS via dealer/bank fields | Escape content | Medium |
| `updateReportSummary(data)` | Renders report totals | report fetch | void | DOM | Assumes data shape | share aggregator logic with backend | Low |
| `loadBankReport()` | Fetches admin bank summary | `nav` | void | backend RPC | No guard if user spoofed | rely on server auth | Low |
| `renderBankReport(data)` | Renders bank report | bank fetch | void | `innerHTML` | XSS via bank names | Escape bank labels | Medium |
| `viewBankDetails(bankName)` | Fetches bank drilldown | dynamic button | void | backend RPC | Bank name injected into onclick | Escape/event delegation | Low |
| `initRSMReport()` | Sets default month | app init | void | DOM, Date | Browser timezone drift | Use server month | Low |
| `loadRSMReport()` | Fetches RSM report | button/nav | void | backend RPC | No empty/error differentiation | improve UX states | Low |
| `renderTSMSummary(data, month)` | Renders RSM summary | report fetch | void | `innerHTML` | XSS via names | shared table renderer | High |
| `viewTSMDealers(tsmId, month, tsmName)` | Fetches dealer detail | dynamic button | void | backend RPC | Inline parameter injection | event binding | Low |
| `renderDealerDetails(data, tsmId, month, tsmName)` | Renders RSM dealer detail | drilldown fetch | void | `innerHTML` | XSS via dealer names | shared renderer | High |
| `backToTSMList()` | Returns to summary | back button | void | DOM | None | unify drilldown state | Low |
| `initASMReport()` | Sets default month | app init | void | DOM, Date | Browser timezone drift | Use server month | Low |
| `loadASMReport()` | Fetches ASM summary | button/nav | void | backend RPC | Same issues as RSM | improve UX states | Low |
| `renderRSMSummary(data, month)` | Renders ASM summary | report fetch | void | `innerHTML` | XSS via names | shared table renderer | High |
| `viewRSMTSMs(rsmId, month, rsmName)` | Fetches ASM TSM detail | dynamic button | void | backend RPC | Inline parameter injection | event binding | Low |
| `renderTSMDetailsASM(data, rsmId, month, rsmName)` | Renders ASM TSM detail | drilldown fetch | void | `innerHTML` | XSS via names | shared renderer | High |
| `viewTSMDealersASM(rsmId, tsmId, month, tsmName)` | Fetches ASM dealer detail | dynamic button | void | backend RPC | Inline parameter injection | event binding | Low |
| `renderDealerDetailsASM(data, rsmId, tsmId, month, tsmName)` | Renders ASM dealer detail | drilldown fetch | void | `innerHTML` | XSS via dealer names | shared renderer | High |
| `backToRSMList()` | Returns ASM drilldown to RSM list | back button | void | DOM | None | unify state model | Low |
| `backToTSMListASM()` | Returns ASM dealer detail to TSM list | back button | void | DOM | None | unify state model | Low |
| `toggleLoader(show)` | Shows loader | many functions | void | DOM | No request reference counting | loader manager | Low |
| `showToast(msg)` | Shows toast | many functions | void | DOM | Multiple toasts overwrite each other | queue/toast manager | Low |
| `formatMoney(n)` | Currency display | many renderers | string | `toLocaleString` | Hardcoded currency symbol and locale mix | central formatting config | Low |

## Historical Deleted File Functions

These are not part of the active runtime but exist in git history:

- `escapeHtml`
- `normalizeMonthKey`
- `formatMonthKeyFromDate`
- `formatMonthLabel`
- `renderSummary`
- `renderDealerSummary`
- `renderMatrix`

They belonged to deleted `PrintView.html`.
