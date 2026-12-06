# Low-code build: LibreOffice Calc 24.2 (free, open source)

- `smart-campus-lowcode.ods`: the workbook (sheets *Bookings*, *Check*, *Tests*). Open it in LibreOffice Calc
  (or import it into Google Sheets / Excel); change the yellow cells on *Check*.
- `formulas.md`: every formula of the *Check* sheet, the availability workflow in the order of README 3.3.
- `bookings.csv`: the fixed data B1 and B2.
- `build/build_sheet.py`: the script the assistant (Claude Opus 5.5) used to write the workbook's cells and
  formulas instead of clicking them in; LibreOffice Calc itself calculates every result. See lab-report 5.4.
