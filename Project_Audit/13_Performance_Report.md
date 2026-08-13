# Performance Report

## Executive Summary

The app will work at small scale, but the current design performs repeated full-sheet reads on almost every interaction. Scalability is constrained more by data-access pattern than by rendering alone.

## Main Performance Issues

### 1. Repeated Full `Data` Sheet Scans

Affected functions:

- `getFilteredReportData`
- `getDealerCollectionThisMonth`
- `getDashboardData`
- `getEntryData`
- `getDealerWiseComparison`
- `getBankWiseReport`
- `getRSMMonthlyReport`
- `getTSMDealersReport`
- `getASMMonthlyReport`
- `getRSMTSMReport`
- `getASMTSMDealersReport`

Impact:

- Linear cost on every request
- Same rows repeatedly parsed and date-formatted

### 2. Repeated Full `Hierarchy` Sheet Scans

Affected functions:

- `getSecondaryData`
- `getEntryData`
- `getDealerWiseComparison`
- `getBankWiseReport`
- `getRSMMonthlyReport`
- `getTSMDealersReport`
- `getASMMonthlyReport`
- `getRSMTSMReport`
- `getASMTSMDealersReport`
- `getHierarchyScope`

### 3. Cascading Reads After Submit

After a successful submit, the client immediately calls:

- `loadEntry(type)`
- `loadDashboard()`

That causes additional full-sheet scans right after a write.

### 4. Date Parsing In Loops

Multiple functions repeatedly execute:

- `new Date(row[x])`
- `Utilities.formatDate(...)`

inside full dataset loops.

### 5. No Cache Usage

Despite many repeated reads of relatively stable data:

- no `CacheService`
- no memoization
- no pre-aggregation

### 6. No Concurrency Control

`submitTransaction()` does not use `LockService`, creating race-condition risk around parallel submissions.

## Things Done Well

- Batched write via `setValues()`
- No `appendRow()` abuse
- No repeated `setValue()` loops for writes

## UI Performance Concerns

- Many large `innerHTML` string builds
- No pagination for report results
- No incremental rendering
- Loader has no request reference counting

## Performance Score

- Read efficiency: 3/10
- Write efficiency: 6/10
- Frontend rendering: 5/10
- Scalability: 3/10
- Overall: 4/10
