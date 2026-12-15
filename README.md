# Productivity-App

Two small single-page trackers for recurring tasks. Both are plain HTML/CSS/JS (no build step, no backend) that store data in the browser's `localStorage`. Each is meant for one person using one browser/device.

- **`/` (root)** — Life Logistics Tracker: life-admin chores, weighted by urgency.
- **`/life-projects/`** — LifeProjects: hobbies/project habits, ranked by elapsed-time-vs-interval with custom color bands.

## Running either app

- Open its `index.html` directly in a browser, or
- Serve the repo root with any static file server, e.g. `python3 -m http.server` from this directory, then visit `http://localhost:8000/` for Life Logistics Tracker or `http://localhost:8000/life-projects/` for LifeProjects.

---

## Life Logistics Tracker (`/`)

Tracks how many days it's been since you last did each of a fixed set of recurring life-admin tasks, and ranks them by an urgency weight so you know what to prioritize.

### Tasks tracked

| Task | Urgency (0–1) | Interval |
|---|---|---|
| Fully Getting Ready | 0.73 | every day |
| Haircuts | 0.35 | every 28 days |
| Food / Toiletry / Other Supplies Shopping | 0.63 | every 5 days |
| Acquiring Medication | 0.9 | every 20 days |
| House Cleaning | 0.45 | every 7 days |
| Laundry | 0.63 | every 7 days |
| Making Sure I Have Fitting Clothes | 0.25 | every 28 days |
| Checking Email | 0.8 | every day |
| Budgeting | 0.5 | every 14 days |

### How it works

**Basic:** each task shows the number of days since it was last marked done. Clicking **Done** resets that count to zero.

**Urgency weight:** each card shows

```
weight = urgency × (days since done) ÷ interval
```

Cards are sorted by weight (highest first) so the most pressing task floats to the top. A task also gets a red "at/past interval limit" flag once days-since-done reaches its interval, shown separately from the weight so you can always see raw elapsed-time-vs-interval even if the weighting is favoring something else.

**Partial completion:** clicking **Partial** (instead of **Done**) does *not* reset the day count — some of the task is still outstanding, so days-since-fully-done keeps accumulating from whenever it was last fully done. What it does instead is double the interval used in the weight calculation going forward, since you've chipped away at it and it can reasonably be considered less urgent for the same elapsed time. The doubling is undone the next time you click **Done**.

**Medication exception:** because "some medication" isn't the same as "the medication that's actually about to run out," clicking **Partial** on Acquiring Medication first asks you to confirm whether what you got was the consequential one. The interval only doubles if you confirm yes; if you say no, nothing changes (the day count keeps counting and the interval stays at its normal 20 days).

**Editing a date:** click the pencil icon next to "Last done" on any card to correct its date manually (useful for initial setup, or fixing a mistaken click).

---

## LifeProjects (`/life-projects/`)

Tracks hobbies/project habits where every task has the same intrinsic importance — there's no urgency weighting, just elapsed time relative to each task's interval, with custom color bands per task.

### Tasks tracked

| Task | Interval |
|---|---|
| Poetry / Philosophy | 14 days |
| Complex Systems / Alignment | 14 days |
| Social / Romantic | 7 days |
| Reading Paper | 7 days |
| Lift Weights | 3 days |
| Volunteering | 6 weeks (42 days) |

### How it works

**Basic:** same as Life Logistics Tracker — each card shows days since last done, and **Done** resets it to zero. There's no partial-completion feature here.

**Ranking value:** cards are sorted by

```
days since done ÷ interval
```

highest first — this is just how overdue a task is relative to its own cadence, with no urgency multiplier since all tasks are equally important here.

**Color bands:** each task's left-border/badge color follows custom day thresholds rather than a single ratio cutoff:

- **14-day tasks** (Poetry/Philosophy, Complex Systems/Alignment): green days 0–5, yellow 6–10, orange 11–14, red 15+.
- **7-day tasks** (Social/Romantic, Reading Paper): green days 0–3, yellow 4–6, dark orange on day 7, red 8+.
- **Lift Weights** (3-day): green on day 0–1, yellow on day 2, dark orange on day 3, red 4+.
- **Volunteering** (6-week interval): green through 6 weeks (0–41 days), yellow through 7 weeks (42–48 days), orange through 8 weeks (49–55 days), red beyond that (56+ days) — deliberately more lenient since missing the 6-week target isn't urgent until it's been put off a long time.

**Editing a date:** same pencil-icon date editor as the other app.
