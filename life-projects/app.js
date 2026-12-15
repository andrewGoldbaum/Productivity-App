// ---- Task definitions ----
// Each task has a fixed interval (days) and a level function that maps
// days-since-done to a color band, per the custom thresholds supplied.
const DAY = 1;
const WEEK = 7;

function days14Level(d) {
  if (d <= 5) return "green";
  if (d <= 10) return "yellow";
  if (d <= 14) return "orange";
  return "red";
}

function days7Level(d) {
  if (d <= 3) return "green";
  if (d <= 6) return "yellow";
  if (d <= 7) return "darkorange";
  return "red";
}

function days3Level(d) {
  if (d <= 1) return "green";
  if (d <= 2) return "yellow";
  if (d <= 3) return "darkorange";
  return "red";
}

function volunteeringLevel(d) {
  if (d < 6 * WEEK) return "green";
  if (d < 7 * WEEK) return "yellow";
  if (d < 8 * WEEK) return "orange";
  return "red";
}

const TASKS = [
  { id: "poetry-philosophy", name: "Poetry / Philosophy", interval: 14 * DAY, levelFn: days14Level },
  { id: "complex-systems-alignment", name: "Complex Systems / Alignment", interval: 14 * DAY, levelFn: days14Level },
  { id: "social-romantic", name: "Social / Romantic", interval: 7 * DAY, levelFn: days7Level },
  { id: "reading-paper", name: "Reading Paper", interval: 7 * DAY, levelFn: days7Level },
  { id: "lift-weights", name: "Lift Weights", interval: 3 * DAY, levelFn: days3Level },
  { id: "volunteering", name: "Volunteering", interval: 6 * WEEK, levelFn: volunteeringLevel },
];

const STORAGE_KEY = "life-projects-tracker-state-v1";

// ---- Date helpers (local-date-only, no timezone drift) ----
function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function daysBetween(dateStrEarlier, dateStrLater) {
  const [y1, m1, d1] = dateStrEarlier.split("-").map(Number);
  const [y2, m2, d2] = dateStrLater.split("-").map(Number);
  const a = Date.UTC(y1, m1 - 1, d1);
  const b = Date.UTC(y2, m2 - 1, d2);
  return Math.round((b - a) / 86400000);
}

function formatDateStr(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function formatInterval(days) {
  if (days % 7 === 0 && days > 7) return `${days} days (${days / 7} wks)`;
  return `${days} day${days === 1 ? "" : "s"}`;
}

// ---- State persistence ----
function loadState() {
  let stored = {};
  try {
    stored = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch (e) {
    stored = {};
  }
  const state = {};
  for (const task of TASKS) {
    const existing = stored[task.id];
    state[task.id] = {
      lastDone: existing && existing.lastDone ? existing.lastDone : todayStr(),
    };
  }
  return state;
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

let state = loadState();
saveState(state); // persist first-run defaults so a reload doesn't drift the dates

// ---- Derived values ----
function computeDerived(task, taskState) {
  const daysElapsed = Math.max(0, daysBetween(taskState.lastDone, todayStr()));
  const ratio = daysElapsed / task.interval;
  const level = task.levelFn(daysElapsed);
  return { daysElapsed, ratio, level };
}

// ---- Actions ----
function markDone(taskId) {
  state[taskId].lastDone = todayStr();
  saveState(state);
  render();
}

function updateLastDone(taskId, newDateStr) {
  if (!newDateStr) return;
  state[taskId].lastDone = newDateStr;
  saveState(state);
  render();
}

// ---- Rendering ----
const listEl = document.getElementById("task-list");
const summaryEl = document.getElementById("summary");
const sortSelect = document.getElementById("sort-select");

function getSortedTasks() {
  const sortBy = sortSelect.value;
  const enriched = TASKS.map((task) => {
    const derived = computeDerived(task, state[task.id]);
    return { task, derived };
  });

  enriched.sort((a, b) => {
    if (sortBy === "ratio") return b.derived.ratio - a.derived.ratio;
    if (sortBy === "daysElapsed") return b.derived.daysElapsed - a.derived.daysElapsed;
    return a.task.name.localeCompare(b.task.name);
  });

  return enriched;
}

function render() {
  const enriched = getSortedTasks();
  const redCount = enriched.filter((e) => e.derived.level === "red").length;
  summaryEl.textContent =
    redCount === 0
      ? "Nothing in the red yet."
      : `${redCount} task${redCount === 1 ? "" : "s"} in the red.`;

  listEl.innerHTML = "";

  for (const { task, derived } of enriched) {
    const taskState = state[task.id];

    const card = document.createElement("div");
    card.className = `task-card level-${derived.level}`;
    card.dataset.id = task.id;

    card.innerHTML = `
      <div class="task-header">
        <h2 class="task-name">${task.name}</h2>
        <span class="weight-badge">${derived.ratio.toFixed(2)}</span>
      </div>
      <div class="task-meta">
        <div class="meta-item">
          <span class="label">Days since done</span>
          <span class="value">${derived.daysElapsed}</span>
        </div>
        <div class="meta-item">
          <span class="label">Interval</span>
          <span class="value">${formatInterval(task.interval)}</span>
        </div>
      </div>
      <div class="task-footer">
        <span class="last-done">
          Last done: ${formatDateStr(taskState.lastDone)}
          <button class="edit-date-btn" title="Edit last-done date">&#9998;</button>
          <input type="date" class="date-input" value="${taskState.lastDone}" style="display:none" />
        </span>
        <div class="actions">
          <button class="btn primary done">Done</button>
        </div>
      </div>
    `;

    const doneBtn = card.querySelector(".done");
    const editBtn = card.querySelector(".edit-date-btn");
    const dateInput = card.querySelector(".date-input");

    doneBtn.addEventListener("click", () => markDone(task.id));

    editBtn.addEventListener("click", () => {
      dateInput.style.display = dateInput.style.display === "none" ? "inline-block" : "none";
      if (dateInput.style.display !== "none") dateInput.focus();
    });

    dateInput.addEventListener("change", () => {
      updateLastDone(task.id, dateInput.value);
    });

    listEl.appendChild(card);
  }
}

sortSelect.addEventListener("change", render);

// Re-render when the day rolls over while the tab stays open.
let lastRenderedDay = todayStr();
setInterval(() => {
  const now = todayStr();
  if (now !== lastRenderedDay) {
    lastRenderedDay = now;
    render();
  }
}, 60 * 1000);

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") render();
});

render();
