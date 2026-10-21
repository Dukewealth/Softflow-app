# How Softflow predicts periods and ovulation

Everything runs on the phone in `src/predict.js` (pure functions, no network). Every screen, the calendar, Haven's phase-aware content, the daily notes (`src/notify.js`) and the native reminders (`src/native.js`) read from this one module. Predictions are **estimates**. They are not birth control and not a diagnosis, and the app says so wherever it shows them.

## Method

**Dates.** All arithmetic uses local calendar dates (`y-m-d`), never raw milliseconds, so daylight-saving changes and leap days cannot move a date. A cycle starts on day 1, the first day of bleeding (FIGO, WHO).

**Cleaning the logs.**
- Period logs that start inside an earlier logged period, or within 10 days of the previous start, are merged into one bleed. An end date before the start is dropped.
- A period with no end date is drawn at her usual length. The current period is drawn no further than today.
- A gap shorter than 15 or longer than 60 days isn't used as a cycle, because it is usually a missed log or a non-period bleed. With 3 or more cycles, a gap more than 2.5 robust SDs (1.4826 × MAD) from her median is also set aside, unless it repeats (two or more cycles within 2 days of each other), since a repeat is a real change in her rhythm.

**Cycle length.** This is a recency-weighted mean of her last 12 used cycles. Each older cycle counts 15% less. Until she has 3 cycles, her onboarding/Profile answer counts as one extra cycle; it falls back to 28 if she gave none.

**Window, not a date.** Her spread is a robust SD of her cycle lengths, blended with a typical 3.5-day prior (weight 2 cycles), rounded and clamped to 1–10 days. The Cycle screen shows **earliest – latest** (most likely day ± spread) and the most likely day.

**Confidence.**
- *High*: at least 6 cycles with an SD of 2 days or less.
- *Medium*: at least 3 cycles with an SD of 4 days or less.
- Otherwise *Still learning you*.

**Ovulation.**
- Ovulation is counted **back from the next period** by the luteal length, not fixed at "day 14". The follicular phase is what varies; the luteal phase is steadier (Bull 2019, Fehring 2006).
- The default luteal length is **13 days (range 11–15)**. Bull et al. (2019) measured a mean of 12.4 ± 2.4 days (13.3 adjusted, mode 13) in 612,613 ovulatory cycles. The common "14 days" overstates it.
- Her own luteal length is learned from past cycles that have an LH, BBT or mucus signal. It is shrunk toward 13 by weight 2 and kept to 9–18 days. With 3 or more measured cycles, the range narrows to ±1.
- The ovulation range is ±0.75·√(sd² + luteal range²), clamped to 1–8 days.

**Fertile window.** The window runs from 5 days before ovulation through ovulation day, 6 days in all (Wilcox 1995). It is widened by the ovulation range: from the earliest ovulation −5 to the latest ovulation.

**Signals (when she logs them).** These are used in this order:
1. A positive **LH** test means ovulation is ≈ 1 day later.
2. A **BBT** 3-over-6 shift: three readings above the highest of the previous six, the third at least 0.2 °C above it. Ovulation is the day before the first high reading.
3. Last **egg-white mucus** day (peak day).
4. A plain ovulation log.

Signals before cycle day 7 are ignored. Once ovulation is seen in the current cycle, the next period is re-timed as ovulation + her luteal length, which is far tighter than counting from the cycle length. NICE advises that BBT charts do not reliably confirm ovulation for fertility investigations (NG257 1.18.9). So a BBT shift only refines the estimate, and LH takes priority.

**Phases** (`phaseIndex`):
- menstrual: day ≤ her period length
- follicular: until ovulation − 2
- ovulatory: ovulation − 1 … + 2
- luteal: after that

Her period length is the median of her logged bleeds with end dates (2 or more), otherwise her Profile answer.

**Irregular cycles.** The flag needs 3 or more cycles, with any of:
- shortest-to-longest difference > 9 days (FIGO 2018: normal variation ≤ 7–9 days by age)
- 2 or more cycles outside 21–35 days
- a median outside 21–35 days

When flagged, the app shows a warm note suggesting a chat with a doctor or nurse, never an alarm. Teens can normally run 21–45 days (ACOG CO 651). Softflow doesn't ask age, which is one reason the wording stays gentle.

