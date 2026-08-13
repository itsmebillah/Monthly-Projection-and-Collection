# Phase 3 Mobile First UI

## Goal

Redesign the current user experience around fast, field-ready mobile execution while preserving existing workflows.

## Business Reason

Most users will operate the system from Android phones in the field. Productivity improvements here deliver immediate business value through faster entry, fewer mistakes, and lower friction.

## Scope

- Mobile-first layout refinement
- Sticky action areas
- Better touch targets
- Faster projection/collection entry flow
- Reduced scrolling and typing
- Better light-theme readability
- Cleaner role-aware navigation

## Files Affected

- `Index.html`
- future split CSS/JS UI files
- branding/settings assets when introduced

## Risk Level

Medium

## Dependencies

- Phase 1 complete for safe operations
- Phase 2 settings/config structure preferred

## Estimated Complexity

Medium

## Backward Compatibility Concerns

- User muscle memory for some screens may change
- Field entry sequence must remain familiar
- Existing data semantics must not change

## Testing Requirements

- Android phone viewport testing
- Low-width mobile layout testing
- Touch-target verification
- Projection/collection completion-time checks
- Bright light readability review
- Regression on every nav path

## Expected User Impact

- Faster daily usage
- Less scrolling
- More obvious actions
- Better readability outdoors

## Success Criteria

- No horizontal scrolling on mobile
- Sticky action behavior works reliably
- Entry flow uses large targets and efficient spacing
- Light theme remains default and readable
- Current workflows become faster, not more complex

## Rollback Strategy

- Ship per-screen improvements incrementally
- Keep old layout patterns available in previous deployment version
- Roll back view-specific UI regressions independently

## Recommended Work Breakdown

1. Optimize login and navigation shell
2. Optimize TSM entry views
3. Optimize comparison/report mobile layouts
4. Improve hierarchy drilldown readability
5. Add future-ready UX hooks such as quick search/recent dealer patterns
