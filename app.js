/**
 * EYFI Reward Ladder - Interactive Application Logic
 * Clean, modular state management & DOM renderer.
 */

// Milestone Configurations
const MILESTONES = [
  {
    threshold: 0,
    name: "Scout",
    req: "Day one",
    desc: "Private community access + starter kit",
  },
  {
    threshold: 25,
    name: "Campus Ambassador",
    req: "25 regs",
    desc: "Official title, first swag drop, prize-linked challenge",
  },
  {
    threshold: 50,
    name: "Level Up",
    req: "50+ regs",
    desc: "Event grants for your campus, exclusive merch",
  },
  {
    threshold: 75,
    name: "Go Further",
    req: "75+ regs",
    desc: "Mentorship access, campus event grants",
  },
  {
    threshold: 100,
    name: "Paid Opportunity",
    req: "100+ regs",
    desc: "Paid internship opportunities, invite to ambassador events",
  },
  {
    threshold: 200,
    name: "Founding Team",
    req: "200+ regs",
    desc: "Founding team consideration, next wave",
  },
];

const MILESTONE_VALUES = MILESTONES.map((m) => m.threshold);
const MAX_THRESHOLD = 200;

// DOM Element References
let slider, rungsEl, countVal, statusLine, railFill, ticksContainer;

/**
 * Initialize application DOM structure & event bindings
 */
function initApp() {
  slider = document.getElementById("slider");
  rungsEl = document.getElementById("rungs");
  countVal = document.getElementById("countVal");
  statusLine = document.getElementById("statusLine");
  railFill = document.getElementById("railFill");
  ticksContainer = document.getElementById("ticksContainer");

  buildTicks();
  buildRungs();

  slider.addEventListener("input", (e) => render(e.target.value));
  window.addEventListener("resize", () => render(slider.value));

  render(0);
}

/**
 * Dynamically builds precision tick marks with thumb offset math
 */
function buildTicks() {
  ticksContainer.innerHTML = "";
  MILESTONE_VALUES.forEach((val) => {
    const span = document.createElement("span");
    span.textContent = val;
    span.dataset.value = val;

    // Position formula: 11px margin offset + (100% - 22px) * ratio
    const ratio = val / MAX_THRESHOLD;
    span.style.left = `calc(11px + (100% - 22px) * ${ratio})`;

    span.addEventListener("click", () => {
      slider.value = val;
      render(val);
    });

    ticksContainer.appendChild(span);
  });
}

/**
 * Dynamically builds ladder rung card elements
 */
function buildRungs() {
  rungsEl.innerHTML = "";
  MILESTONES.forEach((m, i) => {
    const el = document.createElement("div");
    el.className = "rung";
    el.id = "rung" + i;
    el.innerHTML = `
      <div class="dot"></div>
      <div class="rung-top">
        <span class="rung-name">${m.name}</span>
        <span class="rung-req">${m.req}</span>
      </div>
      <div class="rung-desc">${m.desc}</div>
      <div class="badge" style="display:none;"><span class="star">★</span> Unlocked</div>
    `;
    rungsEl.appendChild(el);
  });
}

/**
 * Main render function to update slider fill, ticks, ladder rungs & rail animation
 * @param {number|string} rawVal
 */
function render(rawVal) {
  let val = Number(rawVal);

  // Magnetic Snapping (snap within ±3 units of milestone)
  for (let mVal of MILESTONE_VALUES) {
    if (Math.abs(val - mVal) <= 3) {
      val = mVal;
      break;
    }
  }

  // Update slider counter & fill percentage
  countVal.textContent = val;
  slider.style.setProperty("--fill", (val / MAX_THRESHOLD) * 100 + "%");

  // Highlight active tick mark
  document.querySelectorAll(".ticks span").forEach((s) => {
    s.classList.toggle("active", Number(s.dataset.value) === val);
  });

  // Calculate unlocked milestone index
  let currentIdx = 0;
  MILESTONES.forEach((m, i) => {
    if (val >= m.threshold) currentIdx = i;
  });

  // Update rung state classes & badges
  MILESTONES.forEach((m, i) => {
    const el = document.getElementById("rung" + i);
    const badge = el.querySelector(".badge");
    const isUnlocked = val >= m.threshold;

    el.classList.toggle("unlocked", isUnlocked);
    el.classList.toggle("current", i === currentIdx);
    badge.style.display = isUnlocked ? "inline-flex" : "none";
  });

  // Update status summary banner text
  const next = MILESTONES[currentIdx + 1];
  if (next) {
    const remaining = next.threshold - val;
    statusLine.innerHTML = `You're <b>${MILESTONES[currentIdx].name}</b>. ${remaining} more registration${remaining === 1 ? "" : "s"} to unlock <b>${next.name}</b>.`;
  } else {
    statusLine.innerHTML = `You've hit <b>Founding Team</b> status. Top of the ladder. 🎉`;
  }

  // Animate glowing green rail connecting line
  updateRailFill(val, currentIdx);
}

/**
 * Calculates continuous green line height connecting rung dot centers
 */
function updateRailFill(val, currentIdx) {
  const rungs = document.querySelectorAll(".rung");
  if (rungs.length < 2) return;

  const dotTopOffset = 32; // Top of rung + dot top 22px + radius 10px
  const startY = rungs[0].offsetTop + dotTopOffset;

  let currentFillY = startY;
  const nextIdx = currentIdx + 1;

  if (nextIdx < MILESTONES.length) {
    const currY = rungs[currentIdx].offsetTop + dotTopOffset;
    const nextY = rungs[nextIdx].offsetTop + dotTopOffset;

    const currThresh = MILESTONES[currentIdx].threshold;
    const nextThresh = MILESTONES[nextIdx].threshold;

    const progress = (val - currThresh) / (nextThresh - currThresh);
    currentFillY = currY + progress * (nextY - currY);
  } else {
    currentFillY = rungs[rungs.length - 1].offsetTop + dotTopOffset;
  }

  const fillHeight = Math.max(0, currentFillY - startY);
  railFill.style.height = fillHeight + "px";
}

// Bootstrap on DOM ready
document.addEventListener("DOMContentLoaded", initApp);
