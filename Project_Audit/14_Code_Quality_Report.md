# Code Quality Report

## Summary

The code is readable enough to follow, but maintainability is limited by file size, duplication, hardcoded indices, and mixed concerns.

## Strengths

- Naming is generally understandable
- Functions are mostly purpose-driven
- Business intent is visible in code
- Active write path uses batching

## Weaknesses

### Long/Heavy Functions

- `getDashboardData`
- `getEntryData`
- `submitTransaction`
- `getDealerWiseComparison`
- `getRSMMonthlyReport`
- `getASMMonthlyReport`
- `renderTSMSummary`
- `renderDealerDetails`
- `renderRSMSummary`
- `renderTSMDetailsASM`
- `renderDealerDetailsASM`

### Mixed Concerns

- `Index.html` contains HTML, CSS, and JS in one file
- Backend functions mix access checks, data reads, aggregation, and response shaping

### Hardcoded Values

- Sheet names
- Column indices
- Role strings
- Type strings
- Bank names
- Timezone
- Currency symbol

### Error Handling

- Many `catch` blocks silently return empty arrays or zeroed objects
- This hides root cause and can mislead users

### Equality Inconsistency

- Mix of `==` and `===`

### Global State Abuse

- `currentUser`
- `currentMeta`
- `availableDealers`

### Separation Of Concerns

- No dedicated auth layer
- No repository layer
- No view templates or component system
- No shared formatter/escape layer

## Maintainability Score

- Structure: 4/10
- Reuse: 4/10
- Error handling: 3/10
- Readability: 6/10
- Overall: 4/10