**Late.** Days past the most likely date are counted, not clamped. The calendar's future cycles then start from tomorrow.

## Backtest (synthetic, `node scripts/predict/backtest.mjs`)

Each profile has 400 synthetic women with 16 cycles each. Predictions are made at cycles 1, 2, 4, 8 and 12 from her earlier starts, with some logs randomly missed. Personal luteal lengths are centred on Bull 2019 (12.4 ± 1.6 days). Old = the previous model (mean of the last 6, ovulation = day len − 14, a 7-day window). MAE is the mean absolute error in days.

| Profile | Next start MAE old | new | new + LH test | Ovulation MAE old | new | Ovulation inside fertile window old | new | Start inside new window | New fertile window length |
|---|---|---|---|---|---|---|---|---|---|
| regular (SD ≈ 1.5 d) | 1.69 | 1.57 | 1.64* | 3.06 | 2.07 | 33% | 80% | 86% | 10.8 d |
| typical (SD ≈ 3 d) | 3.07 | 2.97 | 1.63 | 3.79 | 3.19 | 38% | 72% | 67% | 11.8 d |
| irregular (SD ≈ 7 d) | 6.43 | 6.30 | 2.33 | 6.79 | 6.39 | 28% | 57% | 49% | 14.2 d |

\* For very regular cycles, LH-based re-timing uses the default luteal length (13 d) until her own is learned, so it is about as good as the calendar.

What this shows: the biggest gains are (1) ovulation timing, because the old model was a day early and too narrow, so the real ovulation day fell inside its fertile window only about a third of the time; and (2) the next period once an ovulation signal is logged. Next-start accuracy from the calendar alone improves only a little; no calendar method can predict an irregular cycle well. These are **synthetic** histories, so they show that the method behaves as designed. They are **not** a measure of real-world accuracy, and Softflow makes no accuracy claim.

## Logging that would help (not added yet)

The app already logs LH, mucus, BBT (with temperature) and twinges inside "Log ovulation". A future design-system-native addition would be a one-tap daily **morning temperature** row on the Fertile tab (a `StatTile` + number field), because the 3-over-6 rule needs near-daily readings. A **negative LH** option would also help.

## References (checked October 2026)

- Munro MG, Critchley HOD, Fraser IS; FIGO Menstrual Disorders Committee. The two FIGO systems for normal and abnormal uterine bleeding symptoms… 2018 revisions. *Int J Gynaecol Obstet* 2018;143(3):393–408. doi:10.1002/ijgo.12666. Normal frequency is 24–38 days, and normal regularity (shortest to longest) is ≤ 7–9 days by age.
- ACOG Committee Opinion No. 651. Menstruation in Girls and Adolescents: Using the Menstrual Cycle as a Vital Sign. *Obstet Gynecol* 2015;126:e143–6. doi:10.1097/AOG.0000000000001215. Teens typically have 21–45 days; by the third year after menarche, 60–80% of cycles are 21–34 days, as in adults.
- Bull JR, Rowland SP, Scherwitzl EB, et al. Real-world menstrual cycle characteristics of more than 600,000 menstrual cycles. *npj Digit Med* 2019;2:83. doi:10.1038/s41746-019-0152-7. Mean cycle length 29.3 days; luteal phase 12.4 ± 2.4 days; follicular 16.9 days.
- Wilcox AJ, Weinberg CR, Baird DD. Timing of sexual intercourse in relation to ovulation. *N Engl J Med* 1995;333:1517–21. doi:10.1056/NEJM199512073332301. A six-day fertile window ending on the day of ovulation.
- World Health Organization / JHU CCP. *Family Planning: A Global Handbook for Providers*, 2022 update, Fertility Awareness Methods chapter. The Standard Days Method only suits cycles of 26–32 days, and symptoms-based methods use cervical secretions and BBT.
- NICE guideline NG257 (replaces CG156), *Fertility problems: assessment and treatment*, 2026. Rec. 1.18.9: do not use BBT charts to confirm ovulation. Rec. 1.5.1: intercourse every 2–3 days optimises the chance of pregnancy.
