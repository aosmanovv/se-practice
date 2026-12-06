# Week 12 — Lab report

**Name:** Osmanov Amal
**Group:** 16-19
**Date:** 2026-12-06

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup

| | |
| --- | --- |
| Starting point (`week-11`, `week-10`, `week-08` or `new`) | week-11 |
| Baseline commit — Part 1, step 5 | `0997ed7` |
| Code-based stack (language, framework, test runner) | TypeScript, React 19 + Vite 8, Vitest v5.1.1 |
| Low-code builder | LibreOffice Calc 24.2 (a spreadsheet with formulas, data validation and a form-like input sheet) |
| Assistant (tool) | Claude (agentic session in the Claude app, with a shell and file tools) |
| Its exact model (with its version, or `not displayed`) | Claude Opus 5.5 |
| Where the code build ran (Bolt.new / my computer / Codespace) | Claude's cloud workspace (Linux, Node v22.23.5); the same commands work on my computer |

---

## 2. Task 1 — the baseline

### 2.1 The frozen version

| | |
| --- | --- |
| Current version (commit hash) | `eb50c62` (week-11, last commit; `app/` brought over unchanged into baseline `0997ed7`) |
| The availability function (file and name) | `app/src/booking.ts`: `availabilityReason(request)` and `canBook(request)` |
| The booking data the page holds now | `app/src/bookings.ts`: 10:00-11:00, 13:00-14:00, 16:00-18:00 (no B2 14:00-15:00 yet) |
| The behaviour I expect, in one sentence | The page takes a start and an **end** (not a duration), uses the real clock as "now", shows only Available / Unavailable (no reason code on screen), and the 74 existing Vitest tests pass. |

### 2.2 The existing checks

The command you ran and its **real** output, before any change. A project with no checks yet: write
`none:` and why, in the block.

```text
$ cd week-12/app && npx vitest run

 RUN  v5.1.1 /home/claude/aosmanovv/se-practice/week-12/app


 Test Files  4 passed (4)
      Tests  74 passed (74)
   Start at  15:34:03
   Duration  856ms (tests 78%, import 13%, transform 5%, worker 5%)

    Isolate  4 workers spawned · ~111ms startup each (spawn + environment, per file)
             at least ~334ms faster with isolate: false — reuses workers across files instead of one per file
```

### 2.3 The baseline screenshot

<!-- What evidence/baseline.png shows. Write below this line -->

The unchanged week-11 page at 1280 px: Start 11:30, End 12:30, not blocked, after *Check availability*.
It says **Unavailable** because "now" is the real clock (the screenshot was taken at about 15:35), so
11:30 is in the past; no reason code is shown. The bookings list shows 10:00-11:00, 13:00-14:00,
16:00-18:00. This is why Part 3 adds a "now" input and B2.

---

## 3. Task 2 — the common contract, before any build

### 3.1 The user story

<!-- One story both builds share: As a ..., I want ..., so that ... -->

As a student, I want to enter a future start time and a duration for Room A-101 and get Available or
Unavailable with a clear reason, so that I know whether I can book the room before I go there.

### 3.2 SC1–SC6, for both builds

How each build will **show** the criterion: the field, the message, the rule.

