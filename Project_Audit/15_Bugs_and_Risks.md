# Bugs And Risks

## Critical

1. Client can likely impersonate any role by editing `currentUser` before RPC calls.
Why:
Backend trusts client-supplied `user`.
Impact:
Full unauthorized read/write access.
Likelihood:
Very high.
Fix strategy:
Server-owned identity and per-request auth validation.

2. Collection/projection submissions can be forged with arbitrary `meta` and `bank`.
Why:
`submitTransaction()` trusts `meta` and `formObject`.
Impact:
Bad data, fake hierarchy attribution, formula injection risk.
Likelihood:
High.
Fix strategy:
Look up hierarchy server-side from authenticated user.

## High

3. `last30FailAmt` appears to accumulate collection amount, not failure amount.
Why:
In `getDashboardData()`, fail branch adds `entry.coll`.
Impact:
Misleading KPI.
Likelihood:
High.
Fix strategy:
Clarify metric definition and compute intended number.

4. Report dealer dropdown may be empty unless projection data was loaded first.
Why:
`availableDealers` is set only in `loadEntry('Projection')`.
Impact:
Incomplete report filtering UX for many roles.
Likelihood:
High.
Fix strategy:
Load dealer options independently from report module.

5. Browser date defaults can differ from backend timezone.
Why:
Frontend uses `new Date().toISOString()` while backend uses `Asia/Dhaka`.
Impact:
Off-by-one-day report/filter behavior around timezone boundaries.
Likelihood:
Medium to high.
Fix strategy:
Use server-provided current date.

6. RSM comparison row expansion is misleading or ineffective.
Why:
Rows call `expandView(item.rsmId || item.asmId)`, but backend expansion filter only affects ASM/Admin.
Impact:
User confusion and unnecessary RPCs.
Likelihood:
High.
Fix strategy:
Use role-specific drilldown IDs and disable meaningless expansion.

7. XSS through dealer/bank/name fields.
Why:
Multiple renderers use `innerHTML` with unsanitized data.
Impact:
Credential theft, session tampering, malicious UI actions.
Likelihood:
Medium to high if sheet data is not strictly controlled.
Fix strategy:
Escape output or build DOM nodes safely.

8. Duplicate submissions can happen under rapid repeated clicks.
Why:
No submit lockout and no server idempotency.
Impact:
Double rows.
Likelihood:
Medium.
Fix strategy:
Disable buttons, add request token and lock.

## Medium

9. Synthetic labels like `TSM-<id>` and `RSM-<id>` reduce usability and can mask identity mismatches.

10. Silent fallback returns may show “no data” when there is actually a runtime error.

11. Dealer name as key can merge multiple dealers with same label.

12. Lack of unique constraints can duplicate hierarchy assignments and inflate counts.

13. Logging noise and mojibaked emoji strings may make debugging harder.

14. No validation that `month` format is correct before monthly scans.

15. No validation that requested `tsmId`/`rsmId` drilldowns belong to caller scope beyond indirect data matching.
