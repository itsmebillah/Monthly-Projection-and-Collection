# File Modification Map

## Existing Files

| File | Status | Why |
|---|---|---|
| `.clasp.json` | `Needs Optimization` | Deployment/project metadata should remain, but environment handling and documentation may need improvement as the system matures. |
| `appsscript.json` | `Needs Refactoring` | Deployment access, web app policy, and manifest settings need modernization for secure production use. |
| `Code.js` | `Needs Refactoring` | It contains core business logic, security-sensitive flows, duplicated reporting logic, data access, and write logic in one monolithic file. |
| `Index.html` | `Needs Refactoring` | It combines markup, CSS, JS, dynamic rendering, and role behavior in a single file and needs mobile-first and maintainability improvements. |
| `Project_Audit/00_Project_Summary.md` | `Read Only` | Historical audit output; should remain as baseline documentation. |
| `Project_Audit/01_System_Architecture.md` | `Read Only` | Source-of-truth audit artifact for current-state architecture. |
| `Project_Audit/02_Folder_Structure.md` | `Read Only` | Baseline record of current structure. |
| `Project_Audit/03_UI_Architecture.md` | `Read Only` | Baseline UI audit reference. |
| `Project_Audit/04_Backend_Architecture.md` | `Read Only` | Baseline backend audit reference. |
| `Project_Audit/05_Database_Architecture.md` | `Read Only` | Baseline inferred data architecture reference. |
| `Project_Audit/06_All_Functions.md` | `Read Only` | Current callable surface reference. |
| `Project_Audit/07_All_APIs.md` | `Read Only` | Baseline RPC/API inventory. |
| `Project_Audit/08_User_Flow.md` | `Read Only` | Current-state user flow baseline. |
| `Project_Audit/09_Data_Flow.md` | `Read Only` | Current-state data flow baseline. |
| `Project_Audit/10_Module_Details.md` | `Read Only` | Baseline logical module map. |
| `Project_Audit/11_Dependencies.md` | `Read Only` | Baseline dependency map. |
| `Project_Audit/12_Security_Report.md` | `Read Only` | Must remain as pre-remediation security baseline. |
| `Project_Audit/13_Performance_Report.md` | `Read Only` | Must remain as pre-optimization benchmark. |
| `Project_Audit/14_Code_Quality_Report.md` | `Read Only` | Baseline maintainability reference. |
| `Project_Audit/15_Bugs_and_Risks.md` | `Read Only` | Pre-change risk register baseline. |
| `Project_Audit/16_Dead_Code_Report.md` | `Read Only` | Baseline cleanup reference. |
| `Project_Audit/17_Duplicate_Code_Report.md` | `Read Only` | Baseline duplication reference. |
| `Project_Audit/18_Improvement_Plan.md` | `Read Only` | Baseline improvement backlog. |
| `Project_Audit/19_Modernization_Roadmap.md` | `Read Only` | Prior audit-level roadmap baseline. |
| `Project_Audit/20_Final_Score.md` | `Read Only` | Snapshot score baseline. |
| `Master_Specification_Reviewed.md` | `Needs Optimization` | This should evolve as living product and architecture guidance while keeping audit outputs unchanged. |

## Historical Files Not In Current Working Tree

| File | Status | Why |
|---|---|---|
| `PrintView.html` | `Future Module` | Print/export remains product-relevant per branding instructions and should return as a controlled module if needed. |
| `manifest.json` | `Future Module` | PWA/app shell capability may return later if offline/draft support becomes active. |
| `service-worker.js` | `Future Module` | Relevant only when offline draft, caching, or installability are formally introduced. |
| `.vscode/launch.json` | `Read Only` | Development convenience only, not a product concern. |

## Future Module Categories

- Auth/session module
- Settings/config module
- Dealer management module
- Reporting engine module
- Admin console module
- Activity log/audit log module
- Notification module
- Attendance/GPS module
- Inventory/analytics module