| ID | Criterion (the deck's) | Code-based build | Low-code build |
| --- | --- | --- | --- |
| SC1 | Start time must be in the future. | `start` ≤ `now` input → `past_time`, "Choose a start time later than now (09:00)." | Formula on the *Check* sheet: `start<=now` → `past_time` and the same message in the *message* cell |
| SC2 | Duration must be greater than zero and at most 120 minutes. | not whole / ≤ 0 / end past 24:00 → `invalid_time`; > 120 → `too_long`, each with its own message | Same two branches in the reasonCode formula (`INT`, `<=0`, `>1440` → `invalid_time`; `>120` → `too_long`) |
| SC3 | Overlapping bookings are unavailable. | `start < b.end && end > b.start` over B1 and B2 → `overlap`, message names the booking | `SUMPRODUCT` over the *Bookings* sheet with the same two comparisons → `overlap` |
| SC4 | Blocked room is unavailable. | "Room is blocked" checkbox → `room_blocked` | `roomBlocked` cell (validation list yes / no) = "yes" → `room_blocked` |
| SC5 | Display a clear decision without changing existing bookings. | `isAvailable`, `reasonCode` and message shown in an output box; bookings list rendered read-only from a frozen array | `isAvailable`, `reasonCode`, `message` cells; the *Bookings* sheet is only read by formulas, never written |
| SC6 | Invalid input receives understandable feedback. | a message per reason code, rendered as plain text | a message per reason code from a `CHOOSE`/`IF` formula; invalid text gives `invalid_time` |

### 3.3 Inputs and outputs

| Field | Type and allowed values | Code-based control or value | Low-code control or value |
| --- | --- | --- | --- |
| `start` | time `HH:MM`, same day | `<input type="time">` "Start" | *Check*!B3, text `HH:MM` |
| `durationMinutes` | whole number of minutes | `<input type="number" step="1">` "Duration (minutes)" | *Check*!B4, a number |
| `roomBlocked` | yes / no | checkbox "Room is blocked" | *Check*!B5, validation list `yes` / `no` |
| `now` | time `HH:MM` (09:00 in the tests) | `<input type="time">` "Current time", default 09:00 | *Check*!B6, text `HH:MM`, default 09:00 |
| `bookings` | fixed list B1 10:00-11:00, B2 14:00-15:00 | frozen array in `src/bookings.ts`, listed on the page | *Bookings* sheet, rows B1 and B2 |
| `isAvailable` | true / false | output line "isAvailable: true/false" | *Check*!B9, `TRUE` / `FALSE` |
| `reasonCode` | one of the six codes | output line "reasonCode: …" | *Check*!B10 |
| `message` | a clear sentence | output paragraph (plain text) | *Check*!B11 |

---

## 4. Task 3 — the code-based build

### 4.1 Three parts

| Part | File in `app/` (and function) | What it does |
| --- | --- | --- |
| Validation | `src/validation.ts` (`validateForm`, `parseClock`, `parseDuration`) | Turns the raw text into numbers: `HH:MM` for start and now, a whole number for the duration; anything else → `invalid_time`. Never decides availability. |
| Availability calculation | `src/booking.ts` (`checkAvailability`, `availabilityReason`) | The six rules of README 3.3 in order, on start + duration; returns `isAvailable` and `reasonCode`; reads the frozen bookings from `src/bookings.ts`, never writes them. |
| UI display | `src/App.tsx` (`App`) with `src/message.ts` (`messageFor`) | The form (start, duration, now, blocked), the output box with `isAvailable`, `reasonCode` and the message as plain text, the read-only list of B1 and B2. |

### 4.2 How to run it

```text
cd week-12/app
npm ci              # install (node_modules is git-ignored)
npm run dev         # http://localhost:5173
npx vitest run      # 100 tests, T1-T8 in src/contract.test.ts
npx tsc -b && npm run build
npm audit
```

### 4.3 The implementation prompt and the answer

What you sent, exactly (the deck's prompt with `[environment]` replaced, and the contract if you sent
it):

```text
Act as a software engineering assistant. Implement the Smart Campus availability contract in my Week 11 project in week-12/app (React + TypeScript, Vite, Vitest), worked on in a Claude agent session with a shell. Keep all six acceptance criteria unchanged. Use fictional data only. Separate deterministic booking rules from presentation. Explain limitations and provide tests. Do not invent successful test results.

(Attached as the contract: README.md section 3, "The common contract", 3.1-3.5, unchanged.)
```

The assistant's answer, pasted unedited (its description of each changed file is enough if the code
is long):

```text
Plan: keep the one place where rules live (src/booking.ts) and add the contract's start + duration
entry point; put text parsing and wording in their own modules so the rules stay deterministic.

Files:
- src/validation.ts (new): validateForm(start, duration, now). "HH:MM" via a strict regex, the duration
  via /^-?\d+$/. "abc", "1.5", "" and an HTML string become invalid_time; "0" and "-5" are passed on as
  numbers so rule 1 rejects them.
- src/booking.ts: new checkAvailability({start, durationMinutes, now, roomBlocked, bookings}) ->
  {isAvailable, reasonCode}. Rule 1 (not whole, <= 0) is checked first, then availabilityReason with
  end = start + duration. One rule change to match README 3.3 rule 2: past_time is now start <= now
  (it was start < now in week 10/11). Nothing else in the rules changed; overlap stays
  start < b.end && end > b.start, so touching B2 at 14:00 is available.
- src/bookings.ts: the contract's data only, Room A-101, B1 10:00-11:00 and B2 14:00-15:00, frozen with
  Object.freeze so no check can change them (SC5, T8). The old 13:00-14:00 and 16:00-18:00 are removed.
- src/message.ts (new): messageFor(reasonCode, ...) - one clear sentence per code (SC6), no markup.
- src/App.tsx, src/App.css: start + duration + "now" (default 09:00) + blocked; the output box shows
  isAvailable, reasonCode and the message as React text (no innerHTML); bookings listed as B1/B2.
  Explain availability kept, fed with the computed end.
- src/contract.test.ts (new): T1-T8, rule-order and edge cases, hostile inputs (abc, -5, 1.5, <img ...>).

Limitations: "now" is an input, not the clock, so a real deployment must fill it from the server
time; the duration field is a text input with inputMode=numeric (so that "abc" reaches validation and
can be tested), the browser does not stop non-digits; only one room and one day.

Test results: I have not claimed any yet. After the change I ran `npx vitest run` (100 passed, output
in section 6 of the report), `npx tsc -b` (exit 0), `npx oxlint` (exit 0) and the page in Chrome at
1280 px and 390 px.
```

