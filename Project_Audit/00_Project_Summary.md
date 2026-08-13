# Project Summary

## Scope

This audit covers the current working tree files:

- `.clasp.json`
- `appsscript.json`
- `Code.js`
- `Index.html`

Git metadata also shows previously tracked but currently deleted artifacts:

- `.vscode/launch.json`
- `PrintView.html`
- `manifest.json`
- `service-worker.js`

Those deleted artifacts are noted where relevant, but the active application runtime is defined by the four files above.

## What The Application Is

This is a Google Apps Script web app for dealer projection and collection tracking. It uses:

- A single Apps Script backend in `Code.js`
- A single monolithic frontend in `Index.html`
- A Google Spreadsheet as both database and identity store
- Role-based views for `TSM`, `RSM`, `ASM`, and `Admin`

## High-Level Mental Model

- Users log in with `userId` and plaintext password stored in the `Auth` sheet.
- The frontend stores the returned `user` object in a global variable.
- Every later backend call trusts that client-supplied `user` object.
- Data is read from three sheets: `Auth`, `Hierarchy`, and `Data`.
- TSM users submit projections and collections.
- RSM, ASM, and Admin users consume rollup reports.
- The UI is mobile-first, single-page, and fully client-rendered.

## Primary Strengths

- Small codebase with a low deployment footprint
- Batched writes in `submitTransaction()` via `setValues()`
- Clear role intent in the product model
- Useful reporting concepts already present
- Spreadsheet schema is simple enough to understand quickly

## Primary Weaknesses

- Critical security model failure: backend trusts client-provided role and identity
- Anonymous web app deployment with weak authentication design
- Full-sheet scans on nearly every request
- Spreadsheet used as auth store, hierarchy store, and transactional store with no caching
- Monolithic frontend file mixing HTML, CSS, and JS
- Heavy duplication across report rendering and aggregation logic
- Silent error handling masks defects and data issues

## Overall Assessment

The project is functional and understandable, but it is not safe for hostile or semi-trusted environments in its current form. The most serious issue is not style or performance; it is authorization integrity. Any user who can open DevTools can likely impersonate other roles by altering the `currentUser` object sent to backend methods.

Until server-side identity validation is fixed, all business reports and write operations should be treated as untrusted.
