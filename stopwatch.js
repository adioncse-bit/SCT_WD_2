const display = document.querySelector("#time-display");
const startButton = document.querySelector("#start-button");
const startLabel = document.querySelector("#start-label");
const resetButton = document.querySelector("#reset-button");
const lapButton = document.querySelector("#lap-button");
const lapList = document.querySelector("#lap-list");
const lapCount = document.querySelector("#lap-count");
const statusPill = document.querySelector("#status-pill");
const statusText = document.querySelector("#status-text");

let elapsedBeforeStart = 0;
let startedAt = 0;
let animationFrame = null;
let isRunning = false;
let laps = [];

function formatTime(milliseconds) {
  const centiseconds = Math.floor(milliseconds / 10);
  const hours = Math.floor(centiseconds / 360000);
  const minutes = Math.floor((centiseconds % 360000) / 6000);
  const seconds = Math.floor((centiseconds % 6000) / 100);
  const remainder = centiseconds % 100;
  const pad = (value) => String(value).padStart(2, "0");

  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${pad(remainder)}`;
}

function renderTime(milliseconds) {
  const [wholeSeconds, fraction] = formatTime(milliseconds).split(".");
  display.innerHTML = `${wholeSeconds}<span class="centiseconds">.${fraction}</span>`;
  display.setAttribute("aria-label", `Elapsed time ${wholeSeconds} and ${fraction} hundredths of a second`);
}

function renderLaps() {
  lapCount.textContent = `${laps.length} ${laps.length === 1 ? "LAP" : "LAPS"}`;
  lapList.replaceChildren();

  if (laps.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "empty-state";
    emptyState.textContent = "Your laps will appear here";
    lapList.append(emptyState);
    return;
  }

  const headings = document.createElement("div");
  headings.className = "lap-column-headings";
  ["LAP", "SPLIT", "TOTAL"].forEach((label) => {
    const heading = document.createElement("span");
    heading.textContent = label;
    headings.append(heading);
  });
  lapList.append(headings);

  const fastest = Math.min(...laps.map((lap) => lap.split));
  const slowest = laps.length > 1 ? Math.max(...laps.map((lap) => lap.split)) : null;

  [...laps].reverse().forEach((lap) => {
    const row = document.createElement("div");
    row.className = "lap-row";
    if (lap.split === fastest && laps.length > 1) row.classList.add("is-fastest");
    if (lap.split === slowest) row.classList.add("is-slowest");

    const number = document.createElement("span");
    number.className = "lap-number";
    number.textContent = `Lap ${String(lap.number).padStart(2, "0")}`;

    const split = document.createElement("span");
    split.className = "lap-split";
    split.textContent = formatTime(lap.split);

    const total = document.createElement("span");
    total.className = "lap-total";
    total.textContent = formatTime(lap.total);

    row.append(number, split, total);
    lapList.append(row);
  });
}

function updateStatus(status) {
  statusPill.classList.remove("running", "paused");
  if (status !== "READY") statusPill.classList.add(status.toLowerCase());
  statusText.textContent = status;
}

function tick() {
  if (!isRunning) return;
  renderTime(elapsedBeforeStart + performance.now() - startedAt);
  animationFrame = requestAnimationFrame(tick);
}

function start() {
  if (isRunning) {
    elapsedBeforeStart += performance.now() - startedAt;
    isRunning = false;
    cancelAnimationFrame(animationFrame);
    renderTime(elapsedBeforeStart);
    startLabel.textContent = "Resume";
    startButton.classList.remove("is-running");
    startButton.setAttribute("aria-label", "Resume stopwatch");
    lapButton.disabled = true;
    updateStatus("PAUSED");
    return;
  }

  startedAt = performance.now();
  isRunning = true;
  startLabel.textContent = "Pause";
  startButton.classList.add("is-running");
  startButton.setAttribute("aria-label", "Pause stopwatch");
  resetButton.disabled = false;
  lapButton.disabled = false;
  updateStatus("RUNNING");
  animationFrame = requestAnimationFrame(tick);
}

function recordLap() {
  if (!isRunning) return;
  const total = elapsedBeforeStart + performance.now() - startedAt;
  const previousTotal = laps.length ? laps[laps.length - 1].total : 0;
  laps.push({ number: laps.length + 1, total, split: total - previousTotal });
  renderLaps();
}

function reset() {
  if (isRunning) cancelAnimationFrame(animationFrame);
  elapsedBeforeStart = 0;
  startedAt = 0;
  isRunning = false;
  laps = [];
  renderTime(0);
  renderLaps();
  startLabel.textContent = "Start";
  startButton.classList.remove("is-running");
  startButton.setAttribute("aria-label", "Start stopwatch");
  resetButton.disabled = true;
  lapButton.disabled = true;
  updateStatus("READY");
}

startButton.addEventListener("click", start);
resetButton.addEventListener("click", reset);
lapButton.addEventListener("click", recordLap);

renderTime(0);
renderLaps();