### 4.4 Every changed file, decided

**Decision:** `accept`, `modify` or `reject`.

| File | What the assistant changed | Decision | Why |
| --- | --- | --- | --- |
| `app/src/validation.ts` | new: parses start, now and duration text | accept | Only parsing, every malformed value → `invalid_time`; tested with abc, -5, 1.5, `<img …>` |
| `app/src/booking.ts` | new `checkAvailability` (start + duration); `past_time` is now `start <= now` | accept | The `<=` is README 3.3 rule 2 exactly (start equal to now is not "after now"); no rule outside 3.3 changed; the 74 old tests still pass |
| `app/src/bookings.ts` | B1 10:00-11:00 and B2 14:00-15:00, frozen; old 13:00 and 16:00 bookings removed | accept | Matches README 3.1; `Object.freeze` backs SC5 / T8 |
| `app/src/message.ts` | new: one message per reason code | accept | Presentation only; plain sentences, no markup; overlap names the booking |
| `app/src/App.tsx` | duration and "now" inputs, output box with the three fields, B1/B2 list | accept | Calls validation then rules, renders text with React escaping, keeps Explain availability |
| `app/src/App.css` | output box styles, inputs capped at 100 % width | accept | Needed for the 390 px screen; no horizontal scroll (scrollWidth = 390) |
| `app/src/contract.test.ts` | new: T1-T8, rule order, hostile inputs, messages | accept | The cases of README 3.5 word for word; they ran and passed (output in section 6) |
| `app/README.md` | two lines about the Week 12 contract | accept | Documentation only |

### 4.5 Desktop and narrow screens

<!-- What evidence/code-desktop.png and evidence/code-narrow.png show, and anything you changed so the
     page works at phone width. Write below this line -->

`code-desktop.png` (1280 px): T1, 11:30 + 60 min, now 09:00: **Available**, "Room A-101 is available
11:30-12:30.", isAvailable true, reasonCode available, and the list B1 10:00-11:00, B2 14:00-15:00.
`code-narrow.png` (390 px, a phone width, Chrome device emulation): T7, 13:00 + 60 min: Available,
reasonCode available. The page already had `max-width: 480px`; I added `max-width: 100%` and
`box-sizing` on inputs and `overflow-wrap` on the message. `document.documentElement.scrollWidth` was
390, so no horizontal scrolling.

---

## 5. Task 4 — the low-code build

### 5.1 The builder

| | |
| --- | --- |
| Builder | LibreOffice Calc 24.2.7.2 (spreadsheet: formulas, a data-validation list, one input sheet) |
| Plan (must be a free one: say so) | free: open-source software (MPL 2.0), no account, no subscription |
| Built-in AI used (`no`, or `yes` and for what) | no (Calc has none); the external assistant Claude Opus 5.5 wrote the cells and formulas through `lowcode/build/build_sheet.py`, see 5.4 |
| Export (what is in `lowcode/`) | `smart-campus-lowcode.ods` (the app), `formulas.md` (every formula), `bookings.csv` (B1, B2), `build/build_sheet.py`, `README.md` |

### 5.2 The configuration

