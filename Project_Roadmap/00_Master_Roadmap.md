# Master Roadmap

## Objective

Transform the current Google Apps Script projection and collection application into a production-grade Sales Operating System for PT Consumer Products Industries without a full rewrite, without breaking current workflows, and with every phase independently deployable, testable, and reversible.

## Guiding Principles

- Security before feature expansion
- Preserve existing business workflows
- Ship in reversible increments
- Favor mobile-first field productivity
- Improve data integrity before analytics complexity
- Separate modernization from product expansion

## Recommended Execution Order

1. Phase 1: Critical Fixes
2. Phase 2: Core Architecture
3. Phase 3: Mobile First UI
4. Phase 4: Admin Dashboard
5. Phase 5: Performance
6. Phase 6: Code Refactoring
7. Phase 7: New Modules
8. Phase 8: Sales OS

## Why This Order Minimizes Risk

- It closes critical trust and data integrity gaps before the system becomes more powerful.
- It improves foundations before UI expansion and module growth.
- It avoids scaling insecure or duplicated patterns.
- It keeps the current business flow operational while architecture improves underneath.
- It separates “stabilize the platform” from “expand the product.”

## Phase Summary

| Phase | Focus | Business Priority | Risk |
|---|---|---|---|
| 1 | Security, auth, integrity | Highest | High |
| 2 | Session model, config, schema, roles | High | Medium |
| 3 | Mobile-first workflow optimization | High | Medium |
| 4 | Admin/reporting usability and governance | Medium | Medium |
| 5 | Data-access efficiency and scalability | High | Medium |
| 6 | Controlled refactoring and modularization | Medium | Medium |
| 7 | New operational modules | Medium | High |
| 8 | Full Sales OS expansion | Long-term | High |

## Architectural Strategy

The system should evolve through four major layers of maturity:

1. Secure the current app
2. Stabilize and structure the core
3. Improve operational UX for daily users
4. Expand into a broader modular Sales OS

## Non-Negotiables

- No big-bang rewrite
- No client-trusted authorization
- No broken backward compatibility without explicit approval
- No schema-breaking change without migration plan
- No production deployment without rollback path

## Deliverables In This Roadmap Set

- Phase-by-phase implementation roadmap
- Risk assessment
- File modification map
- Testing strategy
- Deployment strategy
- Rollback strategy

## Final Recommendation

The best execution order is the exact priority sequence above because it prevents the team from investing in polish or new modules on top of an insecure and weakly structured foundation.
