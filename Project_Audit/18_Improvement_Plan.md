# Improvement Plan

## Immediate

1. Move from client-trusted user objects to server-trusted identity.
2. Restrict web app access from `ANYONE_ANONYMOUS`.
3. Remove plaintext password storage.
4. Add output escaping or safe DOM rendering.
5. Validate and normalize all write payloads server-side.
6. Add `LockService` and duplicate-submit protection to writes.
7. Fix report dealer option loading so it is independent of projection view.
8. Align frontend default date/month with server timezone.
9. Correct KPI definitions such as `last30FailAmt`.
10. Replace silent fallback returns with structured errors and logs.

## Near-Term

11. Introduce sheet schema constants.
12. Introduce role/type constants.
13. Add shared date utilities.
14. Add shared aggregation helpers.
15. Split frontend JS from HTML/CSS.
16. Split report renderers into reusable functions.
17. Add pagination or windowing for large report result sets.
18. Add cache for hierarchy and recent aggregates.
19. Add server-side drilldown scope validators.
20. Replace dealer-name keys with stable dealer IDs.

## Medium-Term

21. Move auth data out of Sheets or at minimum harden its model.
22. Add audit trail fields for submissions.
23. Add schema validation for all sheet reads.
24. Add monitoring for failed logins and write errors.
25. Add tests for aggregation correctness.