| | |
| --- | --- |
| Start-time control | *Check*!B3, text cell `HH:MM` (yellow) |
| Duration control | *Check*!B4, number cell (yellow) |
| Room-status control | *Check*!B5, data-validation list `yes` / `no` (yellow) |
| Current-time control | *Check*!B6, text cell `HH:MM`, 09:00 (yellow) |
| Bookings data (where B1 and B2 live) | sheet *Bookings*, rows 2-3: `B1 10:00 11:00`, `B2 14:00 15:00`, plus minute columns D/E; only read by formulas. Requests are not stored anywhere (no rows appended) |
| Availability workflow (the rules, in order) | helper cells *Check*!B14 startMin, B15 nowMin, B16 valid, B17 overlap; *Check*!B10 `reasonCode` is one nested `IF` in the order invalid_time → past_time → too_long → room_blocked → overlap → available; B9 `isAvailable` and B11 `message` read B10. Sheet *Tests* repeats the same formulas once per row for T1-T7 and three hostile inputs |
| Expressions or scripts (paste each one) | B14 `=IFERROR(IF(AND(LEN(B3)=5,MID(B3,3,1)=":"),ROUND(TIMEVALUE(B3)*1440,0),"x"),"x")` · B15 the same on B6 · B16 `=IF(OR(NOT(ISNUMBER(B14)),NOT(ISNUMBER(B15)),NOT(ISNUMBER(B4))),FALSE,AND(B4=INT(B4),B4>0,B14+B4<=1440))` · B17 `=IF(B16,SUMPRODUCT((B14<Bookings!$E$2:$E$3)*((B14+B4)>Bookings!$D$2:$D$3)),0)` · B10 `=IF(NOT(B16),"invalid_time",IF(B14<=B15,"past_time",IF(B4>120,"too_long",IF(LOWER(TRIM(B5))="yes","room_blocked",IF(B17>0,"overlap","available")))))` · B9 `=B10="available"` · B11: one `IF` per code (full text in `lowcode/formulas.md`) |

### 5.3 What the builder cannot implement

One row per requirement it could not meet, and what you did instead. If it met them all, one row:
`none`, and how you know.

| Requirement | What I did instead |
| --- | --- |
| A button "Check availability" and a single result screen | A spreadsheet recalculates on every edit; the yellow cells are the form and B9-B11 the result. No button. |
| roomBlocked restricted to yes / no | The validation list only stops values typed in the cell; a pasted or script-written value passes. Probe: `maybe` gave `available` (treated as not blocked). Recorded as an open defect in 7.2. |
| `isAvailable` as true / false in every export | Calc shows TRUE / FALSE; the .xlsx export stores 1 / 0. Documented, not changed. |
| Overlap rule over a list of any length | `SUMPRODUCT` over the fixed range E2:E3 / D2:D3; a third booking needs the range widened by hand. |

### 5.4 Incomplete, mocked or simulated

<!-- Name every part of the low-code build that is not real. "None" only if true. Write below this line -->

Nothing in the results is mocked: every output in section 6 was calculated by LibreOffice Calc from the
formulas above. Two things are not the usual "clicked together" low-code work, and I label them:
(1) the workbook's cells, formulas and formatting were written by the assistant's Python script
(`lowcode/build/build_sheet.py`, openpyxl) and then opened and recalculated by Calc headless, not typed
in the Calc window; (2) each case T1-T7 was run in its own copy of the workbook with the inputs set by
the same script, recalculated by Calc, and read back. The screenshots are Calc's own PDF rendering of
the sheets, cropped. T8 on this side is therefore shown per copy plus by construction (no formula
writes to *Bookings*), not by seven edits of one open workbook.

---

## 6. Task 5 — the identical tests

**Input** and **Expected** come from README §3.5, copied **before** either build. **Verdict:**
`PASS`, `FAIL`, `SIMULATED` or `NOT RUN`.

| ID | Input | Expected | Code-based observed | Code verdict | Low-code observed | Low-code verdict |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | 11:30, 60 min | Available · `available` | isAvailable=true · `available` · "Room A-101 is available 11:30-12:30." | PASS | TRUE · `available` · "Room A-101 is available 11:30-12:30." | PASS |
| T2 | 10:30, 60 min | Unavailable · `overlap` | false · `overlap` · "Overlaps the booking 10:00-11:00." | PASS | FALSE · `overlap` · "Overlaps the booking 10:00-11:00." | PASS |
| T3 | 11:30, 60 min, blocked = yes | Unavailable · `room_blocked` | false · `room_blocked` · "Room A-101 is blocked." | PASS | FALSE · `room_blocked` · "Room A-101 is blocked." | PASS |
| T4 | 11:30, 0 min | validation error · `invalid_time` | false · `invalid_time` · "Enter a valid start time and a whole duration from 1 to 120 minutes…" | PASS | FALSE · `invalid_time` · "Enter a valid start time and a whole duration…" | PASS |
| T5 | 11:30, 121 min | validation error · `too_long` | false · `too_long` · "A booking can last at most 120 minutes." | PASS | FALSE · `too_long` · "A booking can last at most 120 minutes." | PASS |
| T6 | 08:00, 30 min | validation error · `past_time` | false · `past_time` · "Choose a start time later than now (09:00)." | PASS | FALSE · `past_time` · "Choose a start time later than now (09:00)." | PASS |
| T7 | 13:00, 60 min (ends when B2 starts) | Available · `available` | true · `available` · "Room A-101 is available 13:00-14:00." | PASS | TRUE · `available` · "Room A-101 is available 13:00-14:00." | PASS |
| T8 | run T1–T7, then look at the bookings | still exactly B1 and B2 · `unchanged` | after T1-T7 in one page session the list is B1 10:00-11:00, B2 14:00-15:00 · `unchanged`; Vitest T8 also passed | PASS | *Bookings* still B1 10:00-11:00, B2 14:00-15:00 in all seven recalculated copies · `unchanged` (see 5.4: per copy, not one session) | PASS |

