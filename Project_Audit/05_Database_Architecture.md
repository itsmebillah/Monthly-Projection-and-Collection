# Database Architecture

## Database Model

The application uses one Google Spreadsheet as the database. Sheet IDs and schemas are not abstracted; code relies on hardcoded sheet names and column indexes.

## Active Sheets

### `Auth`

Purpose:

- User authentication source

Inferred columns from `loginUser()`:

| Column | Meaning | Confidence |
|---|---|---|
| A | `userId` | High |
| B | `role` | High |
| C | `password` | High |
| D | `name` | High |

Read frequency:

- On every login attempt

Write frequency:

- No active writes in current code

Primary key:

- `userId`

Foreign keys:

- None

Indexes that should exist:

- Not applicable in Sheets, but `userId` should be unique and prevalidated

Potential problems:

- Plaintext passwords
- No uniqueness enforcement in code
- No account status, lockout, or audit metadata

### `Hierarchy`

Purpose:

- Role hierarchy and dealer assignment
- Monthly secondary sales targets per dealer

Inferred columns:

| Column | Meaning | Confidence |
|---|---|---|
| A | `asmId` | High |
| B | `rsmId` | High |
| C | `tsmId` | High |
| D | `dealerName` | High |
| E | `secondarySales` | High |

Read frequency:

- Very high; used by scoping, entry forms, secondary metrics, and monthly reports

Write frequency:

- No active writes in current code

Primary key:

- No explicit key; likely composite of `asmId + rsmId + tsmId + dealerName`

Foreign keys:

- `tsmId` -> `Auth.userId`
- `rsmId` -> `Auth.userId`
- `asmId` -> `Auth.userId`

Indexes that should exist conceptually:

- By `tsmId`
- By `rsmId`
- By `asmId`
- By `dealerName`

Potential problems:

- No explicit TSM/RSM/ASM names
- Duplicate assignments could inflate counts
- Dealer names used as identifiers instead of stable dealer IDs

### `Data`

Purpose:

- Transaction ledger for projections and collections

Inferred columns:

| Column | Meaning | Confidence |
|---|---|---|
| A | `transactionId` | High |
| B | `businessDate` | High |
| C | `type` (`Projection` or `Collection`) | High |
| D | `tsmId` | High |
| E | `rsmId` | High |
| F | `asmId` | High |
| G | `dealerName` | High |
| H | `amount` | High |
| I | `createdAt` timestamp | High |
| J | `bank` | High |

Read frequency:

- Extremely high; almost every report and dashboard call scans the full sheet

Write frequency:

- Every successful projection/collection submission

Primary key:

- `transactionId`

Foreign keys:

- `tsmId` -> `Auth.userId`
- `rsmId` -> `Auth.userId`
- `asmId` -> `Auth.userId`
- `dealerName` -> `Hierarchy.dealerName` within role scope

Indexes that should exist conceptually:

- By `businessDate`
- By `type`
- By `tsmId`
- By `(businessDate, tsmId, dealerName, type)`

Potential problems:

- Dealer name used as join key
- Date stored as a formatted string rather than canonical typed field contract
- No deduplication or idempotency controls
- No submitted-by/source metadata beyond IDs

## Relations

- `Auth.userId` drives role identity
- `Hierarchy` maps managers to TSMs and dealers
- `Data` stores transactions denormalized with TSM/RSM/ASM IDs

## Database Flow Summary

- Login reads `Auth`
- Most role scoping reads `Hierarchy`
- All operational metrics read `Data`
- Transaction submission writes `Data`

## Database Risks

- Spreadsheet is acting as OLTP database and reporting store simultaneously
- Repeated full scans do not scale
- No schema validation layer
- No migration/versioning strategy
- No locking for concurrent submissions
