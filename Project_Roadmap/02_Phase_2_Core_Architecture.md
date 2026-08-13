# Phase 2 Core Architecture

## Goal

Create a stable application foundation that supports secure growth, clearer business rules, and lower-risk future development.

## Business Reason

The current system is functional but structurally fragile. Without better architectural boundaries, every future change will increase duplication, regression risk, and onboarding cost.

## Scope

- Introduce explicit application layers
- Standardize sheet schema access
- Centralize role and hierarchy rules
- Centralize date/type/status constants
- Create a settings/config structure for company/system values
- Prepare the codebase for future module expansion

## Files Affected

- `Code.js`
- `Index.html`
- `appsscript.json`
- `Master_Specification_Reviewed.md`
- future config/settings modules
- future architecture docs

## Risk Level

Medium

## Dependencies

- Phase 1 complete
- Stable server-side identity model

## Estimated Complexity

Medium to High

## Backward Compatibility Concerns

- Internal architecture can change without changing user-visible behavior
- Existing sheet data structures must continue working

## Testing Requirements

- Regression on every existing RPC
- Role scope validation across all report paths
- Consistency of dashboard numbers before and after restructuring
- Configuration loading behavior

## Expected User Impact

- Minimal direct user change
- More stable behavior and fewer hidden defects

## Success Criteria

- Shared business rules are centralized
- Sheet columns and names are no longer spread as magic values everywhere
- Future settings such as company name, logo, timezone, and currency have a clear home
- Existing workflows remain intact

## Rollback Strategy

- Keep module extraction incremental
- Release one architectural slice at a time
- Roll back by version if a centralized helper introduces regression

## Recommended Work Breakdown

1. Define constants and schema maps
2. Centralize hierarchy and role resolution
3. Centralize date and amount rules
4. Create system settings model
5. Normalize backend response patterns
