# Master Specification Reviewed

## Status

This document is based on a full review of every file inside `Project_Audit/` and the additional product direction provided afterward.

`Project_Audit/` remains the current source of truth for the existing system.

This file is the reviewed architectural and product-level understanding that should guide future changes.

## 1. Project Understanding

The current application is a Google Apps Script web app backed by a single Google Spreadsheet. In its present form, it functions primarily as a dealer projection and collection tracking system with role-aware views for `TSM`, `RSM`, `ASM`, and `Admin`.

However, the intended product direction is broader. This project is evolving into a complete Sales Operating System for PT Consumer Products Industries. The current app should therefore be treated as an early operational core, not the final product boundary.

The future platform is expected to support daily operational use across field and management roles including:

- `Sales Representative (SR)`
- `TSM`
- `ASM`
- `NSM`
- `Admin`

The long-term system is expected to expand into modules such as:

- Ready Sale
- Order Management
- Dealer Management
- Collection
- Attendance
- GPS
- Leave
- Notifications
- Target
- KPI Dashboard
- Reports
- Inventory
- Admin Console
- Analytics
- Settings
- Activity Logs
- Audit Logs

## 2. Current Architecture Understanding

### Runtime

The current live application is a 2-tier Apps Script system:

1. A browser SPA rendered from `Index.html`
2. A Google Apps Script backend implemented in `Code.js`

The only active persistence layer is a bound spreadsheet.

### Current Files

The active working-tree runtime currently depends on:

- `.clasp.json`
- `appsscript.json`
- `Code.js`
- `Index.html`

Historical git-tracked files such as `PrintView.html`, `manifest.json`, and `service-worker.js` indicate prior experiments or removed features, but they are not part of the active runtime now.

### Data Model

The app currently depends on three sheets:

- `Auth`
- `Hierarchy`
- `Data`

Inferred roles of those sheets:

- `Auth`: user login source
- `Hierarchy`: manager hierarchy, TSM assignment, dealer mapping, secondary sales target
- `Data`: transactional ledger for projections and collections

### Architectural Character

The current codebase is:

- flat
- monolithic
- tightly coupled
- spreadsheet-centric
- function-oriented rather than layered

This means it is understandable, but it does not yet have the modular boundaries expected for a larger Sales OS.

## 3. Current Business Flow Understanding

### Present Core Business Workflow

The current production flow centers on field collection/projection tracking.

#### TSM Flow

- Login
- View dashboard
- Submit tomorrow projection for assigned dealers
- Submit today collection for assigned dealers
- Optionally select bank during collection
- Review comparison and filtered report views

#### RSM Flow

- Login
- Review dashboard and comparison
- View monthly TSM performance
- Drill down into dealer-level monthly detail

#### ASM Flow

- Login
- Review dashboard and comparison
- View monthly RSM performance
- Drill into TSM summaries
- Drill into dealer-level detail

#### Admin Flow

- Login
- Review dashboard and comparison
- View bank-wise collection summary
- Drill into bank-level RSM summaries

### Current Domain Scope

Even though the current workflows are limited, they already imply the beginnings of a hierarchical sales operations model:

- field-entry workflow
- manager visibility workflow
- daily monitoring
- monthly performance analysis
- hierarchy-aware reporting

That aligns with the future Sales OS direction.

## 4. Current User Flow Understanding

### Login Flow

- User enters `userId` and password
- Backend reads `Auth`
- Frontend stores returned `user` object
- Frontend shows role-specific tabs

### Navigation Flow

The frontend uses a single-page hidden/show view model with these active views:

- Login
- Home dashboard
- Projection entry
- Collection entry
- Comparison
- Report
- Bank report
- RSM report
- ASM report

Navigation is currently manual and stateful inside the DOM, not route-driven.

### Interaction Pattern

The app currently emphasizes:

- card-based summaries
- dynamic form rows
- bottom navigation
- table-based drilldowns
- loader/toast feedback

This is a reasonable base for field operations, but it still needs stronger UX discipline for a true mobile-first Sales OS.

## 5. UI Philosophy Going Forward

The product direction supplied after the audit materially sharpens the UI/UX requirements.

### Core UI Principles

1. Mobile first
2. Light theme first
3. Speed first

### Meaning For This Project

The system should be designed primarily for Android field usage, with desktop being secondary and mostly relevant to admin workflows.

That means future UI decisions should favor:

- large touch targets
- minimal typing
- bottom action patterns on mobile
- sticky summary and sticky actions
- readable typography under sunlight
- high contrast day-mode defaults
- minimal clutter
- no horizontal scrolling on mobile
- fast perceived response

### UX Expectations

Important actions should move toward:

