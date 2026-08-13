# Phase 1 Critical Fixes

## Goal

Eliminate the most dangerous production risks in security and data integrity while preserving all current workflows.

## Business Reason

The current system has a critical trust failure: backend authorization depends on client-supplied user objects. If this is not fixed first, every future feature increases exposure and operational risk.

## Scope

- Server-side identity validation
- Session ownership model
- Removal of client-trusted role decisions for protected operations
- Write-path validation
- Hardening of deployment exposure
- Basic output/input safety controls

## Files Affected

- `appsscript.json`
- `Code.js`
- `Index.html`
- `.clasp.json`
- future security/config docs

## Risk Level

High

## Dependencies

- Full understanding of current role logic
- Defined target session/auth approach
- Agreement on access policy for deployment

## Estimated Complexity

High

## Backward Compatibility Concerns

- Login flow behavior may change
- Session state may replace the current client-global identity pattern
- Role/tab visibility must still preserve current user expectations

## Testing Requirements

- Login success/failure by role
- Protected RPC access with tampered client payloads
- Submission validation for projection and collection
- Session expiry/logout behavior
- Regression of dashboard and reporting access

## Expected User Impact

- Users may experience a more explicit authenticated session model
- Unauthorized manipulations should stop working
- Normal users should see little or no workflow change

## Success Criteria

- No protected operation trusts client-side role or user object
- Submission hierarchy attribution is server-derived
- Anonymous exposure is removed or narrowed appropriately
- Basic XSS and formula injection paths are closed
- Existing TSM/RSM/ASM/Admin workflows still function

## Rollback Strategy

- Deploy behind a reversible version
- Preserve old auth logic in previous deployment version only
- Roll back manifest and backend together if login/access failure emerges

## Recommended Work Breakdown

1. Replace client-trusted authorization path
2. Introduce server-owned session/user resolution
3. Rework write endpoints to derive scope on server
4. Validate type/date/month/bank/amount inputs
5. Harden output rendering contract
6. Reassess deployment access settings
