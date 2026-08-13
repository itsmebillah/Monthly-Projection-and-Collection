# Security Report

## Executive Summary

Security posture is poor and has one critical architectural failure: authorization is client-trusted. The app should be treated as insecure for production use until identity and authorization are redesigned.

## Critical Findings

### 1. Client-Supplied Identity And Role Are Trusted

Evidence:

- Frontend stores `currentUser` globally and sends it in every RPC call
- Backend functions branch directly on `user.role` and `user.id`

Impact:

- Role escalation
- Unauthorized read access
- Unauthorized write access
- Tampered reports and fraudulent submissions

Likelihood:

- Very high

Fix strategy:

- Derive identity server-side after login
- Use session tokens or server-side user state
- Revalidate role and scope on every request

### 2. Anonymous Web App Exposure

Evidence:

- `appsscript.json` sets `access` to `ANYONE_ANONYMOUS`

Impact:

- Broad public attack surface

Likelihood:

- High

Fix strategy:

- Restrict access to authenticated domain users or explicit identities

### 3. Plaintext Password Storage

Evidence:

- `loginUser()` compares sheet value directly to input password

Impact:

- Credential compromise
- Admin visibility of user passwords
- Easy credential reuse fallout

Likelihood:

- High

Fix strategy:

- Hash passwords with a modern algorithm
- Store only password hashes and metadata

## High Findings

### 4. No Session Handling

- No token
- No expiration
- No logout invalidation
- No server continuity of identity

### 5. XSS/HTML Injection Via `innerHTML`

Unescaped sheet-derived values are inserted into HTML in many renderers:

- dealer names
- bank names
- TSM/RSM names and IDs
- report fields

If a sheet value includes HTML or JS payloads, the UI can execute it.

### 6. Inline Event Injection Risk

Dynamic `onclick="..."` strings interpolate values such as bank names, dealer labels, and names. Quotes or crafted content can break out of attributes.

### 7. Spreadsheet Formula Injection Risk

`submitTransaction()` trusts `bank` and other client payload fields enough to write them into sheets. A malicious payload starting with `=` could create spreadsheet formulas if not normalized.

### 8. Clickjacking Exposure

`doGet()` sets:

- `HtmlService.XFrameOptionsMode.ALLOWALL`

### 9. Logging Sensitive Operational Data

Production logs include:

- user IDs
- dealer names
- amounts
- report structures

## Medium Findings

### Authentication

- No login attempt throttling
- No account disable/lockout
- No password policy
- No MFA

### Authorization

- UI hiding is mistaken for security in several places
- Parameter-based scoping can be bypassed if identity is spoofed

### Input Validation

- `selectedDate`, `selectedDealer`, `month`, `bank`, `meta`, and `user` are not robustly validated
- Amounts are only weakly filtered by `parseFloat(...) > 0`

### Data Exposure

- Reports expose raw IDs instead of masked or named identities
- Backend errors are sometimes surfaced directly to users

### Secrets

- `.clasp.json` exposes Apps Script `scriptId`
- No passwords are hardcoded in files, which is good

## Security Score

- Authentication: 2/10
- Authorization: 1/10
- Input handling: 3/10
- Output encoding: 2/10
- Deployment security: 2/10
- Overall: 2/10