---

Raw runs, unedited. Code build: Chrome (Playwright) on my own `npm run dev`, one page session, T1-T7 in
order, then the bookings list (T8), then three hostile inputs for section 8:

```text
bookings before: B1 10:00-11:00 | B2 14:00-15:00
T1: start=11:30 duration='60' blocked=False -> isAvailable=true reasonCode=available message='Room A-101 is available 11:30-12:30.' img_in_result=0
T2: start=10:30 duration='60' blocked=False -> isAvailable=false reasonCode=overlap message='Overlaps the booking 10:00-11:00.' img_in_result=0
T3: start=11:30 duration='60' blocked=True -> isAvailable=false reasonCode=room_blocked message='Room A-101 is blocked.' img_in_result=0
T4: start=11:30 duration='0' blocked=False -> isAvailable=false reasonCode=invalid_time message='Enter a valid start time and a whole duration from 1 to 120 minutes that ends by 24:00.' img_in_result=0
T5: start=11:30 duration='121' blocked=False -> isAvailable=false reasonCode=too_long message='A booking can last at most 120 minutes.' img_in_result=0
T6: start=08:00 duration='30' blocked=False -> isAvailable=false reasonCode=past_time message='Choose a start time later than now (09:00).' img_in_result=0
T7: start=13:00 duration='60' blocked=False -> isAvailable=true reasonCode=available message='Room A-101 is available 13:00-14:00.' img_in_result=0
DAST-abc: start=11:30 duration='abc' blocked=False -> isAvailable=false reasonCode=invalid_time message='Enter a valid start time and a whole duration from 1 to 120 minutes that ends by 24:00.' img_in_result=0
DAST-neg: start=11:30 duration='-5' blocked=False -> isAvailable=false reasonCode=invalid_time message='Enter a valid start time and a whole duration from 1 to 120 minutes that ends by 24:00.' img_in_result=0
DAST-xss: start=11:30 duration='<img src=x onerror=alert(1)>' blocked=False -> isAvailable=false reasonCode=invalid_time message='Enter a valid start time and a whole duration from 1 to 120 minutes that ends by 24:00.' img_in_result=0
T8 bookings after T1-T7 (and DAST): B1 10:00-11:00 | B2 14:00-15:00
alert dialogs fired: []
narrow 390px T7: available scrollWidth= 390
```

Code build, Vitest after the change:

```text

 RUN  v5.1.1 /home/claude/aosmanovv/se-practice/week-12/app


 Test Files  5 passed (5)
      Tests  100 passed (100)
   Start at  15:37:01
   Duration  867ms (tests 73%, import 16%, transform 6%, worker 5%)

    Isolate  5 workers spawned · ~97ms startup each (spawn + environment, per file)
             at least ~388ms faster with isolate: false — reuses workers across files instead of one per file
```

Low-code build: each case's *Check* sheet after LibreOffice Calc recalculated it (5.4):