- autofocus
- auto-next behavior where sensible
- quick search
- recent dealer shortcuts
- favorite dealer shortcuts
- sticky submit action
- instant calculation
- numeric keyboard-first inputs
- future offline draft support

### Branding / Product Identity

The following are expected to be preserved and gradually made configurable where appropriate:

- company branding
- developer footer
- print watermark
- WhatsApp button
- portfolio link

### Configurable Settings

These settings should remain configurable:

- Company Name
- Logo
- System Name
- Footer
- Timezone
- Currency
- Currency Symbol

## 6. Security Rules And Understanding

### Most Important Security Rule

Never trust client-side role information.
Never trust client-side user objects.

This is the most critical rule because the audit confirmed that the current system does exactly that.

### Current Critical Security Weakness

The frontend stores `currentUser` and resends it to every backend RPC. Backend methods trust `user.id` and `user.role` from the browser for both scoping and authorization decisions.

Because of that, the current system should be treated as insecure until corrected.

### Required Security Direction

Every protected operation must verify server-side:

- Session
- User
- Role
- Permission
- Hierarchy

No future protected feature should rely on:

- hidden tabs
- client-side role checks
- client-sent hierarchy metadata
- client-sent user objects

### Additional Security Themes

Future work must also address:

- plaintext password removal
- deployment exposure reduction
- input validation
- XSS prevention
- spreadsheet formula injection prevention
- logging discipline
- proper server-side authorization boundaries

## 7. Performance Understanding And Rules

### Current Performance Reality

The main performance weakness is repeated full-sheet scanning.

The current backend repeatedly reads:

- all rows from `Data`
- all rows from `Hierarchy`

for dashboards, reports, entry forms, and comparisons.

### Required Performance Direction

Future changes should prioritize:

- avoiding repeated sheet scans
- avoiding duplicate reads
- avoiding duplicate writes
- caching hierarchy and frequent summaries
- batching writes
- minimizing payload sizes
- keeping the UI responsive on low-powered Android devices

### UX Performance Standard

The system should feel fast for field employees. That means reducing:

- clicks
- typing
- scrolling
- wait time

## 8. Development Rules For Future Changes

The attached product direction established clear working rules, and these should be treated as active engineering constraints.

### Before Changing Anything

1. Read the existing implementation
2. Explain understanding
3. Identify affected files
4. Identify risks
5. Propose implementation
6. Wait for approval if the change is architectural

### Engineering Principles

- Reuse existing components where possible
- Avoid duplicate logic
- Avoid dead code
- Avoid unnecessary global variables
- Do not create spaghetti code
- Do not remove functionality unless instructed
- Do not guess business logic
- Preserve existing workflows unless intentionally redesigned
- Maintain compatibility with current data

### Backward Compatibility Rule

Existing workflows should remain functional unless there is an explicit decision to redesign them.

That is especially important because the system is intended for daily operational use.

## 9. What Should Be Considered Stable vs Transitional

### Stable Intent

These appear stable:

- spreadsheet-backed current runtime
- hierarchical sales reporting concept
- field-entry focus
- mobile-first direction
- dashboard/reporting orientation
- configurable branding/settings requirement

### Transitional / Likely To Change

These are likely transitional:

- current auth model
- current role set
- current single-file structure
- current report duplication
- current monolithic frontend
- current lack of settings module

## 10. Reviewed Architectural Position

My current understanding is:

The system should be treated as an operational prototype that already contains valuable business workflow and reporting behavior, but it is not yet architecturally ready to serve as a secure, scalable Sales OS without careful staged improvement.

The correct path is not a blind rewrite.

The correct path is staged evolution:

1. Secure the identity and authorization model
2. Preserve existing business workflows
3. Improve performance and reduce duplicate data access
4. Modularize the codebase incrementally
5. Expand the domain into the broader Sales OS

## 11. Immediate Constraints For Any Upcoming Implementation

Before any code change, the following must be assumed:

- the audit findings are valid unless disproven by new code
- server-side trust boundaries must be fixed before sensitive feature expansion
- mobile-first UX must lead product decisions
- light theme remains default
- speed and operational simplicity matter more than decorative UI complexity
- architectural rewrites require explicit approval

## 12. Conclusion

The current project is best understood as:

- a spreadsheet-backed Google Apps Script sales operations prototype
- currently centered on projection, collection, and hierarchy reporting
- intended to evolve into a full Sales Operating System
- constrained by serious security and scalability issues that must be addressed before broad expansion

The reviewed direction is clear:

Preserve the useful operational core, fix the trust model, design for mobile field execution, and evolve the product deliberately into a larger Sales OS without breaking current workflows.
