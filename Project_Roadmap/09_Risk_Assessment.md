# Risk Assessment

## Highest Risks

### 1. Security Regression Risk

Why:

- Current auth model is weak
- Security changes affect every protected workflow

Mitigation:

- Change auth first
- Test every role path
- Use reversible deployment versions

### 2. Data Integrity Risk

Why:

- Current sheet-driven flows lack strong validation and idempotency

Mitigation:

- Validate server-side
- Add submission locking and input normalization
- Preserve sheet compatibility

### 3. Business Workflow Disruption Risk

Why:

- Field users rely on daily entry workflows

Mitigation:

- Keep TSM entry flow stable during foundational work
- Use incremental UI changes

### 4. Reporting Accuracy Risk

Why:

- Shared aggregations are currently duplicated and fragile

Mitigation:

- Centralize logic carefully
- Compare old vs new results before rollout

### 5. Performance Optimization Risk

Why:

- Caching and summaries can introduce stale or inconsistent data

Mitigation:

- Use short TTLs
- Define cache invalidation rules
- Start with non-destructive optimizations

### 6. Refactor Risk

Why:

- Monolithic files make extraction sensitive

Mitigation:

- Refactor after stabilization
- Keep changes slice-based and testable

## Phase Risk Profile

| Phase | Risk | Main Risk Type |
|---|---|---|
| 1 | High | Security/access regression |
| 2 | Medium | Architectural integration |
| 3 | Medium | Workflow and UX regression |
| 4 | Medium | Reporting/admin usability regression |
| 5 | Medium | Data consistency/performance tuning |
| 6 | Medium | Refactor-induced regression |
| 7 | High | Module sprawl and data complexity |
| 8 | High | System-wide integration complexity |

## Overall Risk Position

The safest path is incremental modernization with strict regression discipline. The riskiest mistake would be mixing foundational security work, UI redesign, refactoring, and module expansion in the same release wave.
