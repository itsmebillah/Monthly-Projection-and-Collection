# User Flow

## Login Flow

1. User lands on `login-view`
2. User enters ID and password
3. `handleLogin()` calls `loginUser()`
4. If success, `currentUser` is stored and `initApp()` runs
5. App hides login and shows SPA shell

## TSM Flow

1. Login
2. View dashboard metrics
3. Open `Proj` tab
4. Load assigned dealers and tomorrow projection context
5. Enter projection values
6. Submit projection
7. Open `Coll` tab
8. See today target reference and optional bank
9. Enter collection values
10. Submit collection
11. Review comparison and filtered report views

## RSM Flow

1. Login
2. View dashboard
3. Open comparison/report views
4. Open `RSM Report`
5. Select month
6. Review TSM monthly summary
7. Drill into dealer details for a TSM

## ASM Flow

1. Login
2. View dashboard
3. Open comparison/report views
4. Open `ASM Report`
5. Select month
6. Review RSM summary
7. Drill into TSM list for an RSM
8. Drill into dealer detail for a TSM

## Admin Flow

1. Login
2. View dashboard
3. Open comparison/report views
4. Open `Bank Report`
5. Review today bank totals
6. Drill into RSM totals for a bank

## User Experience Risks

- No persistent session; page reload returns user to login
- Role-based tabs are hidden, not secure
- Report dealer list is populated only if projection entry data was previously loaded
- Drilldowns depend on inline dynamic HTML generation
- Large datasets could create slow scroll-heavy screens
