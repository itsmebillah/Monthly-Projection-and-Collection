# Final Score

## Scorecard

| Area | Score | Reason |
|---|---:|---|
| Architecture | 4/10 | Clear intent but monolithic and tightly coupled |
| Security | 2/10 | Critical authz flaw, anonymous deployment, plaintext passwords |
| Performance | 4/10 | Heavy repeated full-sheet scans, but batched writes help |
| Maintainability | 4/10 | Readable but duplicated and mixed concerns |
| Readability | 6/10 | Names are mostly understandable despite file sprawl |
| Scalability | 3/10 | Spreadsheet full scans and no caching constrain growth |
| Developer Experience | 4/10 | Simple repo, but no tests, modules, or contracts |
| Overall | 4/10 | Functional prototype quality, not production-safe |

## Top 100 Improvements Ranked By Priority

1. Stop trusting client-supplied `currentUser`.
2. Restrict web app access from anonymous to authenticated users.
3. Replace plaintext passwords with password hashes.
4. Introduce server-side session or identity revalidation.
5. Escape all sheet-derived HTML output.
6. Remove inline dynamic `onclick` string interpolation.
7. Validate all server RPC inputs.
8. Resolve user scope server-side from authoritative data.
9. Remove `ALLOWALL` X-Frame policy unless explicitly required.
10. Add `LockService` around submission writes.
11. Add duplicate-submit protection in the client.
12. Ignore client-sent `meta`; derive hierarchy from user identity.
13. Normalize and sanitize `bank` before writing to Sheets.
14. Add formula-injection protection for sheet writes.
15. Fix `last30FailAmt` metric logic.
16. Add structured error responses instead of silent empty fallbacks.
17. Add centralized logging policy and remove noisy debug logs.
18. Use server-provided current date/month for UI defaults.
19. Load report dealer options independently of projection view.
20. Add stable dealer IDs to the data model.
21. Replace dealer-name joins with ID-based joins.
22. Replace magic column indices with named constants.
23. Replace sheet names with constants.
24. Replace role strings with constants/enums.
25. Replace type strings with constants/enums.
26. Add schema validation for `Auth` rows.
27. Add schema validation for `Hierarchy` rows.
28. Add schema validation for `Data` rows.
29. Add uniqueness checks for `Auth.userId`.
30. Add uniqueness checks for hierarchy assignments.
31. Add uniqueness/idempotency rules for transaction writes.
32. Store a canonical typed business date contract.
33. Add submitted-by metadata separate from hierarchy IDs.
34. Add audit trail fields for updates and source.
35. Introduce shared date utility helpers.
36. Introduce shared amount parsing helpers.
37. Introduce shared currency formatting config.
38. Introduce shared completion/gap calculation helpers.
39. Centralize hierarchy scope resolution.
40. Centralize monthly aggregation logic.
41. Centralize daily comparison aggregation logic.
42. Centralize empty-state rendering helpers.
43. Centralize table-rendering helpers.
44. Split frontend JS from HTML.
45. Split CSS from HTML.
46. Split backend by service domain.
47. Create an auth service module.
48. Create a sheet repository/data-access layer.
49. Create a report service layer.
50. Create a validation layer.
51. Add automated tests for login logic.
52. Add automated tests for dashboard metrics.
53. Add automated tests for projection submission.
54. Add automated tests for collection submission.
55. Add automated tests for comparison rollups.
56. Add automated tests for bank reports.
57. Add automated tests for RSM monthly reports.
58. Add automated tests for ASM monthly reports.
59. Add tests for timezone edge cases.
60. Add tests for duplicate hierarchy rows.
61. Cache hierarchy data with short TTL.
62. Cache daily dashboard aggregates with short TTL.
63. Cache monthly report aggregates where acceptable.
64. Reduce repeated `Utilities.formatDate` calls inside loops.
65. Precompute month keys during scans.
66. Avoid repeated full `Data` scans on post-submit refresh.
67. Add pagination to filtered reports.
68. Add drilldown result limits for large data sets.
69. Add request reference counting for loader state.
70. Prevent multiple toast collisions with a queue.
71. Add explicit no-data vs error UI states.
72. Add real TSM names instead of `TSM-<id>`.
73. Add real RSM names instead of `RSM-<id>`.
74. Add real ASM names where needed.
75. Remove unused CSS classes.
76. Remove unused variables like `thisMonth` in `getSecondaryData`.
77. Remove unused `rsmMap` in `getBankWiseReport`.
78. Fix misleading RSM comparison row expansion behavior.
79. Use event delegation instead of inline handlers.
80. Replace large HTML strings with safer DOM construction.
81. Add submit button disabled states while requests are in flight.
82. Add client-side amount max/precision rules.
83. Add server-side numeric bounds for amounts.
84. Add server-side allowed-bank validation.
85. Add month format validation.
86. Add date format validation.
87. Add transaction type validation.
88. Add monitoring for failed login attempts.
89. Add monitoring for write failures.
90. Add deployment/environment documentation.
91. Add sheet schema documentation in repo.
92. Add README with role model and flows.
93. Add code linting/formatting standards.
94. Add pre-deploy validation checks.
95. Restore or remove historical artifacts intentionally and document the choice.
96. Decide whether PWA support is still a product requirement.
97. Decide whether print/export is still a product requirement.
98. Separate operational reporting from transactional storage.
99. Consider moving auth out of Sheets.
100. Consider moving the whole system to a proper API + database architecture if usage grows.
