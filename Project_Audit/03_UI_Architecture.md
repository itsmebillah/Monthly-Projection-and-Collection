# UI Architecture

## UI Model

The UI is a single-page application rendered from one HTML file with embedded CSS and JavaScript. Navigation is implemented by toggling `.hidden` on pre-rendered view containers.

## Global UI State

- `currentUser`
- `currentMeta`
- `availableDealers`

These globals drive navigation, data loading, and submission behavior.

## Screens

1. `login-view`
2. `view-home`
3. `view-proj`
4. `view-coll`
5. `view-comparison`
6. `view-report`
7. `view-bank-report`
8. `view-rsm-report`
9. `view-asm-report`

## Header And Shared UI

- Sticky header with user name, role badge, logout button
- Fixed bottom navigation bar
- Full-screen loader overlay
- Toast notification area

## Forms

### Login

- `login-id`
- `login-pass`
- `Login` button
- Enter key handler on password field

### Projection Form

- Dynamic dealer rows
- Hidden `proj-date-val`
- Amount inputs per dealer
- Monthly summary panel for TSM
- Total projection display
- Submit Projection button

### Collection Form

- Dynamic dealer rows
- Hidden `coll-date-val`
- Amount inputs per dealer
- Bank selector per dealer
- Total collection display
- Submit Collection button

### Report Filters

- `dateFilter`
- `dealerFilter`
- Apply button
- Reset button

### Monthly Report Filters

- `rsm-month-filter`
- `asm-month-filter`

## Tables

- Comparison summary table
- Dealer comparison table
- Bank summary table
- Bank -> RSM drilldown table
- RSM -> TSM monthly table
- TSM -> dealer monthly detail table
- ASM -> RSM monthly table
- ASM -> RSM -> TSM detail table
- ASM -> TSM -> dealer detail table

## Buttons And Click Actions

- `handleLogin()`
- `logout()`
- `handleSubmit('Projection')`
- `handleSubmit('Collection')`
- `applyReportFilters()`
- `resetReportFilters()`
- `loadRSMReport()`
- `backToTSMList()`
- `loadASMReport()`
- `backToRSMList()`
- `backToTSMListASM()`
- `nav('home'|'proj'|'coll'|'comparison'|'report'|'rsm-report'|'asm-report'|'bank-report')`
- Dynamic `expandView()`
- Dynamic `viewBankDetails()`
- Dynamic `viewTSMDealers()`
- Dynamic `viewRSMTSMs()`
- Dynamic `viewTSMDealersASM()`

## User Interactions

- Login
- Navigate by bottom tabs
- Enter amount per dealer
- Select bank for collection
- Submit forms
- Filter reports by date and dealer
- Drill into comparison summaries
- Drill into bank summaries
- Drill into monthly hierarchy reports
- Return from drilldowns via back buttons

## UI Design Assessment

- Mobile-friendly and simple
- Uses reusable visual patterns like cards and tables
- Heavy inline styles mixed with CSS classes
- Several emoji labels appear mojibaked in output, suggesting encoding issues

## UI Risks

- Extensive use of `innerHTML` with sheet-derived strings enables XSS paths
- Inline `onclick` handlers mix data with executable HTML
- Role-based UI hiding is not real authorization
- Report dealer dropdown depends on `availableDealers`, which is only populated from projection data
- Large result sets render without virtualization or pagination