```text
T1: start=11:30 duration=60 blocked=no now=09:00 -> isAvailable=True reasonCode=available message='Room A-101 is available 11:30-12:30.' | Bookings: [('B1', '10:00', '11:00'), ('B2', '14:00', '15:00')]
T2: start=10:30 duration=60 blocked=no now=09:00 -> isAvailable=False reasonCode=overlap message='Overlaps the booking 10:00-11:00.' | Bookings: [('B1', '10:00', '11:00'), ('B2', '14:00', '15:00')]
T3: start=11:30 duration=60 blocked=yes now=09:00 -> isAvailable=False reasonCode=room_blocked message='Room A-101 is blocked.' | Bookings: [('B1', '10:00', '11:00'), ('B2', '14:00', '15:00')]
T4: start=11:30 duration=0 blocked=no now=09:00 -> isAvailable=False reasonCode=invalid_time message='Enter a valid start time and a whole duration from 1 to 120 minutes that ends by 24:00.' | Bookings: [('B1', '10:00', '11:00'), ('B2', '14:00', '15:00')]
T5: start=11:30 duration=121 blocked=no now=09:00 -> isAvailable=False reasonCode=too_long message='A booking can last at most 120 minutes.' | Bookings: [('B1', '10:00', '11:00'), ('B2', '14:00', '15:00')]
T6: start=08:00 duration=30 blocked=no now=09:00 -> isAvailable=False reasonCode=past_time message='Choose a start time later than now (09:00).' | Bookings: [('B1', '10:00', '11:00'), ('B2', '14:00', '15:00')]
T7: start=13:00 duration=60 blocked=no now=09:00 -> isAvailable=True reasonCode=available message='Room A-101 is available 13:00-14:00.' | Bookings: [('B1', '10:00', '11:00'), ('B2', '14:00', '15:00')]
X1: start=11:30 duration='abc' blocked=no now=09:00 -> isAvailable=False reasonCode=invalid_time message='Enter a valid start time and a whole duration from 1 to 120 minutes that ends by 24:00.' | Bookings: [('B1', '10:00', '11:00'), ('B2', '14:00', '15:00')]
X2: start=11:30 duration=-5 blocked=no now=09:00 -> isAvailable=False reasonCode=invalid_time message='Enter a valid start time and a whole duration from 1 to 120 minutes that ends by 24:00.' | Bookings: [('B1', '10:00', '11:00'), ('B2', '14:00', '15:00')]
X3: start=11:30 duration='<img src=x onerror=alert(1)>' blocked=no now=09:00 -> isAvailable=False reasonCode=invalid_time message='Enter a valid start time and a whole duration from 1 to 120 minutes that ends by 24:00.' | Bookings: [('B1', '10:00', '11:00'), ('B2', '14:00', '15:00')]
```

## 7. Task 6 — the engineering effort

### 7.1 Minutes per phase

Whole minutes, timed as you went.

| Phase | Code-based | Low-code |
| --- | --- | --- |
| Setup | 1 | 0 |
| Implementation | 1 | 1 |
| Debugging | 0 | 0 |
| Testing | 1 | 1 |

### 7.2 Results

| | Code-based | Low-code |
| --- | --- | --- |
| Acceptance tests passed (`N/8`, as in §6) | 8/8 | 8/8 |
| Unresolved defects (a number) | 0 | 1 |

### 7.3 Review, export and version control

| | Code-based | Low-code |
| --- | --- | --- |
| How a change is reviewed | a git diff in the pull request, line by line, plus `npx vitest run` (100 tests) | open the .ods and click each formula; git shows the .ods only as a changed binary, so the review reads `formulas.md` / the build script instead |
| How it is exported | it is already source: `app/` in the repo, `npm run build` gives static files | File → Save As .ods / .xlsx / .csv / PDF; formulas copied to `formulas.md` |
| How it is version-controlled | git commits on `week-12`, readable diffs per file | the .ods is a zip, committed as a binary blob: git keeps versions but cannot show what changed inside |

### 7.4 Measured or impression

**Kind:** `measured` or `impression`. At least one of each.

| Statement | Kind |
| --- | --- |
| Both builds passed 8/8 of T1-T8; the low-code build has 1 open defect (`maybe` in roomBlocked → available) and the code build 0. | measured |
| With an agent doing the work, each build took about 1 minute of implementation by the session's clock (timing.log: code 15:35:23-15:36:21, low-code 15:37:23-15:38:01); setup + implementation + testing was 3 min for code and 2 min for low-code. | measured |
| `npm audit` found 0 vulnerabilities in the code build; the Calc version used (24.2.7) is past its upstream end of life (30 Nov 2024). | measured |
| For a person working by hand the spreadsheet would be slower to build than these minutes suggest, because the nested IF and SUMPRODUCT are hard to type and to read in one cell. | impression |
| The code build is easier to review, because a diff shows each rule change, while the .ods diff is unreadable. | impression |

Note on the minutes: they are the agent session's wall-clock times from a log written as it worked
(`date` at each phase boundary), each phase rounded to whole minutes; low-code setup was under 30 s
because LibreOffice was already installed. They measure an AI agent, not me typing.

---

## 8. Task 7 — the security review

**Result:** `ok`, `issue` or `n/a` (with the reason in the evidence).

