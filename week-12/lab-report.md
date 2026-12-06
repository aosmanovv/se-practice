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
| Validation | | |
| Availability calculation | | |
| UI display | | |

### 4.2 How to run it

```text
(paste here)
```

### 4.3 The implementation prompt and the answer

What you sent, exactly (the deck's prompt with `[environment]` replaced, and the contract if you sent
it):

```text
(paste here)
```

The assistant's answer, pasted unedited (its description of each changed file is enough if the code
is long):

```text
(paste here)
```

### 4.4 Every changed file, decided

**Decision:** `accept`, `modify` or `reject`.

| File | What the assistant changed | Decision | Why |
| --- | --- | --- | --- |
| | | | |
| | | | |

### 4.5 Desktop and narrow screens

<!-- What evidence/code-desktop.png and evidence/code-narrow.png show, and anything you changed so the
     page works at phone width. Write below this line -->

---

## 5. Task 4 — the low-code build

### 5.1 The builder

| | |
| --- | --- |
| Builder | |
| Plan (must be a free one: say so) | |
| Built-in AI used (`no`, or `yes` and for what) | |
| Export (what is in `lowcode/`) | |

### 5.2 The configuration

| | |
| --- | --- |
| Start-time control | |
| Duration control | |
| Room-status control | |
| Current-time control | |
| Bookings data (where B1 and B2 live) | |
| Availability workflow (the rules, in order) | |
| Expressions or scripts (paste each one) | |

### 5.3 What the builder cannot implement

One row per requirement it could not meet, and what you did instead. If it met them all, one row:
`none`, and how you know.

| Requirement | What I did instead |
| --- | --- |
| | |

### 5.4 Incomplete, mocked or simulated

<!-- Name every part of the low-code build that is not real. "None" only if true. Write below this line -->

---

## 6. Task 5 — the identical tests

**Input** and **Expected** come from README §3.5, copied **before** either build. **Verdict:**
`PASS`, `FAIL`, `SIMULATED` or `NOT RUN`.

| ID | Input | Expected | Code-based observed | Code verdict | Low-code observed | Low-code verdict |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | 11:30, 60 min | Available · `available` | | | | |
| T2 | 10:30, 60 min | Unavailable · `overlap` | | | | |
| T3 | 11:30, 60 min, blocked = yes | Unavailable · `room_blocked` | | | | |
| T4 | 11:30, 0 min | validation error · `invalid_time` | | | | |
| T5 | 11:30, 121 min | validation error · `too_long` | | | | |
| T6 | 08:00, 30 min | validation error · `past_time` | | | | |
| T7 | 13:00, 60 min (ends when B2 starts) | Available · `available` | | | | |
| T8 | run T1–T7, then look at the bookings | still exactly B1 and B2 · `unchanged` | | | | |

---

## 7. Task 6 — the engineering effort

### 7.1 Minutes per phase

Whole minutes, timed as you went.

| Phase | Code-based | Low-code |
| --- | --- | --- |
| Setup | | |
| Implementation | | |
| Debugging | | |
| Testing | | |

### 7.2 Results

| | Code-based | Low-code |
| --- | --- | --- |
| Acceptance tests passed (`N/8`, as in §6) | | |
| Unresolved defects (a number) | | |

### 7.3 Review, export and version control

| | Code-based | Low-code |
| --- | --- | --- |
| How a change is reviewed | | |
| How it is exported | | |
| How it is version-controlled | | |

### 7.4 Measured or impression

**Kind:** `measured` or `impression`. At least one of each.

| Statement | Kind |
| --- | --- |
| | |
| | |

---

## 8. Task 7 — the security review

**Result:** `ok`, `issue` or `n/a` (with the reason in the evidence).

| Area | What I inspected or tried | Code-based | Low-code | Evidence |
| --- | --- | --- | --- | --- |
| Input validation and output handling | | | | |
| Permissions and public sharing | | | | |
| Secrets | | | | |
| Connector access | | | | |
| Dependency and platform updates (SCA) | | | | |
| Safe manual runtime checks (DAST) | | | | |

**Only my own builds and my own account were tested:** yes / no

---

## 9. Comparison and recommendation

### 9.1 The comparison matrix

Evidence, not opinions. *Functional tests* is `N/8`, as in §6. *Build and repair time* is
implementation + debugging from §7.1, in minutes.

| Criterion | Code-based | Low-code | Evidence |
| --- | --- | --- | --- |
| Functional tests | | | |
| Build and repair time | | | |
| Customization | | | |
| Security controls | | | |
| Versioning / portability | | | |
| Ongoing cost | | | |

### 9.2 The comparison prompt and the answer

What you sent, exactly (the deck's prompt, then what you attached or pasted):

```text
(paste here)
```

The answer, unedited:

```text
(paste here)
```

### 9.3 Its claims, checked

**Label:** `confirmed`, `plausible` or `unsupported`.

| Claim (from the answer) | What I checked | Label |
| --- | --- | --- |
| | | |
| | | |
| | | |

### 9.4 My recommendation

**Recommended:** code-based / low-code

<!-- At least 40 words, citing your own numbers from §6, §7 and §8. Write below this line -->

### 9.5 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| | |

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
