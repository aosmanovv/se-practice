# Builds the low-code checker as a spreadsheet: Bookings, Check (the form), Tests (T1-T7 rows).
# Usage: build_sheet.py out.xlsx [start duration blocked now]  -> Check sheet inputs
import sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.worksheet.datavalidation import DataValidation

def formulas(start, dur, blocked, now, smin, nmin, valid, ovl, code):
    """The availability workflow, README 3.3, as spreadsheet formulas. Arguments are cell refs."""
    return {
      "startMin": f'=IFERROR(IF(AND(LEN({start})=5,MID({start},3,1)=":"),ROUND(TIMEVALUE({start})*1440,0),"x"),"x")',
      "nowMin":   f'=IFERROR(IF(AND(LEN({now})=5,MID({now},3,1)=":"),ROUND(TIMEVALUE({now})*1440,0),"x"),"x")',
      # rule 1 input part: start, now and duration must be numbers, the duration a whole number > 0, end <= 24:00
      "valid":    f'=IF(OR(NOT(ISNUMBER({smin})),NOT(ISNUMBER({nmin})),NOT(ISNUMBER({dur}))),FALSE,AND({dur}=INT({dur}),{dur}>0,{smin}+{dur}<=1440))',
      # rule 5: start < b.end AND end > b.start, counted over the Bookings sheet (read only)
      "overlap":  f'=IF({valid},SUMPRODUCT(({smin}<Bookings!$E$2:$E$3)*(({smin}+{dur})>Bookings!$D$2:$D$3)),0)',
      "reasonCode": (f'=IF(NOT({valid}),"invalid_time",IF({smin}<={nmin},"past_time",IF({dur}>120,"too_long",'
                     f'IF(LOWER(TRIM({blocked}))="yes","room_blocked",IF({ovl}>0,"overlap","available")))))'),
      "isAvailable": f'={code}="available"',
      "message": (f'=IF({code}="invalid_time","Enter a valid start time and a whole duration from 1 to 120 minutes that ends by 24:00.",'
                  f'IF({code}="past_time","Choose a start time later than now ("&{now}&").",'
                  f'IF({code}="too_long","A booking can last at most 120 minutes.",'
                  f'IF({code}="room_blocked","Room A-101 is blocked.",'
                  f'IF({code}="overlap","Overlaps the booking "&INDEX(Bookings!$B$2:$B$3,MATCH(1,INDEX(({smin}<Bookings!$E$2:$E$3)*(({smin}+{dur})>Bookings!$D$2:$D$3),0),0))&"-"&INDEX(Bookings!$C$2:$C$3,MATCH(1,INDEX(({smin}<Bookings!$E$2:$E$3)*(({smin}+{dur})>Bookings!$D$2:$D$3),0),0))&".",'
                  f'"Room A-101 is available "&{start}&"-"&TEXT(({smin}+{dur})/1440,"HH:MM")&".")))))'),
    }

