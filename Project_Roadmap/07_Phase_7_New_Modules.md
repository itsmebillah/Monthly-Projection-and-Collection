# Phase 7 New Modules

## Goal

Expand beyond projection and collection into adjacent operational modules while keeping the core stable.

## Business Reason

Business value increases when the system becomes the daily operational hub rather than a single-purpose tool. However, expansion should come only after the core platform is trustworthy and maintainable.

## Scope

Likely next modules:

- Dealer Management
- Ready Sale enhancements
- Order Management
- Attendance
- Notifications
- Target/KPI views

## Files Affected

- `Code.js`
- `Index.html`
- future module files
- future settings/configuration files
- future schema docs

## Risk Level

High

## Dependencies

- Phases 1 through 6 complete enough to support module growth

## Estimated Complexity

High

## Backward Compatibility Concerns

- Existing roles and workflows must keep working
- Navigation complexity must remain manageable on mobile
- Data model expansion must not corrupt current sheets

## Testing Requirements

- Module-by-module testing
- Cross-role access testing
- Navigation regression testing
- Data integrity testing for new sheet/schema flows

## Expected User Impact

- More daily activity moves into the platform
- Broader value across field and management roles

## Success Criteria

- Each module is independently deployable
- Core workflows remain stable
- Role access remains explicit and secure

## Rollback Strategy

- Ship one module at a time
- Keep new module entry points isolated
- Disable a single module without impacting others

## Recommended Work Breakdown

1. Introduce dealer-centric module foundations
2. Add operational entry modules
3. Add management notification and KPI surfaces
4. Validate module boundaries before adding more