| Area | What I inspected or tried | Code-based | Low-code | Evidence |
| --- | --- | --- | --- | --- |
| Input validation and output handling | Read the sources for `innerHTML` / `dangerouslySetInnerHTML` (none); typed duration `abc`, `-5` and `<img src=x onerror=alert(1)>` into both builds | ok | ok | Code: all three → `invalid_time`, no `<img>` element in the result, no alert dialog (run in section 6); React renders text. Low-code: all three → `invalid_time` (sheet *Tests* X1-X3, `lowcode-check-xss.png`); a cell shows text and never renders HTML |
| Permissions and public sharing | Who can open or edit each build | ok | ok | Code: runs only on localhost (AGENTS.md: never deploy); the GitHub repo holds source, no data. Low-code: a local .ods file, not uploaded, no share link; if it were moved to Google Sheets, "anyone with the link" would become an issue |
| Secrets | Searched `app/src` and `lowcode/` for key-like strings; unzipped the .ods and checked `content.xml` | ok | ok | No key, token or `.env` (grep empty; checker A2 clean); the .ods has an empty `<office:scripts/>`, no macros, no stored credentials |
| Connector access | Which data sources each build connects to | n/a | n/a | n/a, nothing to connect: the code build reads a constant array and the explain feature uses the offline mock adapter (no network); the .ods has no external links (`xlink:href` absent in content.xml), no data-source connection |
| Dependency and platform updates (SCA) | `npm audit` in `app/`; the Calc version and who patches it | ok | issue | Code: `found 0 vulnerabilities`, patched by me via `npm update`. Low-code: LibreOffice 24.2.7.2 is the last 24.2 release, upstream end of life 30 Nov 2024; only the OS vendor may still backport fixes, I cannot audit or patch the platform myself |
| Safe manual runtime checks (DAST) | The hostile inputs above plus `maybe` in roomBlocked, typed into my own running builds only | ok | issue | Code: a checkbox cannot carry `maybe`, all hostile durations rejected. Low-code: `maybe` written into B5 bypassed the yes/no validation list and gave `available` (5.3) |

**Only my own builds and my own account were tested:** yes

---

## 9. Comparison and recommendation

### 9.1 The comparison matrix

Evidence, not opinions. *Functional tests* is `N/8`, as in §6. *Build and repair time* is
implementation + debugging from §7.1, in minutes.

| Criterion | Code-based | Low-code | Evidence |
| --- | --- | --- | --- |
| Functional tests | 8/8 | 8/8 | section 6: all reason codes as expected, T8 unchanged on both |
| Build and repair time | 1 min | 1 min | 7.1: implementation + debugging (1 + 0 each), agent wall-clock |
| Customization | full: any rule, layout, phone width, data-testid hooks | limited to cells: no button, overlap range fixed at two bookings, booleans export as 1/0 | 4.5, 5.3 |
| Security controls | React escaping, strict parsing, frozen bookings, 0 npm advisories | text cells, no macros or links, but a bypassable validation list and an EOL platform | section 8 rows 1, 5, 6 |
| Versioning / portability | readable git diffs; runs anywhere Node runs | binary .ods in git; opens in Calc, Excel or Google Sheets (not tested there) | 7.3, `lowcode/` |
| Ongoing cost | 0 (free tools, local); my time to update dependencies | 0 (free software); platform updates depend on the OS vendor | 5.1, `npm audit` |

### 9.2 The comparison prompt and the answer

