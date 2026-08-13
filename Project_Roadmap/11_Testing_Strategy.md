# Testing Strategy

## Objective

Provide a complete testing approach that supports incremental modernization, protects current workflows, and allows every phase to be independently deployable and reversible.

## Testing Layers

### Unit Testing

Focus:

- date helpers
- amount parsing
- hierarchy resolution
- permission checks
- report aggregations
- dashboard metrics

Priority:

- high for backend calculation logic
- medium for frontend helper utilities

### Integration Testing

Focus:

- `google.script.run` request/response paths
- login to session lifecycle
- entry form to sheet write flow
- dashboard/reporting data consistency
- hierarchy-based access enforcement

### Manual Testing

Focus:

- full user journeys
- edge-case validation
- business acceptance
- regression verification after each phase

### Mobile Testing

Devices/Viewports:

- Android phones first
- low-width viewport
- medium-width phones
- tablet portrait

Focus:

- touch targets
- scrolling behavior
- sticky actions
- numeric input usability
- outdoor readability bias through high-contrast checks

### Desktop Testing

Focus:

- admin dashboard
- report density
- drilldown clarity
- table readability

### Role Testing

Roles:

- SR when introduced
- TSM
- ASM
- NSM when introduced
- Admin

Focus:

- login access
- visible navigation
- protected data access
- permitted actions only

### Security Testing

Focus:

- tampered client payloads
- spoofed role attempts
- unauthorized drilldown access
- XSS payload checks
- spreadsheet formula injection attempts
- session expiry and logout behavior

### Performance Testing

Focus:

- dashboard load time
- entry load time
- report load time
- monthly report load time
- submission completion time
- large-row-volume behavior

### Regression Testing

Must run after every phase:

- login
- dashboard
- projection submit
- collection submit
- comparison
- filtered report
- bank report
- RSM report
- ASM report

## Phase-Based Testing Emphasis

| Phase | Primary Testing Focus |
|---|---|
| 1 | Security, auth, access control, write validation |
| 2 | Integration and regression consistency |
| 3 | Mobile/manual UX testing |
| 4 | Desktop/tablet/admin report testing |
| 5 | Performance and data consistency |
| 6 | Regression and snapshot comparison |
| 7 | Module integration and role expansion |
| 8 | End-to-end system and governance testing |

## Test Exit Criteria Per Phase

- No critical auth/data regression
- Existing production flows still work
- Phase-specific success criteria are met
- Rollback remains possible

## Recommended Validation Rhythm

1. Local/dev validation
2. Controlled UAT
3. Limited production deployment
4. Monitor
5. Expand rollout
