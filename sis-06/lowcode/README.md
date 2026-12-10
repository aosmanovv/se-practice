# TaskPilot — low-code implementation

Same feature contract as `code/` ("add a task with a title and a due date"), built as a
**spreadsheet with formulas** — a free, no-account-required low-code approach (a form in
front of a sheet, with the rule logic expressed as cell formulas, no code written by hand).

## Platform

- **Tool:** LibreOffice Calc / Microsoft Excel-compatible `.xlsx` (opens for free in Google
  Sheets, LibreOffice Calc, or Excel's free web viewer — no paid plan of any kind).
- **Plan:** free (no account required to open the file; Google Sheets import is free too).

## Files

| File | What it is |
| --- | --- |
| `TaskPilot-lowcode.xlsx` | the workbook: `Input (form)` sheet + `Tasks` sheet with the rule formulas, values already calculated |
| `TaskPilot-tasks-export.csv` | the `Tasks` sheet exported as CSV (the platform's export) |

## How the contract is configured

- **Inputs:** two columns, `Title` and `Due date` (typed as text `YYYY-MM-DD`), one row per task.
- **Rules (formulas, column by column):**
  - `Title valid?` — `=AND(LEN(TRIM(title))>0, LEN(title)<=100)`
  - `Date valid?` — parses `YYYY-MM-DD` manually with `MID`/`VALUE`/`DATE()`, checks month is
    01–12 and day is 01–31 (explicitly — `DATE()` alone silently rolls an out-of-range month
    like 13 into the next year instead of flagging it, which was a real restriction found
    while building this), then compares against today's date (`Input (form)!B3`).
  - `Error` — the first applicable rejection message.
  - `Duplicate of row` — `COUNTIFS`/`MATCH` against the same title+date appearing earlier.
  - `Status` — `added`, `added (duplicate of row N)`, or `rejected: <reason>`.
- **Outputs:** the `Status` column is the user-facing result, same wording as `code/output.py`.
- **Sample data:** the same nine rows used in the code-based demo (`code/main.py demo`), so
  both sides can be compared cell-for-cell.

## Restrictions found while building this

See `report.md` §4.3 for the full table. The main one: `DATEVALUE()` (the natural Excel/
Sheets function for parsing a date string) is locale-dependent and misparsed
`"2026-12-20"` on this build of LibreOffice; the formulas were rewritten to parse the
digits manually with `MID`/`VALUE`/`DATE()` instead, which does not depend on locale.

## Nothing here is simulated

Every `Status` value in the workbook and in the CSV export is a live formula result,
recalculated from the raw `Title`/`Due date` columns — not typed in by hand. See
`report.md` §4.4.
