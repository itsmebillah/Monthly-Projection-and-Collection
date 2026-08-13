# Duplicate Code Report

## Major Duplications

### 1. Monthly Report Aggregation Logic

Duplicated across:

- `getRSMMonthlyReport`
- `getASMMonthlyReport`
- `getRSMTSMReport`
- `getTSMDealersReport`
- `getASMTSMDealersReport`

Pattern:

- Read `Hierarchy`
- Read `Data`
- Filter month
- Aggregate collections/projections
- Compute gap/completion

### 2. Dealer Detail Table Rendering

Duplicated across:

- `renderDealerDetails`
- `renderDealerDetailsASM`

### 3. Summary Table Rendering

Duplicated across:

- `renderTSMSummary`
- `renderRSMSummary`
- `renderTSMDetailsASM`

### 4. Month Initialization

Duplicated across:

- `initRSMReport`
- `initASMReport`

### 5. Back Navigation State Toggling

Duplicated across:

- `backToTSMList`
- `backToRSMList`
- `backToTSMListASM`

### 6. Date Filtering / Formatting Logic

Repeated in many backend functions via:

- `Utilities.formatDate(new Date(row[...] ), TIMEZONE, "yyyy-MM-dd")`

### 7. Empty-State UI Blocks

Repeated in many renderers with similar HTML and slightly different text.

## Impact

- More bugs during change
- Harder testing
- Inconsistent fixes across modules
- Slower onboarding

## Severity

High. Duplication is structural, not cosmetic.
