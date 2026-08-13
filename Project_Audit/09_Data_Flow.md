# Data Flow

## Authentication Data Flow

1. Browser sends `userId` and `password`
2. Backend reads `Auth`
3. Backend returns `user.id`, `user.role`, `user.name`
4. Browser stores this in `currentUser`
5. Browser resends `currentUser` on all later RPC calls

Critical note:

This is the core trust break. The backend does not independently re-derive identity after login.

## Projection Submission Flow

1. `loadEntry('Projection')` reads `Hierarchy` and `Data`
2. Browser renders dealer inputs
3. User enters amounts
4. `handleSubmit('Projection')` collects form fields
5. Browser sends `formData`, `currentUser`, and `currentMeta`
6. Backend writes rows to `Data`
7. Browser reloads entry view and dashboard

## Collection Submission Flow

1. `loadEntry('Collection')` reads `Hierarchy` and `Data`
2. Existing projection is shown as target reference
3. User enters amount and bank
4. Browser sends mutable payload to backend
5. Backend writes collection rows to `Data`
6. Browser refreshes local views

## Dashboard Flow

1. Browser calls `getDashboardData(currentUser)`
2. Backend loads `Data`
3. Backend loads hierarchy scope
4. For TSM, backend also loads `Hierarchy` for secondary data
5. Backend returns rollups
6. Browser writes values into stat cards

## Reporting Flow

### Filtered Report

1. Browser chooses date and dealer
2. Backend scans `Data`
3. Backend filters by role scope, date, dealer
4. Browser renders cards and client-side summary

### Comparison

1. Backend scans `Hierarchy` for counts and mapping
2. Backend scans `Data` for today
3. Backend aggregates by role-specific grouping
4. Browser renders summary tables and optional drilldown

### Monthly Hierarchy Reports

1. Backend scans `Hierarchy`
2. Backend scans `Data`
3. Backend builds nested monthly summaries
4. Browser renders summary and drilldowns

## Data Quality Risks

- User identity data originates from client after login
- Business date and created timestamp have different semantics
- Dealer name is both display text and join key
- Multiple functions compute similar metrics independently
