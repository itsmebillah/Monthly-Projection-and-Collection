# Modernization Roadmap

## Phase 1: Stabilize

- Fix authentication and authorization architecture
- Reduce deployment exposure
- Add safe rendering and payload validation
- Correct key business metrics

## Phase 2: Modularize

- Split `Code.js` into auth, data access, reporting, and utils modules
- Split `Index.html` into HTML/CSS/JS assets
- Introduce shared render helpers and report helpers

## Phase 3: Optimize

- Add cached hierarchy lookup
- Add pre-aggregated monthly/daily summary tables or sheets
- Reduce full-sheet scans
- Add concurrency handling

## Phase 4: Productize

- Add real names and IDs across hierarchy
- Add role-aware session handling
- Add test coverage
- Add operational docs and schema docs

## Phase 5: Replatform If Needed

If scale or security needs rise, move from spreadsheet-backed OLTP to:

- proper identity provider
- database with indexed queries
- API layer with typed contracts
- frontend component architecture