def build(out, start="11:30", dur=60, blocked="no", now="09:00"):
    wb = Workbook(); bold = Font(bold=True); hdr = PatternFill("solid", fgColor="DDEBF7"); inp = PatternFill("solid", fgColor="FFF2CC")
    bk = wb.active; bk.title = "Bookings"
    bk.append(["id", "start", "end", "startMin", "endMin"])
    for i, (bid, s, e) in enumerate([("B1", "10:00", "11:00"), ("B2", "14:00", "15:00")], start=2):
        bk.append([bid, s, e, f"=ROUND(TIMEVALUE(B{i})*1440,0)", f"=ROUND(TIMEVALUE(C{i})*1440,0)"])
    for c in bk[1]: c.font = bold; c.fill = hdr

    ck = wb.create_sheet("Check")
    ck.column_dimensions["A"].width = 22; ck.column_dimensions["B"].width = 70
    ck["A1"] = "Smart Campus · Room A-101 (fictional) — availability check"; ck["A1"].font = Font(bold=True, size=13)
    rows = [("start (HH:MM)", start), ("durationMinutes", dur), ("roomBlocked (yes/no)", blocked), ("now (HH:MM)", now)]
    for r, (k, v) in enumerate(rows, start=3):
        ck[f"A{r}"] = k; ck[f"B{r}"] = v; ck[f"B{r}"].fill = inp
        if isinstance(v, str): ck[f"B{r}"].number_format = "@"
    ck["A2"] = "Inputs (yellow)"; ck["A2"].font = bold; ck["A8"] = "Outputs"; ck["A8"].font = bold
    dv = DataValidation(type="list", formula1='"yes,no"', allow_blank=False, showErrorMessage=True,
                        errorTitle="roomBlocked", error="Choose yes or no."); ck.add_data_validation(dv); dv.add("B5")
    f = formulas("B3", "B4", "B5", "B6", "B14", "B15", "B16", "B17", "B10")
    for r, (k, key) in enumerate([("isAvailable", "isAvailable"), ("reasonCode", "reasonCode"), ("message", "message")], start=9):
        ck[f"A{r}"] = k; ck[f"B{r}"] = f[key]; ck[f"B{r}"].font = bold
    ck.page_setup.orientation = "landscape"; ck.sheet_properties.pageSetUpPr.fitToPage = True; ck.page_setup.fitToWidth = 1; ck.page_setup.fitToHeight = 1
    ck["A13"] = "Helper cells (not inputs)"; ck["A13"].font = Font(italic=True)
    for r, key in enumerate(["startMin", "nowMin", "valid", "overlap"], start=14):
        ck[f"A{r}"] = key; ck[f"B{r}"] = f[key]

    ts = wb.create_sheet("Tests")
    head = ["ID", "start", "durationMinutes", "roomBlocked", "now", "startMin", "nowMin", "valid", "overlap", "isAvailable", "reasonCode", "message", "expected"]
    ts.append(head)
    for c in ts[1]: c.font = bold; c.fill = hdr
    cases = [("T1", "11:30", 60, "no", "available"), ("T2", "10:30", 60, "no", "overlap"), ("T3", "11:30", 60, "yes", "room_blocked"),
             ("T4", "11:30", 0, "no", "invalid_time"), ("T5", "11:30", 121, "no", "too_long"), ("T6", "08:00", 30, "no", "past_time"),
             ("T7", "13:00", 60, "no", "available"),
             ("X1", "11:30", "abc", "no", "invalid_time"), ("X2", "11:30", -5, "no", "invalid_time"),
             ("X3", "11:30", "<img src=x onerror=alert(1)>", "no", "invalid_time")]
    for i, (cid, s, d, b, exp) in enumerate(cases, start=2):
        g = formulas(f"B{i}", f"C{i}", f"D{i}", f"E{i}", f"F{i}", f"G{i}", f"H{i}", f"I{i}", f"K{i}")
        ts.append([cid, s, d, b, "09:00", g["startMin"], g["nowMin"], g["valid"], g["overlap"], g["isAvailable"], g["reasonCode"], g["message"], exp])
        ts[f"B{i}"].number_format = "@"; ts[f"E{i}"].number_format = "@"
    for col, w in zip("ABCDEFGHIJKLM", [5, 7, 14, 11, 7, 8, 8, 7, 8, 11, 13, 60, 13]): ts.column_dimensions[col].width = w
    ts.page_setup.orientation = "landscape"; ts.page_setup.fitToWidth = 1; ts.sheet_properties.pageSetUpPr.fitToPage = True; ts.page_setup.fitToHeight = 0
    wb.active = 1
    wb.save(out)

if __name__ == "__main__":
    a = sys.argv[2:]
    if a:
        d = a[1]; d = int(d) if d.lstrip("-").isdigit() else d
        build(sys.argv[1], a[0], d, a[2], a[3])
    else:
        build(sys.argv[1])