What you sent, exactly (the deck's prompt, then what you attached or pasted):

```text
Compare these code-based and low-code implementations against the same requirements and test evidence. Assess correctness, maintainability, portability, cost, and security. Identify unsupported assumptions. For each risk, provide the observable evidence needed to verify it. Do not treat a platform as secure merely because it is low-code.

(Pasted with it: lab-report.md section 3 (contract), section 6 (T1-T8 table and raw runs), section 7 (minutes, counts, review/versioning) and section 8 (security checklist), and lowcode/formulas.md.)
```

The answer, unedited:

```text
Correctness. Both builds return the expected reason code for T1-T7 and keep B1/B2 unchanged (T8), so
on the eight contract cases they are equivalent (8/8 each). The evidence differs in strength: the code
build ran T1-T7 in one browser session and then read the bookings, while the low-code build ran each case
in a separate recalculated copy, so T8 on that side rests on "no formula writes to Bookings" rather than
on a sequence. Edge cases outside T1-T8 are covered only on the code side (Vitest: start = now, 120 min,
end at 24:00, rule order). The low-code build accepts any non-"yes" text as not blocked; you showed
this with "maybe" -> available. Evidence to verify: the same probe on the code build cannot be expressed
(checkbox); for the sheet, type "maybe" into B5 in the Calc window and see whether the validation list
rejects it there.

Maintainability. The code keeps validation, rules and display in three files with 100 tests; a change
shows up as a diff. The spreadsheet keeps the whole workflow in one nested IF and a SUMPRODUCT; a
reviewer sees a binary .ods change in git. Risk: a rule edited in the sheet goes unreviewed. Evidence:
a PR where only the .ods changed and formulas.md did not.

Portability. The code runs wherever Node runs. The .ods should open in Excel and Google Sheets, but
TIMEVALUE on text cells and boolean export differ between products (you already saw TRUE/FALSE become
1/0 in .xlsx). Unsupported assumption: "the sheet works the same in Google Sheets". Evidence: import it
and re-run T1-T8.

Cost. Both are 0 currency on free tools. The minutes in 7.1 measure an AI agent and do not show what a
student would spend in either tool; treating 1 min vs 1 min as "equal effort" is unsupported.

Security. Code: no innerHTML, hostile inputs rejected, npm audit clean (re-run regularly; evidence: the
audit output at each release). Low-code: being a local file with no connectors and no macros is why it
is safe here, not because it is low-code. Risks: the platform version is past upstream end of life
(evidence: the version string and the vendor's advisories); moving the sheet to a cloud builder adds
sharing permissions as a new risk (evidence: the share dialog's setting); formula injection if the
sheet were ever filled from a CSV of user input (evidence: a cell starting with "=").
```

### 9.3 Its claims, checked

**Label:** `confirmed`, `plausible` or `unsupported`.

| Claim (from the answer) | What I checked | Label |
| --- | --- | --- |
| Both builds return the expected reason code for T1-T7 and keep B1/B2 unchanged (8/8 each). | The raw runs in section 6: every reasonCode equals README 3.5, bookings unchanged on both sides | confirmed |
| The low-code build's T8 rests on a construction argument, because each case ran in a separate copy. | How the runs were made (5.4): seven copies, each read back separately; no single session of seven edits | confirmed |
| The .ods "should open in Excel and Google Sheets" with the same results. | Nothing: I did not open it in either product; only LibreOffice recalculated it | plausible |
| The validation list may reject "maybe" when typed in the Calc window. | Not tried in the Calc GUI; only the script-written value, which passed and gave `available` | plausible |
| The code build cannot receive "maybe" for roomBlocked. | `App.tsx`: roomBlocked is a checkbox bound to a boolean; `checkAvailability` takes a boolean | confirmed |

### 9.4 My recommendation

**Recommended:** code-based

<!-- At least 40 words, citing your own numbers from §6, §7 and §8. Write below this line -->

For this feature I recommend the code-based build. On correctness they tie at 8/8 (section 6), and the
build and repair time was the same 1 minute each (7.1), so speed does not decide it. What decides it:
the code build has 0 unresolved defects against 1 in the sheet (`maybe` in roomBlocked gave
`available`), its security review is ok in all applicable rows while the sheet has 2 issues (an
end-of-life platform and a bypassable validation list, section 8), and its rules are covered by 100
Vitest tests and readable git diffs, while the .ods is a binary blob in git (7.3). The spreadsheet stays
useful as a quick second opinion on the rules.

### 9.5 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| none | the final checker run is 18 PASS, 0 FAIL, 0 ERROR | |

---

## 10. Reflection

<!-- 80-150 words, in your own words, without the assistant: what the AI produced, what it got
     wrong, and what you verified yourself. Name at least one test case (T1...).
     Worthless: "Low-code was easier but code is more flexible. AI helped a lot."
     Worth everything: "The builder's AI wrote the overlap rule with <=, so T7 (13:00, 60 min) came
     back Unavailable; I fixed the expression to <. The comparison answer said the builder 'encrypts
     all data', which I marked unsupported: nothing on the free plan's settings page says so. Setup
     took 34 minutes against 6." -->

<!-- Write your reflection below this line -->

This week the work was done by Claude Opus 5.5 in an agent session at my request: it moved the week-11 app, wrote the contract, the code build, the spreadsheet build and this report, and ran every test itself. What I can point to as verified is in the raw outputs: T1-T7 gave the expected reason codes on both builds and T8 kept B1 and B2. The AI changed past_time to start <= now; that is README rule 2, not a shortcut, and the 74 old tests still passed. What it got wrong at first: the Check sheet printed across two pages. Its own comparison answer guessed that the sheet works the same in Google Sheets; nobody tested that, so it stays plausible. The useful finding is the probe with roomBlocked = maybe: the sheet said available, the code build cannot even accept it.
