/**
 * Rawson Learning Lab — UI
 */

let state = loadState();
function getAppEl() {
  return document.getElementById("app");
}
/** @deprecated use getAppEl() — kept for existing code paths */
let appEl = getAppEl();
let parentPollTimer = null;
let syncStatus = ""; // parent diagnostics only
let learningTimeTimer = null;
let learningTimeLastTick = 0;
let learningTimeLearnerId = null;
let learningTimeSessionActiveSec = 0;
let learningTimeSessionIdleSec = 0;
let learningTimeLastActivity = 0;
let learningTimeActivityBound = false;
/** No click/key/move for this long → idle (not active learning) */
const LEARNING_IDLE_AFTER_MS = 60000;
let autoSyncTimer = null;
let saveToastTimer = null;
let debouncedSaveTimer = null;
/** Cancels stale home-page repaints that stole focus from George's hub */
let homePaintGeneration = 0;
let currentScreen = "home";
/** Live in-progress quiz — remounting the same lesson must NOT restart Q1 */
let liveLesson = null;
/** Prevents a remount from replacing a lesson that is already finishing. */
let lessonFinishLock = null;
let liveDiag = null;
let navLock = false;
/** Bumps on every screen change. Async finishers check it so a slow cloud save
 *  never drags a child back to a screen they already left with Back. */
let navSeq = 0;
/** Hash the router last painted — lets the hash listener skip only its own echo. */
let lastGoHash = null;
/** Subject of the lesson on screen — Browser Back must return here, not the hub. */
let lastLessonSubject = null;

function stopParentPoll() {
  if (parentPollTimer) {
    clearInterval(parentPollTimer);
    parentPollTimer = null;
  }
}

function markLearningActivity() {
  if (!learningTimeLearnerId || document.hidden) return;
  learningTimeLastActivity = Date.now();
  const pill = document.getElementById("liveTimePill");
  if (pill && pill.dataset.idle === "1") updateLiveTimePill();
}

function bindLearningActivityListeners() {
  if (learningTimeActivityBound) return;
  learningTimeActivityBound = true;
  const opts = { capture: true, passive: true };
  const bump = () => markLearningActivity();
  ["pointerdown", "keydown", "scroll", "touchstart", "click"].forEach(
    (evt) => document.addEventListener(evt, bump, opts)
  );
}

function isLearningIdleNow(now) {
  if (!learningTimeLastActivity) return true;
  return now - learningTimeLastActivity >= LEARNING_IDLE_AFTER_MS;
}

/** Flush learning seconds (active vs idle) into the kid's profile. */
function flushLearningTimeTick(forceEnd) {
  if (!learningTimeLearnerId) return;
  const id = learningTimeLearnerId;
  const p = state.profiles[id];
  if (!p) return;
  const now = Date.now();
  if (learningTimeLastTick && !document.hidden) {
    const from = learningTimeLastTick;
    const deltaMs = now - from;
    if (deltaMs >= 1000 && deltaMs < 120000) {
      // Split this slice at the idle threshold so we don't mis-label active time
      const idleAt = (learningTimeLastActivity || from) + LEARNING_IDLE_AFTER_MS;
      let activeMs = 0;
      let idleMs = 0;
      if (now <= idleAt) {
        activeMs = deltaMs;
      } else if (from >= idleAt) {
        idleMs = deltaMs;
      } else {
        activeMs = Math.max(0, idleAt - from);
        idleMs = Math.max(0, now - idleAt);
      }
      const activeSec = Math.floor(activeMs / 1000);
      const idleSec = Math.floor(idleMs / 1000);
      if (activeSec > 0) {
        addLearningSeconds(p, activeSec, now, "active");
        learningTimeSessionActiveSec += activeSec;
      }
      if (idleSec > 0) {
        addLearningSeconds(p, idleSec, now, "idle");
        learningTimeSessionIdleSec += idleSec;
      }
    }
  }
  learningTimeLastTick = document.hidden ? 0 : now;
  if (forceEnd) {
    endLearningSession(p);
    learningTimeLearnerId = null;
    learningTimeSessionActiveSec = 0;
    learningTimeSessionIdleSec = 0;
    learningTimeLastTick = 0;
    learningTimeLastActivity = 0;
  }
  try {
    saveState(state);
  } catch (_) {
    /* ignore */
  }
  updateLiveTimePill();
}

function stopLearningTimeTracker(flush) {
  if (learningTimeTimer) {
    clearInterval(learningTimeTimer);
    learningTimeTimer = null;
  }
  if (flush && learningTimeLearnerId) flushLearningTimeTick(true);
  else if (learningTimeLearnerId) {
    flushLearningTimeTick(false);
    learningTimeLastTick = 0;
  }
}

function startLearningTimeTracker(learnerId) {
  if (!learnerId || !LEARNERS[learnerId]) return;
  bindLearningActivityListeners();
  const already = learningTimeLearnerId === learnerId;
  if (learningTimeLearnerId && learningTimeLearnerId !== learnerId) {
    flushLearningTimeTick(true);
  }
  const p = state.profiles[learnerId];
  if (!p) return;
  if (!already) {
    beginLearningSession(p);
    learningTimeSessionActiveSec = 0;
    learningTimeSessionIdleSec = 0;
    learningTimeLastTick = Date.now();
    learningTimeLastActivity = Date.now();
  }
  learningTimeLearnerId = learnerId;
  if (learningTimeTimer) clearInterval(learningTimeTimer);
  learningTimeTimer = setInterval(() => {
    if (!learningTimeLearnerId) return;
    if (document.hidden) {
      learningTimeLastTick = 0;
      updateLiveTimePill();
      return;
    }
    if (!learningTimeLastTick) learningTimeLastTick = Date.now();
    flushLearningTimeTick(false);
    if (
      learningTimeSessionActiveSec > 0 &&
      learningTimeSessionActiveSec % 60 < 16
    ) {
      save({ quiet: true, learnerId: learningTimeLearnerId }).catch(() => {});
    }
  }, 10000);
  updateLiveTimePill();
}

function updateLiveTimePill() {
  const el = document.getElementById("liveTimePill");
  if (!el || !state.activeLearner) return;
  const p = state.profiles[state.activeLearner];
  if (!p) return;
  try {
    syncTimeBonus(p);
  } catch (_) {
    /* ignore */
  }
  const sum = learningTimeSummary(p);
  const bonus = ensureTimeBonus(p).points;
  const now = Date.now();
  const idleNow =
    !!learningTimeLearnerId &&
    learningTimeLearnerId === state.activeLearner &&
    !document.hidden &&
    isLearningIdleNow(now);
  el.dataset.idle = idleNow ? "1" : "0";
  el.textContent = idleNow
    ? `⏸ Idle · ${sum.todayLabel} today`
    : `⏱ ${sum.todayLabel} today · ★${bonus}`;
  el.title = [
    `Active today ${sum.todayLabel} · Idle today ${sum.todayIdleLabel}`,
    `Active total ${sum.totalLabel} · Idle total ${sum.idleLabel}`,
    `Time Bonus ★${bonus} (from active minutes, separate from XP)`,
  ].join("\n");
}

/**
 * Honest climb from first steps through GCSE. Never uses placement/quiz % as “finished”.
 * One bar per core subject = share of the six-level path, not a 100% skill score.
 */
function climbNextFor(profile, subject) {
  const s =
    typeof subjectProgressSummary === "function"
      ? subjectProgressSummary(profile, subject)
      : { started: false };
  if (!s.started) {
    return { type: "diagnostic", subject, label: "Start here — short placement" };
  }
  const maxS =
    typeof maxStageWithContent === "function"
      ? maxStageWithContent(subject)
      : MAX_COURSE_STAGE;
  if (s.stagePct >= 100 && s.stageNum < maxS) {
    const nxt =
      typeof courseStageMeta === "function"
        ? courseStageMeta(subject, s.stageNum + 1)
        : COURSE_STAGES[s.stageNum + 1];
    const held =
      typeof canAccessStage === "function" && !canAccessStage(profile, subject, s.stageNum + 1);
    if (held) {
      const why =
        typeof stageUnlockBlock === "function" ? stageUnlockBlock(profile, subject, s.stageNum) : "";
      return {
        type: "subject",
        subject,
        label: why || (nxt ? `${nxt.name} waits` : "Next level waits"),
      };
    }
    return {
      type: "unlock",
      subject,
      stage: s.stageNum + 1,
      label: nxt ? `Unlock ${nxt.name}` : "Unlock next level",
    };
  }
  try {
    const stage = getActiveStage(profile, subject) || s.stageNum || 1;
    const next = nextLesson(profile, subject, stage);
    if (next) {
      const meta = getLessonMeta(subject, next, stage);
      return {
        type: "lesson",
        subject,
        skillId: next,
        stage,
        label: "Keep going: " + (meta?.title || next),
      };
    }
  } catch (_) {
    /* ignore */
  }
  return { type: "subject", subject, label: "Open " + (SUBJECTS[subject]?.name || subject) };
}

function progressGraphsHtml(profile, opts) {
  opts = opts || {};
  const kidMode = !!opts.kidMode;
  const subjects = (CORE_SUBJECTS || ["maths", "english", "science"]).filter((sub) => {
    if (opts.subject) return sub === opts.subject;
    return !!SUBJECTS[sub];
  });

  const rows = subjects
    .map((sub) => {
      const s = subjectProgressSummary(profile, sub);
      const next = climbNextFor(profile, sub);
      const climbPct = s.started ? s.pathwayPct : 0;
      const levelNow = s.started ? s.stageNum : 0;
      const chips = Array.from({ length: MAX_COURSE_STAGE }, (_, i) => {
        const n = i + 1;
        const meta =
          typeof courseStageMeta === "function"
            ? courseStageMeta(sub, n)
            : COURSE_STAGES[n];
        let cls = "climb-chip is-locked";
        let why = "";
        if (s.started && n < levelNow) cls = "climb-chip is-done";
        else if (s.started && n === levelNow) cls = "climb-chip is-here";
        else if (typeof stageLockReason === "function") {
          why = stageLockReason(profile, sub, n) || "Finish the previous level first";
        } else {
          why = "Finish the previous level first";
        }
        const label = (meta && meta.name) || "Level " + n;
        return `<span class="${cls}" title="${escapeHtml(
          why ? label + " — " + why : label
        )}">${n === 6 ? "8–9" : n}</span>`;
      }).join("");
      const where = !s.started
        ? "Not started — still at the bottom"
        : s.stageNum >= MAX_COURSE_STAGE && s.stagePct >= 100
          ? "Pathway complete — revise to stay sharp"
          : `Level ${s.stageNum} of ${MAX_COURSE_STAGE} · ${s.stageName} · ${climbPct}% of the pathway`;
      return `
        <article class="climb-row" data-subject="${sub}">
          <div class="climb-row-head">
            <strong>${SUBJECTS[sub].emoji} ${SUBJECTS[sub].name}</strong>
            <span class="climb-where muted">${escapeHtml(where)}</span>
          </div>
          <div class="climb-chips" aria-hidden="true">${chips}</div>
          <div class="climb-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${climbPct}">
            <i style="width:${s.started ? Math.max(climbPct, climbPct === 0 ? 4 : 0) : 0}%"></i>
          </div>
          <button type="button" class="climb-next" data-climb-type="${next.type}" data-subject="${sub}"
            ${next.skillId ? `data-skill="${next.skillId}"` : ""}
            ${next.stage ? `data-stage="${next.stage}"` : ""}>
            ${escapeHtml(next.label)} →
          </button>
        </article>`;
    })
    .join("");

  return `
    <div class="card progress-graphs-card climb-card mb-2">
      <h3 style="margin:0 0 0.25rem;font-family:var(--display)">${
        kidMode ? "⛰️ Your climb, working towards grades 8–9" : "Pathway progress (honest, no promised grade)"
      }</h3>
      <p class="muted" style="margin:0 0 0.85rem;font-size:0.9rem">
        ${
          kidMode
            ? "First steps is the bottom rung — a small slice of the climb. The grades 8–9 stretch is at the top and takes every level after that. No grade is promised."
            : "Bars are weighted toward GCSE Core, Higher and the grades 8–9 stretch. Finishing First steps is only about 5% of the climb, not a third of the pathway."
        }
      </p>
      <div class="climb-list">${rows}</div>
      <p class="muted climb-legend">1 First steps · 2 Intermediate · 3 Secure · 4 GCSE Core · 5 Higher · 8–9 stretch</p>
    </div>`;
}

function learningTimeBoardHtml(id) {
  const p = normalizeProfile(id, state.profiles[id]);
  try {
    syncTimeBonus(p);
  } catch (_) {
    /* ignore */
  }
  const sum = learningTimeSummary(p);
  const bonus = ensureTimeBonus(p).points;
  const days =
    sum.recentDays.length > 0
      ? sum.recentDays
          .slice(0, 5)
          .map((d) => {
            const slot =
              d.slots && d.slots.length
                ? d.slots
                    .slice(0, 2)
                    .map((s) => s.label)
                    .join(", ") + (d.slots.length > 2 ? "…" : "")
                : "";
            const idleBit =
              d.idleSec >= 30
                ? `<span class="time-day-idle">idle ${escapeHtml(d.idleDur)}</span>`
                : `<span class="time-day-idle"></span>`;
            return `<div class="time-day-row">
              <span class="time-day-name">${escapeHtml(d.label)}</span>
              <span class="time-day-dur">${escapeHtml(d.dur)}</span>
              ${idleBit}
              <span class="time-slots">${escapeHtml(slot || "—")}</span>
            </div>`;
          })
          .join("")
      : `<p class="muted time-empty">No sessions yet</p>`;
  return `
    <div class="time-board">
      <div class="time-stats">
        <div class="time-stat">
          <span class="time-stat-label">All learning</span>
          <strong>${escapeHtml(sum.totalLabel)}</strong>
        </div>
        <div class="time-stat">
          <span class="time-stat-label">Today</span>
          <strong>${escapeHtml(sum.todayLabel)}</strong>
        </div>
        <div class="time-stat">
          <span class="time-stat-label">Idle today</span>
          <strong>${escapeHtml(sum.todayIdleLabel)}</strong>
        </div>
        <div class="time-stat time-stat-bonus">
          <span class="time-stat-label">Time Bonus</span>
          <strong>★ ${bonus}</strong>
        </div>
      </div>
      <p class="time-board-note muted">Learning = clicking / typing. Idle = tab open, not doing anything. ★ from learning minutes only.</p>
      <div class="time-day-list">${days}</div>
    </div>`;
}

/** Tiny kid-friendly toast — no buttons, just reassurance */
function showSavedToast(msg = "Progress saved ✓") {
  let el = document.getElementById("autoSaveToast");
  if (!el) {
    el = document.createElement("div");
    el.id = "autoSaveToast";
    el.className = "auto-save-toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(saveToastTimer);
  saveToastTimer = setTimeout(() => el.classList.remove("show"), 1800);
}

/**
 * Fully automatic save: always local, always try cloud.
 * Kids never need to click anything.
 */
async function save(options = {}) {
  const { pushCloud = true, quiet = false, learnerId = null } = options;
  const who = learnerId || state.activeLearner;

  try {
    if (who && state.profiles[who]) {
      state.profiles[who].updatedAt = Date.now();
      state.profiles[who].id = who;
    }
    saveState(state);
  } catch (e) {
    console.error(e);
    if (!quiet) {
      showSavedToast("Storage blocked — tell a parent");
    }
    return { ok: false, error: e };
  }

  if (!pushCloud) {
    if (!quiet) showSavedToast("Progress saved ✓");
    return { ok: true, local: true };
  }

  try {
    ensureCloudEnabled();
    // Push the kid who just worked, plus any richer locals
    if (who && state.profiles[who]) {
      const result = await pushProfile(who, state.profiles[who]);
      if (result?.remote && result.skipped) {
        state.profiles[who] = normalizeProfile(who, result.remote);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (_) {
          /* ignore */
        }
      } else if (result?.updatedAt && state.profiles[who]) {
        state.profiles[who].updatedAt = result.updatedAt;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (_) {
          /* ignore */
        }
      }
    }
    await pushRicherLocals(state);
    syncStatus = "Auto-saved ✓ " + formatTime(Date.now());
    if (!quiet) showSavedToast("Progress saved ✓");
    return { ok: true, cloud: true };
  } catch (err) {
    console.error(err);
    syncStatus = "Saved on Mac only — " + (err.message || "");
    if (!quiet) showSavedToast("Saved on this Mac ✓");
    return { ok: true, cloud: false, error: err };
  }
}

/** Debounced autosave (e.g. after each quiz answer) */
function autosaveSoon() {
  clearTimeout(debouncedSaveTimer);
  debouncedSaveTimer = setTimeout(() => {
    save({ quiet: true }).catch(() => {});
  }, 400);
}

async function refreshFromCloud(opts = {}) {
  const { silent = true } = opts; // default silent for kids
  try {
    ensureCloudEnabled();
  } catch {
    /* ignore */
  }
  if (!isSyncEnabled()) return false;
  try {
    if (!silent) syncStatus = "Syncing…";
    const result = await Promise.race([
      pullProfiles(state),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Cloud timeout")), 10000)
      ),
    ]);
    if (result.changed) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {
        console.error(e);
      }
      syncStatus =
        "Updated from cloud ✓ " +
        formatTime(Date.now()) +
        (result.restored?.length
          ? ` (${result.restored.join(", ")})`
          : "");
    } else if (!silent) {
      syncStatus = "Up to date ✓ " + formatTime(Date.now());
    }
    try {
      await pushRicherLocals(state);
    } catch (e) {
      console.warn(e);
    }
    return result.changed;
  } catch (err) {
    console.error(err);
    if (!silent) syncStatus = "Cloud sync error";
    return false;
  }
}

/** Background: pull + push every few seconds — fully automatic */
function startAutoSync() {
  if (autoSyncTimer) return;
  ensureCloudEnabled();
  autoSyncTimer = setInterval(() => {
    refreshFromCloud({ silent: true }).catch(() => {});
  }, 12000);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      if (learningTimeLearnerId) learningTimeLastTick = Date.now();
      refreshFromCloud({ silent: true }).catch(() => {});
      updateLiveTimePill();
    } else {
      // Tab hidden — pause timer + flush save
      flushLearningTimeTick(false);
      learningTimeLastTick = 0;
      try {
        saveState(state);
      } catch (_) {
        /* ignore */
      }
      if (state.activeLearner) {
        pushProfile(state.activeLearner, state.profiles[state.activeLearner]).catch(
          () => {}
        );
      }
    }
  });

  window.addEventListener("pagehide", () => {
    flushLearningTimeTick(true);
    try {
      saveState(state);
    } catch (_) {
      /* ignore */
    }
    // Best-effort cloud flush
    if (state.activeLearner && isSyncEnabled()) {
      const p = state.profiles[state.activeLearner];
      const root =
        typeof familyRoot === "function" ? familyRoot() : null;
      if (root && p && navigator.sendBeacon) {
        try {
          const blob = new Blob(
            [
              JSON.stringify(
                prepareProfileForCloud(
                  { ...p, id: state.activeLearner, updatedAt: Date.now() },
                  state.activeLearner
                )
              ),
            ],
            { type: "application/json" }
          );
          navigator.sendBeacon(
            `${root}/profiles/${state.activeLearner}.json`,
            blob
          );
        } catch (_) {
          /* ignore */
        }
      }
    }
  });
}

function profile() {
  if (!state.activeLearner) return null;
  state.profiles[state.activeLearner] = normalizeProfile(
    state.activeLearner,
    state.profiles[state.activeLearner]
  );
  return state.profiles[state.activeLearner];
}

function learner() {
  return LEARNERS[state.activeLearner] || null;
}

/**
 * Hash router so browser Back works inside the lab.
 * #/dashboard  #/subject/maths  #/lesson/maths/algebra/1
 */
function parseHashRoute() {
  const h = (location.hash || "").replace(/^#\/?/, "");
  if (!h) return { screen: "home", params: {} };
  const parts = h.split("/").filter(Boolean);
  const screen = parts[0] || "home";
  const params = {};
  if (screen === "subject" && parts[1]) params.subject = parts[1];
  if (screen === "diagnostic" && parts[1]) params.subject = parts[1];
  if (screen === "lesson") {
    params.subject = parts[1];
    params.skillId = parts[2];
    params.stage = Number(parts[3]) || 1;
    // Finished-lesson hash — never remount the quiz from Q1
    if (parts[2] === "done" || parts[4] === "done") {
      return { screen: "subject", params: { subject: parts[1] } };
    }
  }
  if (screen === "exam") {
    params.subject = parts[1];
    params.packStage = Number(parts[2]) || 4;
    params.mode = parts[3] || "practice";
  }
  if (screen === "power5") {
    params.subject = parts[1] || "maths";
  }
  return { screen, params };
}

function hashFor(screen, params = {}) {
  if (screen === "home") return "#/";
  if (screen === "dashboard") return "#/dashboard";
  if (screen === "subject") return `#/subject/${params.subject || "maths"}`;
  if (screen === "diagnostic") return `#/diagnostic/${params.subject || "maths"}`;
  if (screen === "lesson")
    return `#/lesson/${params.subject}/${params.skillId}/${params.stage || 1}`;
  if (screen === "lessonResult")
    return `#/lesson/${params.subject}/${params.skillId || "done"}/${params.stage || 1}/done`;
  if (screen === "levelComplete")
    return `#/level-complete/${params.subject || "maths"}/${params.stage || 1}`;
  if (screen === "diagnosticResult")
    return `#/subject/${params.subject || "maths"}`;
  if (screen === "exam")
    return `#/exam/${params.subject}/${params.packStage || 4}/${params.mode || "practice"}`;
  if (screen === "power5") return `#/power5/${params.subject || "maths"}`;
  if (screen === "invest") return "#/invest";
  if (screen === "parent") return "#/parent";
  if (screen === "aiSettings") return "#/aiSettings";
  if (screen === "sync") return "#/sync";
  if (screen === "examResult") {
    return `#/subject/${params.subject || "maths"}`;
  }
  return `#/${screen}`;
}

function cleanupTransientUi() {
  // A left-over "Something's wrong?" overlay would sit over the next screen
  if (typeof closeSomethingWrong === "function") {
    try {
      closeSomethingWrong();
    } catch (_) {
      /* ignore */
    }
  }
  // Drop leftover keyboard listeners from quizzes / Power 5
  if (window.__diagKeyHandler) {
    try {
      window.removeEventListener("keydown", window.__diagKeyHandler);
    } catch (_) {
      /* ignore */
    }
    window.__diagKeyHandler = null;
  }
  if (typeof stopSpeaking === "function") {
    try {
      stopSpeaking();
    } catch (_) {
      /* ignore */
    }
  }
}

function go(screen, params = {}, opts = {}) {
  navLock = true;
  navSeq++;
  stopParentPoll();
  cleanupTransientUi();
  try {
    window.scrollTo(0, 0);
  } catch (_) {
    /* ignore */
  }
  // Time tracking: stop when leaving a child's screens; keep ticking on kid screens
  const kidScreens = {
    dashboard: 1,
    subject: 1,
    diagnostic: 1,
    diagnosticResult: 1,
    lesson: 1,
    lessonResult: 1,
    levelComplete: 1,
    exam: 1,
    examResult: 1,
    power5: 1,
  };
  if (!kidScreens[screen]) {
    if (learningTimeLearnerId) flushLearningTimeTick(true);
    stopLearningTimeTracker(false);
  } else if (state.activeLearner) {
    startLearningTimeTracker(state.activeLearner);
  }
  // Leaving home — cancel any pending home repaint from cloud load
  if (screen !== "home") {
    homePaintGeneration++;
  }
  appEl = getAppEl();
  if (!appEl) {
    console.error("Missing #app element");
    return;
  }
  // If learner data is broken, force home
  if (screen !== "home" && screen !== "parent" && screen !== "sync" && screen !== "aiSettings") {
    if (!state.activeLearner || !LEARNERS[state.activeLearner]) {
      state.activeLearner = null;
      screen = "home";
    } else {
      state.profiles[state.activeLearner] = normalizeProfile(
        state.activeLearner,
        state.profiles[state.activeLearner]
      );
    }
  }
  // Guard deep links with missing params
  if (screen === "lesson" && (!params.subject || !params.skillId)) {
    screen = params.subject ? "subject" : "dashboard";
  }
  if (screen === "subject" && !params.subject) {
    screen = "dashboard";
  }
  if (screen === "diagnostic" && !params.subject) {
    screen = "dashboard";
  }
  if (
    (screen === "exam" || screen === "power5") &&
    params.subject &&
    !SUBJECTS[params.subject]
  ) {
    params.subject = "maths";
  }
  currentScreen = screen;

  // Keep Bella pink for her whole session (hub, lessons, parent, settings).
  // Only the shared home screen goes back to garden green.
  if (screen === "home") {
    applyLearnerTheme(null);
  } else if (state.activeLearner && LEARNERS[state.activeLearner]) {
    applyLearnerTheme(state.activeLearner);
    // Navigating counts as activity (stops idle clock)
    if (learningTimeLearnerId === state.activeLearner) markLearningActivity();
  }

  // Browser history: real places get a hash entry; result screens replace
  // so Back returns to the hub/subject instead of a broken empty result.
  // Opening a lesson plants the subject page underneath so Browser Back
  // always opens #/subject/{id}, not the hub.
  const ephemeral = new Set([
    "diagnosticResult",
    "lessonResult",
    "examResult",
    "levelComplete",
  ]);
  if (!opts.fromHash) {
    const nextHash = hashFor(screen, params);
    try {
      if (screen === "lesson" && params.subject && SUBJECTS[params.subject]) {
        const subjectHash = hashFor("subject", { subject: params.subject });
        if (location.hash !== subjectHash) {
          history.replaceState(
            {
              screen: "subject",
              params: { subject: params.subject },
              labBelow: labBelowHere(),
            },
            "",
            subjectHash
          );
        }
        if (location.hash !== nextHash) {
          history.pushState({ screen, params, labBelow: location.hash }, "", nextHash);
        }
      } else if (ephemeral.has(screen)) {
        history.replaceState({ screen, params, labBelow: labBelowHere() }, "", nextHash);
      } else if (location.hash !== nextHash) {
        history.pushState({ screen, params, labBelow: location.hash }, "", nextHash);
      }
    } catch (_) {
      try {
        location.hash = nextHash;
      } catch (__) {
        /* ignore */
      }
    }
  }

  lastGoHash = location.hash;

  const routes = {
    home: renderHome,
    dashboard: renderDashboard,
    diagnostic: renderDiagnostic,
    diagnosticResult: renderDiagnosticResult,
    lesson: renderLesson,
    lessonResult: renderLessonResult,
    levelComplete: renderLevelComplete,
    exam: renderExam,
    examResult: renderExamResult,
    parent: renderParent,
    subject: renderSubject,
    sync: renderSyncSetup,
    aiSettings: renderAiSettings,
    power5: renderPower5,
    invest: typeof renderInvestCalc === "function" ? renderInvestCalc : renderDashboard,
  };
  const fn = routes[screen];
  try {
    if (fn) fn(params);
  } catch (err) {
    console.error("Screen failed:", screen, err);
    try {
      // Stay with learner if possible — show a simple hub recovery
      if (state.activeLearner && LEARNERS[state.activeLearner]) {
        appEl.innerHTML =
          topbar() +
          `<div class="card" style="margin-top:1rem">
            <h2>Almost there</h2>
            <p class="muted">Couldn’t open that screen. Your progress is still saved.</p>
            <p class="muted" style="font-size:0.8rem">${escapeHtml(String(err.message || err))}</p>
            <button class="btn btn-primary" type="button" id="btnRetryHub">Open hub again</button>
            <button class="btn btn-secondary" type="button" data-go="home">Home</button>
          </div>` +
          siteFooter();
        bindShell();
        const btn = document.getElementById("btnRetryHub");
        if (btn) btn.onclick = () => go("dashboard");
      } else {
        state.activeLearner = null;
        renderHome();
      }
    } catch (err2) {
      showFatalError(err2 || err);
    }
  } finally {
    setTimeout(() => {
      navLock = false;
    }, 50);
  }
}

/** labBelow of the current history entry (kept when we replace it). */
function labBelowHere() {
  try {
    return (history.state && history.state.labBelow) || null;
  } catch (_) {
    return null;
  }
}

/**
 * In-app Back. If the page underneath in browser history is the place this
 * button goes to, step back to it (so in-app Back and browser Back match and
 * history does not pile up). Otherwise open it directly. A fallback timer makes
 * sure the button always does something, even if the browser drops the step.
 */
function goBackTo(screen, params = {}) {
  const target = hashFor(screen, params);
  let below = null;
  try {
    below = history.state && history.state.labBelow;
  } catch (_) {
    below = null;
  }
  if (below && below === target && location.hash !== target) {
    const seq = navSeq;
    try {
      history.back();
    } catch (_) {
      go(screen, params);
      return;
    }
    setTimeout(() => {
      if (navSeq === seq) go(screen, params);
    }, 600);
    return;
  }
  go(screen, params);
}

/** True while the screen that started an async save is still the one showing. */
function stillOnScreen(seq) {
  return seq === navSeq;
}

/** When a new question appears, show it from the top. Without this a phone left
 *  scrolled down by the last question's feedback shows the middle of the next one. */
let lastQuestionKey = "";
function scrollToTopOnNewQuestion(key) {
  if (key === lastQuestionKey) return;
  lastQuestionKey = key;
  try {
    window.scrollTo(0, 0);
  } catch (_) {
    /* ignore */
  }
}

function leaveLessonToSubject(subject, session) {
  if (session && typeof persistQuizSession === "function") persistQuizSession(session);
  liveLesson = null;
  goBackTo("subject", { subject });
}

function onHashNavigation() {
  // Skip only the echo of our own history write (popstate + hashchange both
  // fire for one browser Back). A real move to a different hash is never dropped.
  if (navLock && location.hash === lastGoHash) return;
  const { screen, params } = parseHashRoute();
  const leavingLesson =
    currentScreen === "lesson" || currentScreen === "lessonResult";
  const lessonSub =
    (liveLesson && liveLesson.session && liveLesson.session.subject) ||
    lastLessonSubject ||
    null;
  // Resume the same in-progress quiz if the hash still points at it.
  // If they navigated away (hub, another lesson), persist and let them leave —
  // trapping every hash change on set 1 felt like the course never moved on.
  if (
    liveLesson &&
    liveLesson.session &&
    !liveLesson.session.finished &&
    typeof liveLesson.paint === "function"
  ) {
    const sess = liveLesson.session;
    const sameLesson =
      screen === "lesson" &&
      params.subject === sess.subject &&
      params.skillId === sess.skillId &&
      Number(params.stage || 1) === Number(sess.stage || 1);
    if (sameLesson) {
      liveLesson.paint();
      return;
    }
    if (typeof persistQuizSession === "function") persistQuizSession(sess);
    liveLesson = null;
  }
  // Only keep a live diagnostic if the hash is still that placement test.
  if (liveDiag && !liveDiag.finished && typeof liveDiag.paint === "function") {
    const sameDiag =
      screen === "diagnostic" &&
      liveDiag.key === `${state.activeLearner}:${params.subject}`;
    if (sameDiag) {
      liveDiag.paint();
      return;
    }
    if (typeof liveDiag.persist === "function") {
      try {
        liveDiag.persist();
      } catch (_) {
        /* ignore */
      }
    }
    liveDiag = null;
  }
  // Browser Back from a lesson / lesson-finished screen → that subject page.
  if (
    leavingLesson &&
    lessonSub &&
    SUBJECTS[lessonSub] &&
    screen !== "lesson" &&
    (screen !== "subject" || params.subject !== lessonSub)
  ) {
    go("subject", { subject: lessonSub });
    return;
  }
  const allowed = new Set([
    "home",
    "dashboard",
    "subject",
    "diagnostic",
    "lesson",
    "exam",
    "power5",
    "invest",
    "parent",
    "sync",
    "aiSettings",
  ]);
  const safeScreen = allowed.has(screen) ? screen : "dashboard";
  // Require learner for deep links except home/parent/settings
  if (
    safeScreen !== "home" &&
    safeScreen !== "parent" &&
    safeScreen !== "sync" &&
    safeScreen !== "aiSettings" &&
    (!state.activeLearner || !LEARNERS[state.activeLearner])
  ) {
    go("home", {}, { fromHash: true });
    return;
  }
  go(safeScreen, params, { fromHash: true });
}

/** Open a kid hub — load cloud first, never get sent back to home by a race */
function applyLearnerTheme(learnerId) {
  try {
    const body = document.body;
    const root = document.documentElement;
    const next = learnerId && LEARNERS[learnerId] ? learnerId : null;

    // Toggle only — never strip all themes first (that flashed garden green)
    for (const id of Object.keys(LEARNERS)) {
      const on = next === id;
      body.classList.toggle(`theme-${id}`, on);
      body.classList.toggle(`theme-learner-${id}`, on);
      root.classList.toggle(`theme-${id}`, on);
      root.classList.toggle(`theme-learner-${id}`, on);
    }
    if (next) {
      body.setAttribute("data-learner", next);
      root.setAttribute("data-learner", next);
    } else {
      body.removeAttribute("data-learner");
      root.removeAttribute("data-learner");
    }

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", next === "bella" ? "#2c1a24" : "#0f1a12");
    }

    // Drive page chrome via CSS variables (no green flash between class swaps)
    if (next === "bella") {
      const pink =
        "radial-gradient(900px 500px at 12% -8%, rgba(183, 110, 132, 0.32), transparent 55%)," +
        "radial-gradient(780px 460px at 98% 8%, rgba(212, 165, 180, 0.18), transparent 50%)," +
        "radial-gradient(680px 400px at 50% 110%, rgba(90, 45, 65, 0.45), transparent 45%)," +
        "linear-gradient(180deg, #3a2430 0%, #2c1a24 42%, #21141c 100%)";
      root.style.setProperty("--page-bg-color", "#2c1a24");
      root.style.setProperty("--page-bg", pink);
      root.style.setProperty(
        "--topbar-bg",
        "linear-gradient(180deg, rgba(44, 26, 36, 0.98) 70%, rgba(44, 26, 36, 0.92))"
      );
      root.style.setProperty("background-color", "#2c1a24", "important");
      body.style.setProperty("background-color", "#2c1a24", "important");
    } else {
      root.style.removeProperty("--page-bg-color");
      root.style.removeProperty("--page-bg");
      root.style.removeProperty("--topbar-bg");
      root.style.removeProperty("background-color");
      body.style.removeProperty("background-color");
    }
  } catch (_) {
    /* ignore */
  }
}

function bellaThemeChip() {
  return `<span class="rb-theme-chip">Black horse · mini poodles</span>`;
}

async function openLearnerHub(learnerId) {
  if (!LEARNERS[learnerId]) return;
  homePaintGeneration++; // cancel home repaint
  state.activeLearner = learnerId;
  applyLearnerTheme(learnerId);

  // Ensure profile shell exists
  state.profiles[learnerId] = normalizeProfile(
    learnerId,
    state.profiles[learnerId]
  );

  try {
    ensureCloudEnabled();
    await refreshFromCloud({ silent: true });
  } catch (e) {
    console.warn("openLearnerHub cloud", e);
  }

  state.profiles[learnerId] = normalizeProfile(
    learnerId,
    state.profiles[learnerId]
  );

  // Persist selection locally (don't block hub on cloud)
  try {
    saveState(state);
  } catch (_) {
    /* ignore */
  }

  // Push quietly in background — never block opening hub
  save({ quiet: true, learnerId }).catch(() => {});

  // Start counting time on the Learning Lab for this child
  startLearningTimeTracker(learnerId);

  // Instant hub — never wait on network for the kid's first paint
  go("dashboard");
}

/** Prefetch next teach module so the next lesson feels instant */
function prefetchNextLesson(profile, subject) {
  try {
    if (typeof getTeachModule !== "function") return;
    const stage = getActiveStage(profile, subject);
    const next = nextLesson(profile, subject, stage);
    if (!next) return;
    // Warm the module into memory (getTeachModule is sync but warms caches)
    getTeachModule(subject, next, stage, profile.id);
  } catch (_) {
    /* ignore */
  }
}

function showFatalError(err) {
  const el = getAppEl();
  if (!el) return;
  const msg = String(err && err.message ? err.message : err || "Unknown error");
  el.innerHTML =
    '<div style="padding:2rem;font-family:system-ui;max-width:32rem;margin:2rem auto;color:#f7f1e3;background:#2a3d30;border-radius:16px">' +
    "<h1 style=\"margin-top:0\">Rawson Learning Lab</h1>" +
    "<p>Something went wrong loading the app.</p>" +
    '<p style="font-size:0.85rem;opacity:0.8">' +
    msg.replace(/</g, "&lt;") +
    "</p>" +
    '<p><a href="./" style="color:#a5d6a7">Reload clean link</a></p>' +
    '<p style="margin-top:1rem">' +
    '<a href="?reset=1" id="btnResetLocal" ' +
    'style="display:inline-block;padding:0.75rem 1rem;border-radius:10px;background:#43a047;color:#fff;font-weight:700;text-decoration:none">' +
    "Reset local data &amp; reload</a></p>" +
    '<p style="font-size:0.8rem;opacity:0.7;margin-top:1rem">Your exam scores are still in the family cloud and will reload after reset.</p>' +
    "</div>";
  // Inline-safe: also clear storage when link is clicked (in case query handling fails)
  const btn = document.getElementById("btnResetLocal");
  if (btn) {
    btn.onclick = function (e) {
      e.preventDefault();
      try {
        localStorage.removeItem("rawson-learning-lab-v1");
        localStorage.removeItem("rawson-learning-sync-config-v1");
      } catch (_) {
        /* ignore */
      }
      const path = window.location.pathname || "/";
      window.location.href = path + "?reset=1&t=" + Date.now();
    };
  }
}

// —— Shell helpers ——

/**
 * Always-visible Daily · Weekly · Monthly goals strip for the active learner.
 * Shows mini bars + ✅ when each goal is hit (badges unlock too).
 */
function goalsBarHtml(p) {
  if (!p || typeof allGoalsProgress !== "function") return "";
  // Quietly grant badges if goals already met (no confetti spam on every paint)
  try {
    const g0 = allGoalsProgress(p);
    let granted = false;
    if (g0.daily.met && unlockBadge(p, "daily_goal")) granted = true;
    if (g0.week.met && unlockBadge(p, "weekly_goal")) granted = true;
    if (g0.month.met && unlockBadge(p, "monthly_goal")) granted = true;
    if (g0.allMet && unlockBadge(p, "goal_triple")) granted = true;
    if (granted) save({ quiet: true }).catch(() => {});
  } catch (_) {
    /* ignore */
  }
  const g = allGoalsProgress(p);
  const hasDailyBadge = (p.badges || []).includes("daily_goal");
  const hasWeekBadge = (p.badges || []).includes("weekly_goal");
  const hasMonthBadge = (p.badges || []).includes("monthly_goal");
  const hasTriple = (p.badges || []).includes("goal_triple");

  function chip(key, emoji, label, part, badgeEarned) {
    const met = part.met;
    const title = met
      ? `${label} goal hit! ${part.done}/${part.goal}`
      : `${label}: ${part.done} of ${part.goal} activities`;
    return `
      <div class="goal-chip goal-${key} ${met ? "is-met" : ""}" title="${escapeHtml(title)}" role="status">
        <span class="goal-chip-top">
          <span class="goal-chip-emoji">${met ? "✅" : emoji}</span>
          <span class="goal-chip-name">${escapeHtml(label)}</span>
          ${badgeEarned ? `<span class="goal-chip-badge" title="Badge earned">🏅</span>` : ""}
        </span>
        <span class="goal-chip-nums"><strong>${part.done}</strong><span class="goal-slash">/</span>${part.goal}</span>
        <span class="goal-chip-bar" aria-hidden="true"><i style="width:${part.pct}%"></i></span>
      </div>`;
  }

  return `
    <div class="goals-bar" aria-label="Daily, weekly and monthly goals">
      ${chip("day", "☀️", "Today", g.daily, hasDailyBadge && g.daily.met)}
      ${chip("week", "📅", "Week", g.week, hasWeekBadge && g.week.met)}
      ${chip("month", "🌙", "Month", g.month, hasMonthBadge && g.month.met)}
      ${
        /* Only show Triple chip when all three are currently met (not a past badge alone) */
        g.allMet
          ? `<div class="goal-chip goal-triple is-met" title="Daily + weekly + monthly all hit!${
              hasTriple ? " Badge earned." : ""
            }">
              <span class="goal-chip-top">
                <span class="goal-chip-emoji">🎯</span>
                <span class="goal-chip-name">Triple</span>
                ${hasTriple ? `<span class="goal-chip-badge">🏅</span>` : ""}
              </span>
              <span class="goal-chip-nums"><strong>All hit!</strong></span>
            </div>`
          : ""
      }
    </div>`;
}

function topbar(extraRight = "") {
  const L = state.activeLearner ? learner() : null;
  const p = L ? profile() : null;
  return `
    <header class="topbar">
      <div class="topbar-main">
        <div class="logo" role="button" tabindex="0" data-go="home" title="Rawson Learning Lab">
          <img class="logo-mark" src="assets/logo.svg" width="40" height="40" alt="" />
          <div class="logo-text">
            <h1>Rawson Learning Lab</h1>
            <p>AI tutors</p>
          </div>
        </div>
        <div class="pill-row">
          ${
            L
              ? `<span class="pill">${L.emoji} <strong>${escapeHtml(
                  L.name
                )}</strong></span>
                 <span class="pill">Lv <strong>${p.level}</strong></span>
                 <span class="pill">🔥 <strong>${p.streak || 0}</strong></span>
                 <span class="pill" id="liveTimePill">⏱ …</span>
                 <button class="btn btn-ghost" data-go="dashboard" type="button">Hub</button>
                 <button class="btn btn-ghost" data-switch type="button">Switch</button>`
              : ""
          }
          ${extraRight}
        </div>
      </div>
      ${L && p ? goalsBarHtml(p) : ""}
    </header>`;
}

function siteFooter() {
  return `
    <footer class="site-powered">
      <span class="powered-label">Powered via</span>
      <span class="powered-brands">
        <a id="linkGrok"
           class="brand-chip brand-grok"
           href="https://grok.com/"
           target="_blank"
           rel="noopener noreferrer"
           title="Open Grok by xAI — grok.com">
          <img class="brand-grok-mark" src="assets/grok-mark.svg?v=63" alt="" width="28" height="28" draggable="false" />
          <span class="brand-grok-text">Grok</span>
        </a>
        <span class="powered-amp">&amp;</span>
        <img class="powered-logo powered-rawson" src="assets/rawson-labs-logo.svg?v=63" alt="Rawson Labs" height="52" width="200" />
      </span>
    </footer>`;
}

function bindShell() {
  appEl = getAppEl();
  if (!appEl || typeof appEl.querySelectorAll !== "function") return;
  if (!appEl.dataset.diffBound) {
    appEl.dataset.diffBound = "1";
    appEl.addEventListener("click", (e) => {
      const btn = e.target.closest && e.target.closest("[data-set-diff]");
      if (!btn) return;
      const parts = String(btn.dataset.setDiff || "").split(":");
      if (parts.length !== 3) return;
      applyDifficultyChoice(parts[0], parts[1], parts[2]);
    });
  }
  appEl.querySelectorAll("[data-go]").forEach((el) => {
    el.addEventListener("click", () => go(el.dataset.go));
    // Keyboard activation for logo / role=button shells
    if (el.getAttribute("role") === "button" || el.tabIndex >= 0) {
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          go(el.dataset.go);
        }
      });
    }
  });
  const sw = appEl.querySelector("[data-switch]");
  if (sw) {
    sw.addEventListener("click", () => {
      flushLearningTimeTick(true);
      stopLearningTimeTracker(false);
      state.activeLearner = null;
      applyLearnerTheme(null);
      save({ quiet: true }).catch(function () {});
      go("home");
    });
  }
  updateLiveTimePill();
  // External brand links (Grok) — never swallowed by SPA handlers
  appEl.querySelectorAll("a.brand-grok, a[href^='http']").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.stopPropagation();
      const url = a.getAttribute("href");
      if (!url || !/^https?:\/\//i.test(url)) return;
      // Force navigation in a new tab even if something blocks default
      e.preventDefault();
      const win = window.open(url, "_blank", "noopener,noreferrer");
      if (!win) {
        // Popup blocked — fall back to same-tab navigation
        window.location.href = url;
      }
    });
  });
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Build context + open AI learning window for a question */
function learnAboutButtonHtml() {
  return `<button type="button" class="btn-learn-about" id="btnLearnAbout">📖 Learn about this subject</button>`;
}

function idkButtonHtml() {
  return `<button type="button" class="btn btn-idk" id="btnIdk" title="It's OK — we'll make the next questions easier">I don't know</button>`;
}

function reportButtonHtml() {
  return typeof somethingWrongButtonHtml === "function" ? somethingWrongButtonHtml() : "";
}

function nudgePickAnswer() {
  const fb = document.getElementById("feedback");
  if (fb) {
    fb.className = "feedback bad";
    fb.textContent =
      "Pick or type an answer first. If you are stuck, tap Something's wrong?";
  }
}

/**
 * After an answer the child stays on the result until they press Next, so they
 * can read whether it was right. (It used to auto-skip after 1.6 seconds.)
 */
function scheduleAutoNext(btn) {
  if (window.__autoNextTimer) {
    clearTimeout(window.__autoNextTimer);
    window.__autoNextTimer = null;
  }
  try {
    if (btn && document.body.contains(btn)) btn.focus({ preventScroll: true });
  } catch (_) {
    /* ignore */
  }
}

/** Clear right / wrong message: tick + "Correct!" or cross + "Not quite" + the answer. */
function answerFeedbackHtml(q, ok, opts = {}) {
  const explain = q && q.explain ? escapeHtml(q.explain) : "";
  if (opts.idk) {
    const right = typeof prevQAnswerText === "function" ? prevQAnswerText(q || {}, q && q.answer) : "";
    return `<span class="fb-mark fb-bad" aria-hidden="true">✗</span> <strong>That's OK.</strong>${
      right ? ` The answer is <strong class="fb-answer">${escapeHtml(right)}</strong>.` : ""
    }${opts.lead ? " " + opts.lead : ""}${explain ? `<span class="fb-explain">${explain}</span>` : ""}`;
  }
  if (ok) {
    return `<span class="fb-mark fb-good" aria-hidden="true">✓</span> <strong>Correct!</strong>${
      opts.extra || ""
    }${explain ? `<span class="fb-explain">${explain}</span>` : ""}`;
  }
  const right = typeof prevQAnswerText === "function" ? prevQAnswerText(q || {}, q && q.answer) : "";
  return `<span class="fb-mark fb-bad" aria-hidden="true">✗</span> <strong>Not quite.</strong>${
    right ? ` The answer is <strong class="fb-answer">${escapeHtml(right)}</strong>.` : ""
  }${explain ? `<span class="fb-explain">${explain}</span>` : ""}`;
}

/* —— Previous question (look back only) ——
 * Lets a child see the question before this one, with the answer they gave.
 * Read-only: it never re-scores, never awards XP, never touches streaks,
 * saved progress or spaced-review dates. */
function prevQEntry(q, a) {
  if (!q) return null;
  const given = a ? a.answer : null;
  return {
    q: q.q || q.prompt || "",
    passage: q.passage || "",
    type: q.type,
    options: Array.isArray(q.options) ? q.options.slice() : null,
    answer: q.answer,
    explain: q.explain || "",
    given,
    ok: a && a.ok != null ? !!a.ok : null,
    dontKnow: !!(a && (a.dontKnow || given === "__idk__" || (q.type === "multi" && Number(given) === -1))),
    skipped: !!(a && a.skipped),
  };
}

function logAnsweredQuestion(session, q, given, ok, dontKnow) {
  if (!session || !q) return;
  if (!Array.isArray(session.answerLog)) session.answerLog = [];
  session.answerLog.push(prevQEntry(q, { answer: given, ok, dontKnow }));
  if (session.answerLog.length > 40) session.answerLog.shift();
}

function prevQAnswerText(e, value) {
  if (value == null || value === "") return "";
  if (e.type === "multi" && e.options) {
    const i = Number(value);
    return Number.isInteger(i) && e.options[i] != null ? String(e.options[i]) : "";
  }
  if (Array.isArray(value)) return String(value[0] == null ? "" : value[0]);
  return String(value);
}

function prevQuestionPanelHtml(e) {
  let yours;
  if (e.skipped) yours = "Skipped";
  else if (e.dontKnow) yours = "I don't know";
  else yours = prevQAnswerText(e, e.given) || "No answer";
  const right = prevQAnswerText(e, e.answer);
  const mark = e.skipped || e.ok == null ? "" : e.ok ? " ✓" : " ✗";
  return `
    <p class="prev-q-label">Previous question</p>
    ${e.passage ? `<blockquote class="muted prev-q-passage">${escapeHtml(e.passage)}</blockquote>` : ""}
    <p class="prev-q-text"><strong>${escapeHtml(e.q)}</strong></p>
    <p class="prev-q-line ${e.ok ? "is-right" : e.ok === false ? "is-wrong" : ""}">Your answer: <strong>${escapeHtml(yours)}</strong>${mark}</p>
    ${right && !e.ok ? `<p class="prev-q-line">Answer: <strong>${escapeHtml(right)}</strong></p>` : ""}
    ${e.explain ? `<p class="muted prev-q-explain">${escapeHtml(e.explain)}</p>` : ""}
    <button type="button" class="btn btn-secondary" id="btnPrevQClose">Back to this question</button>`;
}

/**
 * Adds "← Previous question" to the question's button row.
 * getPrev() returns the entry to show, or null on the first question.
 */
function attachPrevQuestion(getPrev) {
  const anchor = document.getElementById("btnCheck") || document.getElementById("btnNext");
  const row = anchor && anchor.parentElement;
  if (!row || document.getElementById("btnPrevQ")) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn btn-ghost btn-prev-q";
  btn.id = "btnPrevQ";
  btn.textContent = "← Previous question";
  const first = !getPrev();
  if (first) {
    btn.disabled = true;
    btn.title = "This is the first question";
    btn.setAttribute("aria-disabled", "true");
  }
  row.insertBefore(btn, row.firstChild);
  const box = document.createElement("div");
  box.className = "prev-q-box";
  box.id = "prevQBox";
  box.hidden = true;
  box.setAttribute("aria-live", "polite");
  row.parentNode.insertBefore(box, row.nextSibling);
  const close = () => {
    box.hidden = true;
    box.innerHTML = "";
    btn.textContent = "← Previous question";
  };
  btn.addEventListener("click", () => {
    if (!box.hidden) return close();
    const e = getPrev();
    if (!e) return;
    // Looking back should not be cut short by the auto "Next"
    if (window.__autoNextTimer) {
      clearTimeout(window.__autoNextTimer);
      window.__autoNextTimer = null;
    }
    box.innerHTML = prevQuestionPanelHtml(e);
    box.hidden = false;
    btn.textContent = "Hide previous question";
    box.querySelector("#btnPrevQClose")?.addEventListener("click", close);
  });
}

function reportLearnerName() {
  try {
    const L = state.activeLearner ? learner() : null;
    return (L && (L.fullName || L.name)) || "";
  } catch (_) {
    return "";
  }
}

function bindReport(ctx) {
  if (typeof bindSomethingWrong !== "function") return;
  bindSomethingWrong(appEl, {
    learnerName: reportLearnerName(),
    section: "",
    lesson: "",
    stage: "",
    screen: "",
    question: "",
    ...ctx,
  });
}

function difficultyCardHtml(learnerId, subject) {
  if (!CORE_SUBJECTS.includes(subject) || !LEARNERS[learnerId]) return "";
  const L = LEARNERS[learnerId];
  const p = state.profiles[learnerId];
  const choice =
    p && typeof ensureAdaptSubject === "function" ? ensureAdaptSubject(p, subject).choice : "";
  const note = typeof difficultyNote === "function" ? difficultyNote(choice) : "";
  const buttons = [
    ["easier", "Easier"],
    ["right", "Just right"],
    ["harder", "A bit harder"],
  ]
    .map(([id, label]) => {
      const on = choice === id;
      return `<button type="button" class="diff-pick${on ? " is-on" : ""}" data-set-diff="${learnerId}:${subject}:${id}" aria-pressed="${
        on ? "true" : "false"
      }">${label}</button>`;
    })
    .join("");
  return `<div class="card diff-card mb-2">
      <h3 class="diff-title">How hard are the questions?</h3>
      <p class="muted diff-who">Age ${L.age} · ${escapeHtml(L.yearGroup)}. Every lesson starts easy, then climbs.</p>
      <div class="diff-picks" role="group" aria-label="Question difficulty for ${escapeHtml(L.name)} ${escapeHtml(
        SUBJECTS[subject].name
      )}">${buttons}</div>
      <p class="muted diff-note" data-diff-note="${learnerId}:${subject}">${escapeHtml(note)}</p>
    </div>`;
}

function applyDifficultyChoice(learnerId, subject, choice) {
  const p = state.profiles[learnerId];
  if (!p || typeof setDifficultyChoice !== "function") return;
  setDifficultyChoice(p, subject, choice);
  save({ quiet: true }).catch(function () {});
  const note = typeof difficultyNote === "function" ? difficultyNote(choice) : "";
  document.querySelectorAll("[data-set-diff]").forEach((btn) => {
    const parts = String(btn.dataset.setDiff || "").split(":");
    if (parts[0] !== learnerId || parts[1] !== subject) return;
    const on = parts[2] === choice;
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  document.querySelectorAll(`[data-diff-note="${learnerId}:${subject}"]`).forEach((el) => {
    el.textContent = note;
  });
  if (typeof showSavedToast === "function") showSavedToast("Difficulty saved");
}

function adaptHintHtml(subject) {
  try {
    const p = profile();
    if (!p || !subject || typeof getAdaptLevel !== "function") return "";
    const level = getAdaptLevel(p, subject);
    const label =
      typeof adaptLevelLabel === "function" ? adaptLevelLabel(level) : "";
    if (!label || level === 0) return "";
    return `<p class="adapt-hint muted">Difficulty: <strong>${escapeHtml(
      label
    )}</strong></p>`;
  } catch (_) {
    return "";
  }
}

function bindLearnAbout(btn, payload) {
  if (!btn) return;
  btn.onclick = () => {
    const L = state.activeLearner ? learner() : null;
    openLearnAboutSubject({
      ...payload,
      learnerId: state.activeLearner || null,
      learnerName: L?.fullName || L?.name || "",
      age: L?.age,
      yearGroup: L?.yearGroup,
    });
  };
}

function questionLearnPayload(subject, skillId, q) {
  return {
    subject,
    subjectName: SUBJECTS[subject]?.name || subject,
    skillId: skillId || q.skill || "",
    skillName:
      (skillId && SKILLS[subject]?.[skillId]?.name) ||
      (q.skill && SKILLS[subject]?.[q.skill]?.name) ||
      "This topic",
    question: q.q,
    passage: q.passage || "",
    type: q.type,
    options: q.options || null,
    explain: q.explain || "",
  };
}

// —— HOME ——
function recentScoresSummary(id) {
  const p = state.profiles[id] || defaultProfile(id);
  const L = LEARNERS[id];
  const subjects = (
    typeof subjectsForLearner === "function"
      ? subjectsForLearner(id)
      : CORE_SUBJECTS
  ).map((sub) => {
    const d = p.diagnostics?.[sub];
    const prog = subjectProgressSummary(p, sub);
    return {
      sub,
      name: SUBJECTS[sub].name,
      emoji: SUBJECTS[sub].emoji,
      test: d?.completed ? d.score : null,
      level: prog.overall,
      stageName: prog.stageName,
      stageEmoji: prog.stageEmoji,
      stagePct: prog.stagePct,
      stageLessonDone: prog.stageLessonDone,
      stageLessonTotal: prog.stageLessonTotal,
      pathwayPct: prog.pathwayPct,
      statusLabel: prog.statusLabel,
      started: prog.started,
      date: d?.date || null,
    };
  });
  const recentLessons = (p.lessonHistory || []).slice(-3).reverse();
  const lastLesson = recentLessons[0] || null;
  const avgTest = subjects.filter((s) => s.test != null);
  const avg =
    avgTest.length > 0
      ? Math.round(avgTest.reduce((a, s) => a + s.test, 0) / avgTest.length)
      : null;

  return { p, L, subjects, recentLessons, lastLesson, avg };
}

function scoreBoardCard(id) {
  const { p, L, subjects, lastLesson, avg } = recentScoresSummary(id);
  const bars = subjects
    .map((s) => {
      const pct = s.started ? s.stagePct : 0;
      const label = !s.started
        ? "Not started"
        : `${s.stageEmoji} ${s.stageName} · ${s.stageLessonDone || 0} of ${
            s.stageLessonTotal || 0
          }`;
      return `
        <div class="home-score-row">
          <span>${s.emoji} ${s.name}</span>
          <div class="home-score-bar"><i style="width:${
            s.started ? Math.max(pct, pct === 0 ? 3 : 0) : 0
          }%"></i></div>
          <strong title="${escapeHtml(s.statusLabel)}">${escapeHtml(label)}</strong>
        </div>`;
    })
    .join("");

  const lastLine = lastLesson
    ? `Last lesson: ${SUBJECTS[lastLesson.subject]?.name || lastLesson.subject} · ${
        lastLesson.score
      }% · ${lastLesson.date || ""}`
    : "No lessons completed yet";
  const themeArt = illustFor("welcome", id);

  return `
    <article class="card home-score-card ${L.theme}">
      <img class="home-score-art" src="${themeArt.src}" alt="${escapeHtml(themeArt.alt)}" />
      <div class="home-score-head">
        <div class="avatar mini">${L.emoji}</div>
        <div>
          <h3>${escapeHtml(L.fullName)}</h3>
          <p class="muted">Age ${L.age} · Lv ${p.level} · ${p.xp} XP · ★ ${
            ensureTimeBonus(p).points
          } Time Bonus · 🔥 ${p.streak || 0}</p>
          ${id === "bella" ? bellaThemeChip() : `<span class="rb-theme-chip" style="background:rgba(109,191,138,0.2);border-color:rgba(109,191,138,0.35)">${escapeHtml(L.themeLabel)}</span>`}
        </div>
        <div class="home-avg">
          <span class="home-avg-num">${avg != null ? avg + "%" : "—"}</span>
          <span class="muted">avg test</span>
        </div>
      </div>
      <div class="home-score-bars">${bars}</div>
      ${learningTimeBoardHtml(id)}
      <p class="home-last muted">${escapeHtml(lastLine)}</p>
      <button class="btn ${id === "bella" ? "btn-bella" : "btn-primary"} btn-block mt-1" type="button" data-pick="${id}">
        Open ${escapeHtml(L.name)}'s hub →
      </button>
    </article>`;
}

function renderHome() {
  const myGen = ++homePaintGeneration;
  if (learningTimeLearnerId) flushLearningTimeTick(true);
  stopLearningTimeTracker(false);
  state.activeLearner = null; // home = no kid selected
  applyLearnerTheme(null);

  const paint = () => {
    // Don't stomp on George's hub if user already opened it
    if (myGen !== homePaintGeneration) return;
    if (currentScreen !== "home") return;
    if (state.activeLearner) return;

    appEl = getAppEl();
    if (!appEl) return;

    appEl.innerHTML = `
    ${topbar(`<button class="btn btn-ghost" data-go="parent" type="button">Parent zone</button>`)}

    <section class="home-hero">
      <div class="home-hero-media home-hero-split">
        <img src="${illustFor("pick", "bella").src}" alt="${escapeHtml(illustFor("pick", "bella").alt)}" />
        <img src="${illustFor("pick", "george").src}" alt="${escapeHtml(illustFor("pick", "george").alt)}" />
        <div class="home-hero-overlay"></div>
      </div>
      <div class="home-hero-copy">
        <img class="hero-logo" src="assets/logo.svg" width="96" height="96" alt="Rawson Learning Lab" />
        <p class="home-kicker">Rawson Learning Lab</p>
        <h2>Homeschooling with <span class="sparkle">AI tutors</span> — so learning fits around life</h2>
        <p class="lead">Personal paths for <strong>Bella-Rose</strong> &amp; <strong>George</strong> · English, Maths &amp; Science · working towards grades 8–9</p>
        <div class="home-hero-cta">
          <button class="btn btn-primary btn-lg btn-bella" type="button" data-pick="bella">Bella-Rose 🌸</button>
          <button class="btn btn-secondary btn-lg" type="button" data-pick="george">George 🍃</button>
        </div>
      </div>
    </section>

    <section class="home-section">
      <div class="home-theme-row">
        <figure class="home-theme-card bella">
          <img src="${illustFor("pick","bella").src}" alt="${escapeHtml(illustFor("pick","bella").alt)}" />
          <figcaption>Bella-Rose · horses &amp; mini poodles</figcaption>
        </figure>
        <figure class="home-theme-card">
          <img src="${illustFor("pick","george").src}" alt="${escapeHtml(illustFor("pick","george").alt)}" />
          <figcaption>🍃 George</figcaption>
        </figure>
      </div>
      <h2 class="section-title">Recent scores &amp; time on Lab</h2>
      <p class="lead">Scores plus how long each child has been learning — days and times update automatically.</p>
      <div class="grid-2">
        ${scoreBoardCard("bella")}
        ${scoreBoardCard("george")}
      </div>
    </section>

    <section class="home-section">
      <h2 class="section-title">How it works</h2>
      <div class="home-features">
        <article class="card home-feature">
          <img src="${illustFor("teach","bella").src}" alt="" />
          <h3>Placement &amp; practice</h3>
          <p class="muted">Tests find gaps, then lessons teach step by step — not just quizzes.</p>
        </article>
        <article class="card home-feature">
          <img src="${illustFor("welcome","george").src}" alt="" />
          <h3>Coach + Power 5</h3>
          <p class="muted">Your AI coach remembers where you left off. Power 5 is a 5-question blitz to stay sharp in under 90 seconds.</p>
        </article>
        <article class="card home-feature">
          <img src="${illustFor("pathway","george").src}" alt="" />
          <h3>Working towards grades 8–9</h3>
          <p class="muted">Six stages: F → I → S → C → H → 8–9 stretch. Finish every lesson in a level to unlock the next. No grade is promised.</p>
        </article>
      </div>
    </section>

    <div class="parent-bar">
      <button class="btn btn-primary" type="button" data-go="parent">Parent zone</button>
      <button class="btn btn-secondary" type="button" id="btnExport">⬇ Export backup</button>
      <button class="btn btn-secondary" type="button" id="btnImport">⬆ Import backup</button>
      <input type="file" id="importFile" accept="application/json" hidden />
    </div>
    <p class="muted center mt-1" style="font-size:0.8rem">
      Progress saves automatically — kids just open their hub and learn.
    </p>
    ${siteFooter()}
  `;
    bindShell();
    appEl.querySelectorAll("[data-pick]").forEach((el) => {
      el.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const id = el.getAttribute("data-pick");
        openLearnerHub(id);
      });
    });
    const exp = document.getElementById("btnExport");
    if (exp) {
      exp.onclick = () => {
        const blob = new Blob([exportState(state)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `rawson-learning-backup-${todayKey()}.json`;
        a.click();
        URL.revokeObjectURL(a.href);
      };
    }
    const imp = document.getElementById("btnImport");
    const impFile = document.getElementById("importFile");
    if (imp && impFile) {
      imp.onclick = () => impFile.click();
      impFile.onchange = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const text = await file.text();
          state = importState(text);
          for (const id of Object.keys(LEARNERS)) {
            state.profiles[id] = normalizeProfile(id, state.profiles[id]);
          }
          saveState(state);
          alert("Progress imported!");
          go("home");
        } catch {
          alert("Could not import that file.");
        }
      };
    }
  };

  // Paint immediately with local scores, then refresh from cloud and repaint if still on home
  paint();
  ensureCloudEnabled();
  refreshFromCloud({ silent: true })
    .then(() => {
      if (myGen === homePaintGeneration && currentScreen === "home" && !state.activeLearner) {
        paint();
      }
    })
    .catch(() => {});
}

// —— DASHBOARD ——
function renderDashboard() {
  if (!state.activeLearner || !LEARNERS[state.activeLearner]) {
    return go("home");
  }
  // Never bounce to home for missing shell — recreate it
  state.profiles[state.activeLearner] = normalizeProfile(
    state.activeLearner,
    state.profiles[state.activeLearner]
  );
  const L = learner();
  const p = profile();
  if (!L || !p) {
    return go("home");
  }
  const xpInLevel = (p.xp || 0) % 100;
  try {
    syncTimeBonus(p);
  } catch (_) {
    /* ignore */
  }
  const nextAct = findNextAction(p);
  touchTutorVisit(p);
  window.__coachGreetSpoken = false; // allow auto-speak greeting this visit
  save({ quiet: true }).catch(() => {});

  appEl.innerHTML = `
    ${topbar()}
    <div class="welcome-banner ${L.theme} welcome-with-art">
      <img class="welcome-mascot" src="${illustFor("welcome", L.id).src}" alt="${escapeHtml(
    illustFor("welcome", L.id).alt
  )}" width="120" height="120" />
      <div class="welcome-copy">
        <h2>Hey ${escapeHtml(L.name)}! ${L.emoji}</h2>
        <p class="muted" style="margin:0.35rem 0 0">Pick a subject. Start easy. It gets harder as you go.</p>
      </div>
      <div class="xp-ring">
        <div class="lvl">Level ${p.level}</div>
        <div class="xp-bar"><div class="xp-fill" style="width:${xpInLevel}%"></div></div>
        <div class="muted" style="font-size:0.75rem;margin-top:0.25rem">${xpInLevel}/100 XP</div>
      </div>
    </div>

    <div class="card continue-card mb-2">
      <p class="next-step-label">👆 Do this next</p>
      <h3 class="next-step-title" style="margin:0 0 0.5rem">${escapeHtml(
        nextAct?.label || "Open a subject"
      )}</h3>
      <button class="btn btn-primary btn-lg btn-xl" type="button" id="btnContinue" style="max-width:100%">
        ${
          nextAct?.type === "unlock"
            ? "Unlock next level →"
            : nextAct?.type === "power5"
              ? "⚡ Power 5 →"
              : "Let's go →"
        }
      </button>
    </div>

    <div class="grid-3 mb-2">
      ${subjectsForLearner(L.id)
        .map((sub) => subjectDashCard(sub))
        .join("")}
    </div>

    ${coachPanelHtml(p, L, nextAct)}

    <details class="card more-options mb-2">
      <summary>Badges &amp; extra practice</summary>
      <div class="more-options-body">
        <div class="badge-list" style="margin-bottom:1rem">
          ${BADGES.map((b) => {
            const on = p.badges.includes(b.id);
            return `<span class="badge ${on ? "" : "locked"}" title="${escapeHtml(
              b.desc
            )}">${b.emoji} ${escapeHtml(b.name)}</span>`;
          }).join("")}
        </div>
        <div class="quick-actions" role="group" aria-label="Extra practice">
          <button type="button" class="quick-act" id="btnPower5Maths">⚡ Maths</button>
          <button type="button" class="quick-act" id="btnPower5English">⚡ English</button>
          <button type="button" class="quick-act" id="btnPower5Science">⚡ Science</button>
          ${
            L.id === "george"
              ? `<button type="button" class="quick-act" id="btnPower5Fun">🏎️ Karting</button>`
              : `<button type="button" class="quick-act" id="btnPower5Fun">🐴 Horses</button>`
          }
          <button type="button" class="quick-act" id="btnInvestCalc">💰 Money machine</button>
        </div>
      </div>
    </details>
    ${siteFooter()}
  `;
  bindShell();
  bindCoachPanel(p, L, nextAct);
  appEl.querySelectorAll("[data-subject]").forEach((el) => {
    if (el.classList.contains("climb-next")) return;
    el.addEventListener("click", () => go("subject", { subject: el.dataset.subject }));
  });
  appEl.querySelectorAll(".climb-next").forEach((btn) => {
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const subject = btn.dataset.subject;
      const type = btn.dataset.climbType;
      if (type === "diagnostic") return go("diagnostic", { subject });
      if (type === "lesson") {
        return go("lesson", {
          subject,
          skillId: btn.dataset.skill,
          stage: Number(btn.dataset.stage) || 1,
        });
      }
      if (type === "unlock") {
        unlockAndOpenStage(subject, Number(btn.dataset.stage) || 1);
        return;
      }
      go("subject", { subject });
    });
  });
  document.getElementById("btnContinue")?.addEventListener("click", async () => {
    if (!nextAct) return go("home");
    if (nextAct.type === "diagnostic") return go("diagnostic", { subject: nextAct.subject });
    if (nextAct.type === "lesson") {
      return go("lesson", {
        subject: nextAct.subject,
        skillId: nextAct.skillId,
        stage: nextAct.stage,
      });
    }
    if (nextAct.type === "unlock") {
      await unlockAndOpenStage(nextAct.subject, nextAct.stage);
      return;
    }
    if (nextAct.type === "subject") {
      return go("subject", { subject: nextAct.subject });
    }
    if (nextAct.type === "exam") {
      return go("exam", {
        subject: nextAct.subject,
        packStage: nextAct.stage,
        mode: "practice",
      });
    }
    if (nextAct.type === "power5") {
      return go("power5", { subject: nextAct.subject || "maths" });
    }
    go("dashboard");
  });
  document.getElementById("btnPower5Maths")?.addEventListener("click", () =>
    go("power5", { subject: "maths" })
  );
  document.getElementById("btnPower5English")?.addEventListener("click", () =>
    go("power5", { subject: "english" })
  );
  document.getElementById("btnPower5Science")?.addEventListener("click", () =>
    go("power5", { subject: "science" })
  );
  document.getElementById("btnPower5Fun")?.addEventListener("click", () =>
    go("power5", { subject: L.id === "george" ? "karting" : "horses" })
  );
  document.getElementById("btnInvestCalc")?.addEventListener("click", () =>
    go("invest")
  );
}

/**
 * Power 5 — ultra-fast 5-question drill to stay sharp.
 * Instant feedback, XP, confetti, badges. Under 90s = Speed Demon.
 */
function renderPower5({ subject }) {
  if (!state.activeLearner) return go("home");
  subject = subject || "maths";
  if (!SUBJECTS[subject]) subject = "maths";
  const p = profile();
  if (!p) return go("home");
  let qs = [];
  try {
    qs = buildPower5Questions(p, subject) || [];
  } catch (e) {
    console.warn("Power5 bank", e);
    qs = [];
  }
  if (!qs.length) {
    // Soft recover — never trap the kid
    appEl.innerHTML =
      topbar() +
      `<div class="card" style="margin-top:1rem">
        <h2>Power 5 needs a warm-up</h2>
        <p class="muted">Do a short placement test or one lesson first, then come back for the blitz.</p>
        <button class="btn btn-primary" type="button" id="p5GoSub">Open ${SUBJECTS[subject].name}</button>
        <button class="btn btn-secondary" type="button" data-go="dashboard">Hub</button>
      </div>`;
    bindShell();
    document.getElementById("p5GoSub")?.addEventListener("click", () =>
      go("subject", { subject })
    );
    return;
  }

  const answers = {};
  let index = 0;
  let revealed = false;
  let answerVal = null;
  let keyHandler = null;
  let tickId = null;
  const startedAt = Date.now();
  const targetSec =
    typeof power5TargetSeconds === "function" ? power5TargetSeconds() : 90;

  function cleanupP5() {
    if (keyHandler) {
      window.removeEventListener("keydown", keyHandler);
      keyHandler = null;
    }
    if (tickId) {
      clearInterval(tickId);
      tickId = null;
    }
  }

  function paint() {
    scrollToTopOnNewQuestion(`power5:${subject}:${index}`);
    cleanupP5();
    const q = qs[index];
    const pct = Math.round((index / qs.length) * 100);
    const elapsed = Math.round((Date.now() - startedAt) / 1000);
    appEl.innerHTML = `
      ${topbar()}
      <div class="quiz-header">
        <div>
          <div class="q-meta">⚡ Power 5 · ${SUBJECTS[subject].emoji} ${
      SUBJECTS[subject].name
    } · Q${index + 1} of ${qs.length}</div>
          <strong>Keep sharp — short &amp; sweet · keys 1–4 select</strong>
        </div>
        <div style="display:flex;align-items:center;gap:0.65rem">
          <div class="power5-timer muted" id="p5Timer" title="Target under ${targetSec}s">${elapsed}s</div>
          <div class="progress-track" style="max-width:140px"><span style="width:${pct}%"></span></div>
        </div>
      </div>
      <div class="card question-card power5-card">
        ${
          q.passage
            ? `<blockquote class="passage">${escapeHtml(q.passage)}</blockquote>`
            : ""
        }
        <h3 class="teach-heading">${escapeHtml(q.q)}</h3>
        <div id="qBody"></div>
        ${adaptHintHtml(subject)}
        <div id="feedback"></div>
        <div class="mt-2" style="display:flex;gap:0.5rem;flex-wrap:wrap">
          <button class="btn btn-primary" type="button" id="btnCheck">Check</button>
          ${idkButtonHtml()}
          <button class="btn btn-ok" type="button" id="btnNext" style="display:none">Next →</button>
        </div>
        ${reportButtonHtml()}
      </div>
      <button class="btn btn-ghost mt-1" type="button" id="btnExitP5">Exit</button>
    `;
    bindShell();
    attachPrevQuestion(() => (index > 0 ? prevQEntry(qs[index - 1], answers[index - 1]) : null));
    document.getElementById("btnExitP5").onclick = () => {
      cleanupP5();
      goBackTo("dashboard");
    };
    bindReport({
      section: SUBJECTS[subject].name,
      lesson: "Power 5",
      screen: "Question",
      question: q.q,
      onSkip: () => {
        if (revealed) {
          document.getElementById("btnNext")?.click();
          return;
        }
        answers[index] = { ok: false, skipped: true, answer: null };
        if (index + 1 >= qs.length) {
          cleanupP5();
          finishP5();
        } else {
          index++;
          paint();
        }
      },
    });
    answerVal = null;
    revealed = false;

    tickId = setInterval(() => {
      const el = document.getElementById("p5Timer");
      if (!el || !document.body.contains(el)) {
        clearInterval(tickId);
        tickId = null;
        return;
      }
      el.textContent = Math.round((Date.now() - startedAt) / 1000) + "s";
    }, 500);

    const body = document.getElementById("qBody");
    if (q.type === "multi") {
      body.innerHTML = `<div class="options">${q.options
        .map(
          (opt, i) =>
            `<button type="button" class="option" data-i="${i}"><span class="opt-key">${
              i + 1
            }</span> ${escapeHtml(opt)}</button>`
        )
        .join("")}</div>`;
      body.querySelectorAll(".option").forEach((btn) => {
        btn.onclick = () => {
          if (revealed) return;
          body.querySelectorAll(".option").forEach((b) => b.classList.remove("selected"));
          btn.classList.add("selected");
          answerVal = Number(btn.dataset.i);
        };
      });
      keyHandler = (e) => {
        if (revealed) return;
        if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA"))
          return;
        const n = Number(e.key);
        if (n >= 1 && n <= (q.options?.length || 0)) {
          const btn = body.querySelector(`.option[data-i="${n - 1}"]`);
          if (btn) btn.click();
        }
        if (e.key === "Enter") document.getElementById("btnCheck")?.click();
      };
      window.addEventListener("keydown", keyHandler);
    } else {
      body.innerHTML = `<input class="input-answer" id="typedAns" placeholder="Type your answer…" autocomplete="off" />`;
      const input = document.getElementById("typedAns");
      input.focus();
      input.oninput = () => {
        answerVal = input.value;
      };
      input.onkeydown = (e) => {
        if (e.key === "Enter") document.getElementById("btnCheck")?.click();
      };
    }

    function revealP5(ok, fromIdk) {
      revealed = true;
      answers[index] = { ok, answer: fromIdk ? null : answerVal, dontKnow: !!fromIdk };
      try {
        recordAdaptResult(
          profile(),
          subject,
          fromIdk ? "dontKnow" : ok ? "correct" : "wrong"
        );
        if (typeof journeyNoteAnswer === "function") {
          journeyNoteAnswer(profile(), subject, q, !fromIdk && !!ok);
        }
      } catch (_) {
        /* ignore */
      }
      const fb = document.getElementById("feedback");
      fb.className = `feedback ${ok ? "good" : "bad"}`;
      fb.innerHTML = answerFeedbackHtml(q, ok, {
        idk: !!fromIdk,
        lead: "We'll ease the next ones.",
      });
      if (q.type === "multi") {
        body.querySelectorAll(".option").forEach((btn) => {
          const i = Number(btn.dataset.i);
          if (i === q.answer) btn.classList.add("correct");
          if (!fromIdk && i === answerVal && !ok) btn.classList.add("wrong");
          btn.disabled = true;
        });
      }
      document.getElementById("btnCheck").disabled = true;
      const idk = document.getElementById("btnIdk");
      if (idk) idk.disabled = true;
      const nextBtn = document.getElementById("btnNext");
      nextBtn.style.display = "inline-flex";
      nextBtn.focus();
      nextBtn.onclick = async () => {
        if (index + 1 >= qs.length) {
          cleanupP5();
          await finishP5();
        } else {
          index++;
          paint();
        }
      };
      if (ok && !fromIdk) {
        scheduleAutoNext(nextBtn);
      }
    }

    document.getElementById("btnIdk").onclick = () => {
      if (revealed) return;
      revealP5(false, true);
    };

    document.getElementById("btnCheck").onclick = () => {
      if (revealed) return;
      if (answerVal === null || answerVal === "") {
        nudgePickAnswer();
        return;
      }
      revealP5(checkAnswer(q, answerVal), false);
    };
  }

  async function finishP5() {
    const finishSeq = navSeq;
    const scored = Object.values(answers).filter((a) => a && !a.skipped);
    const correct = scored.filter((a) => a.ok).length;
    const total = scored.length;
    const scorePct = total ? Math.round((correct / total) * 100) : 0;
    const elapsedSec = Math.round((Date.now() - startedAt) / 1000);
    const prof = profile();
    updateStreak(prof);
    recordDailyActivity(prof, "exam");
    if (typeof bumpWeekMonth === "function") bumpWeekMonth(prof);
    if (typeof ensureTutorMemory === "function") {
      ensureTutorMemory(prof).lastSubject = subject;
    }
    awardXp(
      prof,
      25 + Math.round(scorePct / 4) + (scorePct === 100 ? 15 : 0),
      { subject, perfect: scorePct === 100 }
    );
    try {
      logProgress(prof, {
        subject,
        kind: "power5",
        score: scorePct,
      });
      retailorRemainingPath(prof, subject, getActiveStage(prof, subject) || 1);
    } catch (_) {
      /* ignore */
    }
    unlockBadge(prof, "power_blitz");
    if (scorePct === 100) unlockBadge(prof, "power_perfect");
    if (elapsedSec <= targetSec && scorePct >= 60) unlockBadge(prof, "speed_demon");
    if ((prof.streak || 0) >= 7) unlockBadge(prof, "streak_7");
    if (!prof.examHistory) prof.examHistory = [];
    prof.examHistory.push({
      subject,
      packStage: 0,
      score: scorePct,
      correct,
      total,
      date: todayKey(),
      mode: "power5",
      elapsedSec,
    });
    try {
      await save({ quiet: false });
    } catch (e) {
      console.error(e);
    }
    // Saved. Don't paint the result over a screen the child already moved to.
    if (!stillOnScreen(finishSeq)) return;
    if (scorePct >= 80) {
      if (typeof fireConfetti === "function") fireConfetti();
    }
    const speedNote =
      elapsedSec <= targetSec
        ? ` · 🏎️ ${elapsedSec}s — under ${targetSec}s!`
        : ` · ${elapsedSec}s`;
    appEl.innerHTML = `
      ${topbar()}
      <div class="card score-hero celebrate mb-2 score-hero-art">
        <img class="score-illust" src="${illustFor(
          scorePct >= 80 ? "celebrate" : "welcome"
        ).src}" alt="" />
        <div class="q-meta">⚡ Power 5 complete${speedNote}</div>
        <h2 style="font-family:var(--display);margin:0.5rem 0">${
          SUBJECTS[subject].emoji
        } ${SUBJECTS[subject].name}</h2>
        <div class="score-big">${scorePct}%</div>
        <p>${correct}/${total} correct · +XP earned!</p>
        <p class="muted">${escapeHtml(randomEncouragement())}</p>
      </div>
      <div style="display:flex;gap:0.6rem;flex-wrap:wrap">
        <button class="btn btn-primary" type="button" id="p5Again">Another Power 5 →</button>
        <button class="btn btn-secondary" type="button" id="p5Subject">Open ${
          SUBJECTS[subject].name
        }</button>
        <button class="btn btn-ghost" type="button" data-go="dashboard">Hub</button>
      </div>
    `;
    bindShell();
    document.getElementById("p5Again").onclick = () => go("power5", { subject });
    document.getElementById("p5Subject").onclick = () => go("subject", { subject });
  }

  paint();
}

function subjectDashCard(subject) {
  const S = SUBJECTS[subject];
  const p = profile();
  if (!p) {
    return `<article class="card subject-card"><h3>${S.name}</h3></article>`;
  }
  let levelPct = 0;
  let diag = null;
  let next = null;
  let status = "Placement test ready";
  try {
    // Bar is lessons finished on THIS level. The pathway climb weights First steps
    // at about 5%, so a full level used to draw as an empty bar.
    const summary = subjectProgressSummary(p, subject);
    levelPct = summary && summary.started ? summary.stagePct : 0;
    diag = p.diagnostics && p.diagnostics[subject];
    if (diag && diag.completed) {
      ensureCourseShape(p, subject);
      const active = getActiveStage(p, subject);
      const stageMeta =
        typeof courseStageMeta === "function"
          ? courseStageMeta(subject, active)
          : COURSE_STAGES[active] || COURSE_STAGES[1];
      next = nextLesson(p, subject, active);
      const maxS =
        typeof maxStageWithContent === "function"
          ? maxStageWithContent(subject)
          : MAX_COURSE_STAGE;
      const doneN = summary.stageLessonDone || 0;
      const totalN = summary.stageLessonTotal || 0;
      const countBit = totalN ? `${doneN} of ${totalN}` : "";
      if (next) {
        const meta = getLessonMeta(subject, next, active);
        status = countBit
          ? `${stageMeta.emoji} ${stageMeta.name}: ${countBit} · next ${meta.title || next}`
          : `${stageMeta.emoji} ${stageMeta.name}: ${meta.title || next}`;
      } else if (active < maxS && isStageComplete(p, subject, active)) {
        const nextMeta =
          typeof courseStageMeta === "function"
            ? courseStageMeta(subject, active + 1)
            : COURSE_STAGES[active + 1];
        status = `${stageMeta.name} done — unlock ${nextMeta.name}!`;
      } else if (isStageComplete(p, subject, active)) {
        status = active >= maxS
          ? "⭐ Path complete — revise anytime"
          : `${stageMeta.name} complete — revise anytime`;
      } else {
        status = countBit
          ? `${stageMeta.name}: ${countBit}`
          : `${stageMeta.name}`;
      }
    } else {
      status = "Placement test ready";
    }
  } catch (e) {
    console.warn("subjectDashCard", subject, e);
    status = "Open to continue";
  }

  return `
    <article class="card subject-card subject-card-art ${S.colour}" data-subject="${subject}" style="cursor:pointer">
      <div class="subject-art-wrap">
        <img src="${subjectIllust(subject).src}" alt="${escapeHtml(subjectIllust(subject).alt || S.name)}" class="subject-art" loading="lazy" />
      </div>
      <div class="subject-card-body">
        <div class="icon">${S.emoji}</div>
        <h3>${S.name}</h3>
        <p class="muted" style="margin:0;font-size:0.85rem;min-height:2.4em">${status}</p>
        <div class="skill-meter">
          <div class="skill-fill" style="width:${levelPct}%"></div>
        </div>
      </div>
    </article>`;
}

/** Exam-style mixed workouts (stages 4–6) */
function examPacksCardHtml(subject, p, activeStage) {
  if (typeof EXAM_PACKS === "undefined" || !EXAM_PACKS[subject]) return "";
  const packs = EXAM_PACKS[subject];
  const stages = Object.keys(packs)
    .map(Number)
    .sort((a, b) => a - b);
  if (!stages.length) return "";
  const rows = stages
    .map((st) => {
      const pack = packs[st];
      const open =
        activeStage >= (pack.minStage || st) ||
        canAccessStage(p, subject, pack.minStage || st) ||
        isStageComplete(p, subject, (pack.minStage || st) - 1) ||
        getActiveStage(p, subject) >= (pack.minStage || st);
      const hist = (p.examHistory || []).filter(
        (h) => h.subject === subject && h.packStage === st
      );
      const best = hist.length ? Math.max(...hist.map((h) => h.score)) : null;
      return `<div class="course-item ${open ? "" : "locked"}">
        <div class="num">📝</div>
        <div class="body">
          <h4>${escapeHtml(pack.title)}</h4>
          <p>${escapeHtml(pack.blurb)}${
            best != null ? ` · best ${best}%` : ""
          }</p>
        </div>
        <div style="display:flex;flex-direction:column;gap:0.35rem">
          <button class="btn ${open ? "btn-primary" : "btn-secondary"}" type="button"
            data-exam-stage="${st}" data-exam-mode="practice" ${open ? "" : "disabled"}>
            ${open ? "Practice" : "🔒"}
          </button>
          <button class="btn btn-secondary" type="button"
            data-exam-stage="${st}" data-exam-mode="timed" ${open ? "" : "disabled"}
            style="font-size:0.78rem">
            ⏱️ Timed
          </button>
        </div>
      </div>`;
    })
    .join("");
  let revUnlocked = false;
  try {
    if (p.courses?.[subject]) {
      const c = migrateCourseEntry(p.courses[subject]);
      for (const st of Object.values(c.stages || {})) {
        if (st?.completed && Object.keys(st.completed).length) {
          revUnlocked = true;
          break;
        }
      }
    }
  } catch (_) {
    /* ignore */
  }

  return `<div class="card mt-2 exam-card-art">
    <div class="exam-art-row">
      <img src="${illustFor("exam").src}" alt="${escapeHtml(illustFor("exam").alt)}" class="exam-art" />
      <div>
        <h3 style="margin-top:0">3. Exam &amp; revision</h3>
        <p class="muted" style="margin:0">Practice with feedback, or timed mocks like a real paper. Unlock packs as you climb GCSE Core → Higher → grades 8–9 stretch.</p>
      </div>
    </div>
    <div class="course-list mt-1">${rows}</div>
    <div class="mt-2" style="display:flex;gap:0.5rem;flex-wrap:wrap">
      <button class="btn btn-primary" type="button" id="btnPower5Sub">⚡ Power 5 (fast)</button>
      <button class="btn btn-secondary" type="button" id="btnRevision" ${
        revUnlocked ? "" : "disabled"
      }>🔁 Mixed revision (10 Qs)</button>
    </div>
  </div>`;
}

/**
 * Exam modes:
 * - practice: check answers as you go (default)
 * - timed: countdown, mark only at the end (exam conditions)
 * - revision: mixed Qs from completed lessons
 */
function renderExam({ subject, packStage, mode, questions, title, minutes }) {
  if (!state.activeLearner) return go("home");
  if (!subject || !SUBJECTS[subject]) return go("dashboard");
  mode = mode || "practice";
  const isTimed = mode === "timed";
  const isRevision = mode === "revision";

  let pack = null;
  let qs = questions || null;
  let packTitle = title || "Workout";
  let minutesLeft = minutes || 0;

  if (!isRevision) {
    if (typeof EXAM_PACKS === "undefined" || !EXAM_PACKS[subject]?.[packStage]) {
      return go("subject", { subject });
    }
    pack = EXAM_PACKS[subject][packStage];
    // New order each time, so a workout does not open on the same question every attempt.
    qs = shuffleArray((pack.questions || []).slice());
    packTitle = pack.title;
    if (isTimed) minutesLeft = minutes || pack.timedMinutes || Math.max(8, Math.ceil(qs.length * 1.2));
  } else {
    qs = questions || buildRevisionQuestions(profile(), subject, 10) || [];
    packTitle = title || `${SUBJECTS[subject].name} mixed revision`;
    packStage = packStage || 0;
  }

  if (!qs.length) {
    appEl.innerHTML =
      topbar() +
      `<div class="card" style="margin-top:1rem">
        <h2>No questions yet</h2>
        <p class="muted">Complete a few lessons first, then try revision or exam workouts.</p>
        <button class="btn btn-primary" type="button" data-go-subject="${subject}">Back to ${SUBJECTS[subject].name}</button>
        <button class="btn btn-secondary" type="button" data-go="dashboard">Hub</button>
      </div>`;
    bindShell();
    appEl.querySelector("[data-go-subject]")?.addEventListener("click", (e) =>
      go("subject", { subject: e.currentTarget.dataset.goSubject })
    );
    return;
  }

  const answers = {};
  let index = 0;
  let revealed = false;
  let answerVal = null;
  let timerId = null;
  let secondsLeft = isTimed ? minutesLeft * 60 : 0;
  let timedOut = false;

  function formatTime(s) {
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, "0")}`;
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimer() {
    if (!isTimed) return;
    stopTimer();
    timerId = setInterval(() => {
      // Stop if user left the exam screen
      if (currentScreen !== "exam" || !document.getElementById("examTimer")) {
        stopTimer();
        return;
      }
      secondsLeft--;
      const el = document.getElementById("examTimer");
      if (el) {
        el.textContent = formatTime(Math.max(0, secondsLeft));
        if (secondsLeft <= 60) el.classList.add("timer-urgent");
      }
      if (secondsLeft <= 0) {
        stopTimer();
        timedOut = true;
        finishExam();
      }
    }, 1000);
  }

  function paint() {
    scrollToTopOnNewQuestion(`exam:${subject}:${packStage}:${mode}:${index}`);
    const q = qs[index];
    const pct = Math.round((index / qs.length) * 100);
    const modeLabel = isTimed
      ? "⏱️ Timed mock"
      : isRevision
        ? "🔁 Revision"
        : "📝 Practice";
    appEl.innerHTML = `
      ${topbar()}
      <div class="quiz-header">
        <div>
          <div class="q-meta">${modeLabel} · ${escapeHtml(packTitle)} · Q${
      index + 1
    } of ${qs.length}</div>
          <strong>${SUBJECTS[subject].emoji} ${
      isTimed ? "Exam conditions — answers marked at the end" : "Exam workout"
    }</strong>
        </div>
        <div style="display:flex;align-items:center;gap:0.75rem">
          ${
            isTimed
              ? `<div class="exam-timer" id="examTimer">${formatTime(secondsLeft)}</div>`
              : ""
          }
          <div class="progress-track" style="max-width:160px"><span style="width:${pct}%"></span></div>
        </div>
      </div>
      <div class="card question-card">
        <h3 class="teach-heading">${escapeHtml(q.q)}</h3>
        <div id="qBody"></div>
        <div id="feedback"></div>
        <div class="mt-2" style="display:flex;gap:0.5rem;flex-wrap:wrap">
          ${
            isTimed
              ? `<button class="btn btn-primary" type="button" id="btnNext">Next →</button>`
              : `<button class="btn btn-primary" type="button" id="btnCheck">Check</button>
                 <button class="btn btn-ok" type="button" id="btnNext" style="display:none">Continue →</button>`
          }
        </div>
        ${reportButtonHtml()}
      </div>
      <button class="btn btn-ghost mt-1" type="button" id="btnExitExam">Exit</button>
    `;
    bindShell();
    attachPrevQuestion(() => (index > 0 ? prevQEntry(qs[index - 1], answers[index - 1]) : null));
    document.getElementById("btnExitExam").onclick = () => {
      stopTimer();
      goBackTo("subject", { subject });
    };
    bindReport({
      section: SUBJECTS[subject].name,
      lesson: packTitle,
      screen: isTimed ? "Timed question" : "Question",
      question: q.q,
      onSkip: () => {
        if (revealed && !isTimed) {
          document.getElementById("btnNext")?.click();
          return;
        }
        answers[index] = { ok: false, skipped: true, answer: null };
        if (index + 1 >= qs.length) finishExam();
        else {
          index++;
          paint();
        }
      },
    });
    answerVal = answers[index]?.answer ?? null;
    revealed = false;
    const body = document.getElementById("qBody");
    if (q.type === "multi") {
      body.innerHTML = `<div class="options">${q.options
        .map(
          (opt, i) =>
            `<button type="button" class="option ${
              answerVal === i ? "selected" : ""
            }" data-i="${i}">${escapeHtml(opt)}</button>`
        )
        .join("")}</div>`;
      body.querySelectorAll(".option").forEach((btn) => {
        btn.onclick = () => {
          if (revealed) return;
          body.querySelectorAll(".option").forEach((b) => b.classList.remove("selected"));
          btn.classList.add("selected");
          answerVal = Number(btn.dataset.i);
        };
      });
    } else {
      body.innerHTML = `<input class="input-answer" id="typedAns" placeholder="Type your answer…" autocomplete="off" value="${
        answerVal != null ? escapeHtml(String(answerVal)) : ""
      }" />`;
      const input = document.getElementById("typedAns");
      input.focus();
      input.oninput = () => {
        answerVal = input.value;
      };
      input.onkeydown = (e) => {
        if (e.key === "Enter") {
          if (isTimed) document.getElementById("btnNext")?.click();
          else document.getElementById("btnCheck")?.click();
        }
      };
    }

    if (isTimed) {
      document.getElementById("btnNext").onclick = async () => {
        if (answerVal === null || answerVal === "") {
          if (!confirm("No answer — leave blank and continue?")) return;
        }
        const ok = checkAnswer(q, answerVal);
        answers[index] = { ok, answer: answerVal };
        if (index + 1 >= qs.length) await finishExam();
        else {
          index++;
          paint();
        }
      };
    } else {
      document.getElementById("btnCheck").onclick = () => {
        if (revealed) return;
        if (answerVal === null || answerVal === "") {
          nudgePickAnswer();
          return;
        }
        revealed = true;
        const ok = checkAnswer(q, answerVal);
        answers[index] = { ok, answer: answerVal };
        const fb = document.getElementById("feedback");
        fb.className = `feedback ${ok ? "good" : "bad"}`;
        fb.innerHTML = answerFeedbackHtml(q, ok);
        if (q.type === "multi") {
          body.querySelectorAll(".option").forEach((btn) => {
            const i = Number(btn.dataset.i);
            if (i === q.answer) btn.classList.add("correct");
            if (i === answerVal && !ok) btn.classList.add("wrong");
            btn.disabled = true;
          });
        }
        document.getElementById("btnCheck").disabled = true;
        document.getElementById("btnNext").style.display = "inline-flex";
        document.getElementById("btnNext").onclick = async () => {
          if (index + 1 >= qs.length) await finishExam();
          else {
            index++;
            paint();
          }
        };
        autosaveSoon();
      };
    }
  }

  async function finishExam() {
    const finishSeq = navSeq;
    stopTimer();
    // Unanswered counts as wrong. A skipped question does not.
    for (let i = 0; i < qs.length; i++) {
      if (answers[i] && answers[i].skipped) continue;
      if (!answers[i]) {
        answers[i] = { ok: false, answer: null };
      } else if (answers[i].ok == null) {
        answers[i].ok = checkAnswer(qs[i], answers[i].answer);
      }
    }
    const scored = Object.values(answers).filter((a) => a && !a.skipped);
    const correct = scored.filter((a) => a.ok).length;
    const totalAnswered = scored.length;
    const scorePct = totalAnswered ? Math.round((correct / totalAnswered) * 100) : 0;
    const p = profile();
    if (!p.examHistory) p.examHistory = [];
    p.examHistory.push({
      subject,
      packStage,
      score: scorePct,
      correct,
      total: totalAnswered,
      date: todayKey(),
      mode: isTimed ? "timed" : isRevision ? "revision" : "practice",
      timedOut: !!timedOut,
    });
    updateStreak(p);
    recordDailyActivity(p, "exam");
    if (typeof bumpWeekMonth === "function") bumpWeekMonth(p);
    const xpBonus = isTimed ? 20 : isRevision ? 10 : 0;
    awardXp(
      p,
      40 + Math.round(scorePct / 5) + (packStage || 0) * 5 + xpBonus,
      { subject, perfect: scorePct >= 100 }
    );
    if (scorePct >= 80) unlockBadge(p, "exam_star");
    if (scorePct >= 90 && packStage >= 6) unlockBadge(p, "exam_astar");
    if (isTimed) unlockBadge(p, "timed_mock");
    if (isRevision) unlockBadge(p, "revision_king");
    try {
      await save({ quiet: false });
    } catch (e) {
      console.error(e);
    }
    if (!stillOnScreen(finishSeq)) return; // saved; child already left
    go("examResult", {
      subject,
      packStage,
      scorePct,
      correct,
      total: totalAnswered,
      mode: isTimed ? "timed" : isRevision ? "revision" : "practice",
      timedOut,
      title: packTitle,
    });
  }

  paint();
  startTimer();
}

function renderExamResult({
  subject,
  packStage,
  scorePct,
  correct,
  total,
  mode,
  timedOut,
  title,
}) {
  const pack =
    typeof EXAM_PACKS !== "undefined" ? EXAM_PACKS[subject]?.[packStage] : null;
  const modeLabel =
    mode === "timed" ? "Timed mock" : mode === "revision" ? "Revision" : "Practice";
  if (scorePct >= 80 && typeof fireConfetti === "function") fireConfetti();
  appEl.innerHTML = `
    ${topbar()}
    <div class="card score-hero celebrate mb-2 score-hero-art">
      <img class="score-illust" src="${illustFor(
        scorePct >= 80 ? "celebrate" : "exam"
      ).src}" alt="${escapeHtml(illustFor("exam").alt)}" />
      <div class="q-meta">📝 ${escapeHtml(modeLabel)} complete${
    timedOut ? " · time up" : ""
  }</div>
      <h2 style="font-family:var(--display);margin:0.5rem 0">${escapeHtml(
        title || pack?.title || "Workout"
      )}</h2>
      <div class="score-big">${scorePct}%</div>
      <p>${correct}/${total} correct · +XP earned!</p>
      <p class="muted">${escapeHtml(randomEncouragement())}</p>
    </div>
    <div style="display:flex;gap:0.6rem;flex-wrap:wrap">
      <button class="btn btn-primary" type="button" id="again">Try again</button>
      <button class="btn btn-secondary" type="button" id="btnP5FromExam">⚡ Power 5</button>
      ${
        mode !== "timed" && pack
          ? `<button class="btn btn-secondary" type="button" id="timed">⏱️ Timed mock</button>`
          : ""
      }
      <button class="btn btn-secondary" type="button" data-go-subject="${subject}">Back to ${
    SUBJECTS[subject].name
  }</button>
    </div>
  `;
  bindShell();
  document.getElementById("again").onclick = () =>
    go("exam", {
      subject,
      packStage,
      mode: mode === "revision" ? "revision" : mode === "timed" ? "timed" : "practice",
      questions: mode === "revision" ? buildRevisionQuestions(profile(), subject, 10) : null,
      title: mode === "revision" ? `${SUBJECTS[subject].name} mixed revision` : undefined,
    });
  document.getElementById("btnP5FromExam")?.addEventListener("click", () =>
    go("power5", { subject })
  );
  document.getElementById("timed")?.addEventListener("click", () =>
    go("exam", { subject, packStage, mode: "timed" })
  );
  appEl.querySelector("[data-go-subject]")?.addEventListener("click", (e) =>
    go("subject", { subject: e.currentTarget.dataset.goSubject })
  );
}

/** Visual map of the 6-stage pathway, working towards grades 8–9 */
function pathwayMapHtml(p) {
  const stages = [];
  for (let s = 1; s <= MAX_COURSE_STAGE; s++) stages.push(COURSE_STAGES[s]);
  const subjectRows = CORE_SUBJECTS
    .map((sub) => {
      const pct = pathwayProgressPct(p, sub);
      const cells = stages
        .map((meta) => {
          const done = isStageComplete(p, sub, meta.id);
          const unlocked =
            meta.id === 1
              ? !!(p.diagnostics?.[sub]?.completed)
              : canAccessStage(p, sub, meta.id);
          const active =
            p.courses?.[sub] && getActiveStage(p, sub) === meta.id;
          let cls = "path-cell";
          if (done) cls += " path-done";
          else if (active) cls += " path-active";
          else if (unlocked) cls += " path-open";
          else cls += " path-locked";
          const why =
            !done && !unlocked && typeof stageLockReason === "function"
              ? stageLockReason(p, sub, meta.id)
              : "";
          return `<span class="${cls}" title="${escapeHtml(
            SUBJECTS[sub].name +
              " · " +
              meta.name +
              " · " +
              meta.gradeBand +
              (why ? " — " + why : "")
          )}">${done ? "✓" : meta.short}</span>`;
        })
        .join("");
      return `<div class="path-row">
        <span class="path-sub">${SUBJECTS[sub].emoji} ${SUBJECTS[sub].name}</span>
        <div class="path-cells">${cells}</div>
        <span class="path-pct muted">${pct}%</span>
      </div>`;
    })
    .join("");
  const legend = stages
    .map(
      (m) =>
        `<span class="muted" style="font-size:0.75rem;margin-right:0.65rem">${m.emoji} ${escapeHtml(
          m.name
        )}</span>`
    )
    .join("");
  return `<div class="pathway-map">${subjectRows}</div>
    <div class="mt-1" style="line-height:1.8">${legend}</div>
    <p class="muted" style="font-size:0.78rem;margin:0.5rem 0 0">✓ done · highlighted = current · locked stages open when you finish the one before</p>`;
}

// —— SUBJECT HUB (kid-clear layout) ——
function linkedCourseHtml(subject) {
  const pair =
    subject === "karting"
      ? "f1"
      : subject === "f1"
        ? "karting"
        : subject === "horses"
          ? "horseworld"
          : subject === "horseworld"
            ? "horses"
            : "";
  if (!pair || typeof SUBJECTS === "undefined" || !SUBJECTS[pair]) return "";
  const other = SUBJECTS[pair];
  const note =
    subject === "karting"
      ? "Same flags and the same kind of sums, on Formula 1 cars."
      : subject === "f1"
        ? "The kart itself, the pedals and the club rules live in Go-karting."
        : subject === "horses"
          ? "Breeds, sports and famous horses live in Horse world."
          : "Water, rugs and daily care live in Horses.";
  return `<div class="card course-link-card mb-2">
    <p class="course-link-kicker">Linked course</p>
    <p class="course-link-note">${escapeHtml(note)}</p>
    <button class="btn btn-secondary" type="button" id="btnLinkedCourse" data-linked-subject="${pair}">
      ${other.emoji} Open ${escapeHtml(other.name)}
    </button>
  </div>`;
}

function renderSubject({ subject }) {
  if (!state.activeLearner) return go("home");
  const S = SUBJECTS[subject];
  const p = profile();
  const diag = p.diagnostics[subject];

  // Always repair empty courses — keeps completed lesson scores
  if (diag?.completed) {
    ensureCourseReady(p, subject);
    if (typeof creditSavedLessonStars === "function") {
      try {
        creditSavedLessonStars(p, subject);
      } catch (_) {
        /* stars only reflect lessons already saved */
      }
    }
  }

  const courseRoot = p.courses[subject] ? ensureCourseShape(p, subject) : null;
  const activeStage =
    Number(courseRoot?.activeStage) ||
    (typeof homeStageForLearner === "function"
      ? homeStageForLearner(state.activeLearner, subject)
      : 1);
  const stageMeta =
    typeof courseStageMeta === "function"
      ? courseStageMeta(subject, activeStage)
      : COURSE_STAGES[activeStage] || COURSE_STAGES[1];
  let stageData = courseRoot?.stages?.[activeStage] || null;
  if (diag?.completed && (!stageData || !stageData.path?.length)) {
    ensureCourseReady(p, subject);
    stageData = p.courses[subject]?.stages?.[activeStage] || null;
  }

  const path = (stageData && Array.isArray(stageData.path) && stageData.path) || [];
  const completedMap = (stageData && stageData.completed) || {};
  const doneCount = path.filter((id) => completedMap[id]).length;
  const totalCount = path.length || 1;
  const stagePct = Math.round((doneCount / totalCount) * 100);
  const stageComplete = path.length > 0 && path.every((id) => completedMap[id]);
  const unlockBlock =
    stageComplete && typeof stageUnlockBlock === "function"
      ? stageUnlockBlock(p, subject, activeStage)
      : "";
  const nextId = path.length ? nextLesson(p, subject, activeStage) : null;
  const nextMeta = nextId ? getLessonMeta(subject, nextId, activeStage) : null;
  const maxS =
    typeof maxStageWithContent === "function"
      ? maxStageWithContent(subject)
      : MAX_COURSE_STAGE;
  const nextStageNum =
    stageComplete && !unlockBlock && activeStage < maxS ? activeStage + 1 : null;
  const nextStageMeta = nextStageNum
    ? typeof courseStageMeta === "function"
      ? courseStageMeta(subject, nextStageNum)
      : COURSE_STAGES[nextStageNum]
    : null;
  const pathPct = pathwayProgressPct(p, subject);
  const kidName = learner().name;

  // —— Giant “do this now” card ——
  let nextStepHtml = "";
  if (!diag?.completed) {
    nextStepHtml = `
      <div class="card next-step-card next-step-primary mb-2">
        <p class="next-step-label">👆 Start here</p>
        <h2 class="next-step-title">Placement test</h2>
        <p class="next-step-desc">About 10 quick questions so we know what to teach ${escapeHtml(
          kidName
        )} first. Wrong answers help — be honest!</p>
        <button class="btn btn-primary btn-xl" type="button" id="startDiag">
          Start ${S.name} test →
        </button>
      </div>`;
  } else if (nextStageNum && stageComplete) {
    nextStepHtml = `
      <div class="card level-complete-card next-step-unlock mb-2">
        <p class="level-complete-kicker">Progress bar full · 100%</p>
        <div class="level-complete-badge">${stageMeta.emoji}</div>
        <h2 class="level-complete-title" style="font-size:clamp(1.6rem,4vw,2.2rem)">Level complete!</h2>
        <p class="level-complete-stage">${escapeHtml(stageMeta.name)} finished</p>
        <p class="level-complete-msg">Brilliant work, <strong>${escapeHtml(
          kidName
        )}</strong>! Unlock the next level:</p>
        <div class="level-complete-bar" aria-hidden="true"><i style="width:100%"></i></div>
        <button class="btn btn-primary btn-xl level-complete-cta" type="button" id="startNextStage" data-next-stage="${nextStageNum}">
          ${nextStageMeta.emoji} Unlock ${escapeHtml(nextStageMeta.name)} →
        </button>
        <p class="muted level-complete-hint">Tap the big button to continue</p>
      </div>`;
  } else if (stageComplete && unlockBlock) {
    nextStepHtml = `
      <div class="card level-complete-card mb-2">
        <p class="level-complete-kicker">Lessons finished</p>
        <h2 class="level-complete-title" style="font-size:clamp(1.4rem,3.5vw,2rem)">This level is meant to last</h2>
        <p class="level-complete-msg">${escapeHtml(unlockBlock)}</p>
      </div>`;
  } else if (stageComplete && activeStage >= maxS) {
    nextStepHtml = `
      <div class="card level-complete-card next-step-done mb-2">
        <p class="level-complete-kicker">Progress bar full · 100%</p>
        <div class="level-complete-badge">⭐</div>
        <h2 class="level-complete-title" style="font-size:clamp(1.6rem,4vw,2.2rem)">Pathway complete — keep practising</h2>
        <p class="level-complete-msg">${S.name} mastery finished — revise, or blitz a Power 5.</p>
        <button class="btn btn-primary btn-xl level-complete-cta" type="button" id="btnSubjectPower5">
          ⚡ Power 5 ${S.name} →
        </button>
      </div>`;
  } else if (nextId && nextMeta) {
    const nextIndex = path.indexOf(nextId) + 1;
    nextStepHtml = `
      <div class="card next-step-card next-step-primary mb-2">
        <p class="next-step-label">👆 Do this next</p>
        <h2 class="next-step-title">${escapeHtml(nextMeta.title)}</h2>
        <p class="next-step-desc">Lesson ${nextIndex} of ${
      path.length
    } · ${escapeHtml(stageMeta.name)} ${S.name}</p>
        ${
          typeof ensureAdaptSubject === "function" &&
          ensureAdaptSubject(p, subject).choice === "easier"
            ? `<p class="muted next-step-desc">Warm-up questions first, so you can get going.</p>`
            : ""
        }
        <button class="btn btn-primary btn-xl" type="button" id="btnDoNext"
          data-lesson="${nextId}" data-stage="${activeStage}">
          Start lesson →
        </button>
      </div>`;
  } else {
    nextStepHtml = `
      <div class="card next-step-card mb-2">
        <p class="next-step-label">Getting ready…</p>
        <h2 class="next-step-title">Building your lessons</h2>
        <p class="next-step-desc">Tap the green button if lessons don’t appear.</p>
        <button class="btn btn-primary btn-xl" type="button" id="regenCourse">Show my lessons →</button>
      </div>`;
  }

  // Stage progress chips (simple for kids)
  const stageCount =
    typeof maxStageWithContent === "function"
      ? maxStageWithContent(subject)
      : isFunSubject(subject)
        ? 1
        : MAX_COURSE_STAGE;
  const firstLockedStage = Array.from({ length: stageCount }, (_, i) => i + 1).find(
    (n) => n > 1 && !canAccessStage(p, subject, n)
  );
  const lockWhy =
    firstLockedStage && typeof stageLockReason === "function"
      ? stageLockReason(p, subject, firstLockedStage)
      : "";
  const lockedName =
    firstLockedStage && typeof courseStageMeta === "function"
      ? courseStageMeta(subject, firstLockedStage).name
      : "";
  const lockLine = lockWhy
    ? lockedName
      ? `${lockedName} is locked. ${lockWhy}.`
      : lockWhy
    : "";
  const stageChips = diag?.completed
    ? `<div class="stage-chip-row" role="list">
        ${Array.from({ length: stageCount }, (_, i) => i + 1)
          .map((s) => {
            const meta =
              typeof courseStageMeta === "function"
                ? courseStageMeta(subject, s)
                : COURSE_STAGES[s];
            const unlocked = s === 1 ? true : canAccessStage(p, subject, s);
            const isActive = activeStage === s;
            const done = isStageComplete(p, subject, s);
            const why =
              !unlocked && typeof stageLockReason === "function"
                ? stageLockReason(p, subject, s)
                : "";
            const tip = why ? `${meta.name} — ${why}` : meta.name;
            return `<button type="button" role="listitem" class="stage-chip ${
              isActive ? "is-active" : ""
            } ${done ? "is-done" : ""} ${!unlocked ? "is-locked" : ""}"
              data-switch-stage="${s}" ${unlocked ? "" : "disabled"}
              title="${escapeHtml(tip)}" aria-label="${escapeHtml(tip)}">${
              done ? "✓" : meta.short
            }</button>`;
          })
          .join("")}
      </div>
      <p class="stage-chip-caption muted">
        ${escapeHtml(stageMeta.emoji + " " + stageMeta.name + " · " + doneCount + " of " + path.length + " lessons done")}
         · whole path <strong style="color:var(--gold)">${pathPct}%</strong>${
        lockLine ? `<br />🔒 ${escapeHtml(lockLine)}` : ""
      }
      </p>`
    : "";

  // Lesson list — big, clear states
  let lessonsHtml = "";
  if (diag?.completed && path.length) {
    lessonsHtml = `
      <div class="card mb-2">
        <div class="lessons-head">
          <h3 style="margin:0;font-family:var(--display)">Your ${escapeHtml(
            stageMeta.name
          )} lessons</h3>
          <div class="lessons-progress">
            <div class="skill-meter"><div class="skill-fill" style="width:${stagePct}%"></div></div>
            <span class="muted" style="font-size:0.85rem;font-weight:800">${doneCount}/${
      path.length
    }</span>
          </div>
        </div>
        <p class="muted" style="margin:0.5rem 0 1rem;font-size:0.9rem">
          Green = done. The bright one is next.
        </p>
        <div class="lesson-stack">
          ${path
            .map((skillId, i) => {
              const lesson = getLessonMeta(subject, skillId, activeStage);
              const done = completedMap[skillId];
              const prevDone = i === 0 || completedMap[path[i - 1]];
              const isNext = skillId === nextId;
              const canDo = !!(done || isNext || prevDone);
              let stateClass = "is-locked";
              let badge = "🔒";
              let action = "Locked";
              if (done) {
                stateClass = "is-done";
                badge = "✓";
                action = "Revise";
              } else if (isNext || (canDo && !done)) {
                stateClass = isNext ? "is-next" : "is-open";
                badge = isNext ? "▶" : String(i + 1);
                action = isNext ? "Start →" : "Open";
              } else {
                badge = String(i + 1);
                action = "Finish the lesson above first";
              }
              return `
                <button type="button" class="lesson-row ${stateClass}"
                  data-lesson="${skillId}" data-stage="${activeStage}"
                  title="${escapeHtml(canDo ? action : "Finish the lesson above first")}"
                  ${canDo ? "" : "disabled"}>
                  <span class="lesson-badge">${badge}</span>
                  <span class="lesson-copy">
                    <strong>${escapeHtml(lesson.title)}</strong>
                    ${
                      (subject === "karting" ||
                        subject === "investing" ||
                        subject === "horses" ||
                        subject === "f1" ||
                        subject === "horseworld") &&
                      typeof journeyStarsFor === "function" &&
                      journeyStarsFor(p, subject, skillId, activeStage)
                        ? `<span class="journey-inline-stars">${journeyStarsFor(
                            p,
                            subject,
                            skillId,
                            activeStage
                          )}</span>`
                        : ""
                    }
                    <span class="muted">${escapeHtml(
                      lesson.blurb || SKILLS[subject][skillId]?.name || ""
                    )}${
                done && done.score != null ? ` · scored ${done.score}%` : ""
              }</span>
                  </span>
                  <span class="lesson-action">${action}</span>
                </button>`;
            })
            .join("")}
        </div>
      </div>`;
  }

  // Secondary: placement + extras (smaller)
  const secondaryHtml = diag?.completed
    ? `<details class="card more-options mb-2">
        <summary>More options (placement, exams, rebuild)</summary>
        <div class="more-options-body">
          <p style="margin:0 0 0.75rem">Placement score: <strong style="color:var(--gold)">${
            diag.score
          }%</strong> (${diag.correct}/${diag.total}) on ${escapeHtml(
        diag.date || ""
      )}</p>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:1rem">
            <button class="btn btn-secondary" type="button" id="retakeDiag">Retake placement test</button>
            <button class="btn btn-ghost" type="button" id="regenCourse">Refresh this level (keep scores)</button>
          </div>
          ${examPacksCardHtml(subject, p, activeStage)}
        </div>
      </details>`
    : "";

  appEl.innerHTML = `
    ${topbar()}
    <button class="btn btn-ghost mb-1" type="button" id="btnSubjectBack">← Back to hub</button>

    <div class="subject-top card mb-2">
      <img class="subject-top-img" src="${subjectIllust(subject).src}" alt="" />
      <div>
        <h1 class="subject-top-title">${S.emoji} ${S.name}</h1>
        <p class="muted" style="margin:0.25rem 0 0">For ${escapeHtml(
          kidName
        )} · ${escapeHtml(learner().yearGroup)}</p>
        <p class="muted" style="margin:0.35rem 0 0">${escapeHtml(stageMeta.gradeBand || "")}. ${escapeHtml(
          stageMeta.blurb || ""
        )}</p>
        ${state.activeLearner === "bella" ? bellaThemeChip() : ""}
      </div>
    </div>

    ${difficultyCardHtml(state.activeLearner, subject)}
    ${typeof weekNoteHtml === "function" ? weekNoteHtml() : ""}
    ${
      lockWhy &&
      subject !== "karting" &&
      subject !== "investing" &&
      subject !== "f1" &&
      subject !== "horseworld"
        ? `<p class="journey-lock">🔒 ${escapeHtml(lockWhy)}</p>`
        : ""
    }
    ${linkedCourseHtml(subject)}
    ${nextStepHtml}
    ${typeof reviewPanelHtml === "function" ? reviewPanelHtml(p, subject) : ""}
    ${
      typeof gcseLadderHtml === "function" &&
      !(typeof isFunSubject === "function" ? isFunSubject(subject) : SUBJECTS[subject] && SUBJECTS[subject].fun)
        ? gcseLadderHtml(p, subject)
        : ""
    }
    ${
      (subject === "karting" ||
        subject === "investing" ||
        subject === "f1" ||
        subject === "horseworld") &&
      typeof journeyPanelHtml === "function"
        ? journeyPanelHtml(p, subject)
        : ""
    }
    ${
      subject === "investing"
        ? `<p class="muted" style="margin:0 0 1rem;font-size:0.9rem">
        <button class="btn btn-ghost" type="button" id="btnOpenInvestCalc">💰 Open money machine</button>
      </p>`
        : ""
    }
    ${
      /* Keep stage chips small — not the main focus for kids */
      stageChips &&
      subject !== "karting" &&
      subject !== "investing" &&
      subject !== "f1" &&
      subject !== "horseworld"
        ? `<details class="card mb-2 more-options" open><summary>${
            isFunSubject(subject) ? "Rounds" : "Levels (First steps → 8–9 stretch)"
          }</summary><div class="more-options-body">${stageChips}</div></details>`
        : ""
    }
    ${lessonsHtml}
    ${secondaryHtml}
  `;

  // Persist repair if we rebuilt an empty path
  if (diag?.completed) {
    save({ quiet: true }).catch(() => {});
    prefetchNextLesson(p, subject);
  }

  bindShell();

  document.getElementById("startDiag")?.addEventListener("click", () =>
    go("diagnostic", { subject })
  );
  document.getElementById("retakeDiag")?.addEventListener("click", () =>
    go("diagnostic", { subject })
  );
  document.getElementById("regenCourse")?.addEventListener("click", async () => {
    recoverCompletionsFromHistory(p, subject);
    ensureCourseReady(p, subject);
    const stNow = Number(p.courses[subject]?.activeStage) || activeStage;
    const stageDone = isStageComplete(p, subject, stNow);
    const maxSRegen =
      typeof maxStageWithContent === "function"
        ? maxStageWithContent(subject)
        : MAX_COURSE_STAGE;
    if (stageDone && stNow < maxSRegen) {
      await unlockAndOpenStage(subject, stNow + 1);
      return;
    } else {
      const kept = { ...(p.courses[subject].stages[stNow]?.completed || {}) };
      buildCourse(p, subject, stNow);
      p.courses[subject].stages[stNow].completed = {
        ...kept,
        ...(p.courses[subject].stages[stNow].completed || {}),
      };
    }
    await save();
    go("subject", { subject });
  });
  document.getElementById("startNextStage")?.addEventListener("click", async (e) => {
    const n = Number(e.currentTarget.dataset.nextStage) || activeStage + 1;
    await unlockAndOpenStage(subject, n);
  });
  document.getElementById("btnDoNext")?.addEventListener("click", (e) => {
    const btn = e.currentTarget;
    go("lesson", {
      subject,
      skillId: btn.dataset.lesson,
      stage: Number(btn.dataset.stage) || activeStage,
    });
  });
  document.getElementById("btnSubjectPower5")?.addEventListener("click", () =>
    go("power5", { subject })
  );
  document.getElementById("btnOpenInvestCalc")?.addEventListener("click", () =>
    go("invest")
  );
  document.getElementById("btnLinkedCourse")?.addEventListener("click", (e) => {
    const next = e.currentTarget.dataset.linkedSubject;
    if (next) go("subject", { subject: next });
  });
  document.getElementById("btnJourneyMisses")?.addEventListener("click", () => {
    try {
      sessionStorage.setItem("journey-drill", "retry");
    } catch (_) {
      /* ignore */
    }
    go("power5", { subject });
  });

  appEl.querySelectorAll("[data-exam-stage]").forEach((btn) => {
    btn.addEventListener("click", () =>
      go("exam", {
        subject,
        packStage: Number(btn.dataset.examStage),
        mode: btn.dataset.examMode || "practice",
      })
    );
  });
  document.getElementById("btnRevision")?.addEventListener("click", () => {
    const qs = buildRevisionQuestions(profile(), subject, 10);
    if (!qs?.length) {
      alert(
        subject === "karting" || subject === "investing"
          ? "No missed questions to retry. Open a finished lesson and tap Practice lap if you want to see old ones on purpose."
          : "Complete a lesson first so we have questions to revise."
      );
      return;
    }
    go("exam", {
      subject,
      packStage: 0,
      mode: "revision",
      questions: qs,
      title: `${SUBJECTS[subject].name} mixed revision`,
    });
  });
  document.getElementById("btnPower5Sub")?.addEventListener("click", () =>
    go("power5", { subject })
  );
  appEl.querySelectorAll("[data-switch-stage]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const s = Number(btn.dataset.switchStage);
      if (s === 1) {
        if (!diag?.completed) return;
        ensureCourseShape(p, subject);
        p.courses[subject].activeStage = 1;
        ensureCourseReady(p, subject);
        await save();
        go("subject", { subject });
        return;
      }
      if (!canAccessStage(p, subject, s)) return;
      const current = Number(p.courses[subject]?.activeStage) || 1;
      if (s > current) {
        await unlockAndOpenStage(subject, s);
        return;
      }
      startCourseStage(p, subject, s);
      ensureCourseReady(p, subject);
      await save();
      go("subject", { subject });
    });
  });
  document.getElementById("btnSubjectBack")?.addEventListener("click", () =>
    goBackTo("dashboard")
  );
  // Review links open the lesson through the router (subject page stays underneath)
  appEl.querySelectorAll(".review-list a[href^='#/lesson/']").forEach((a) => {
    a.addEventListener("click", (e) => {
      const parts = (a.getAttribute("href") || "").replace(/^#\/?/, "").split("/");
      if (parts[0] !== "lesson" || !parts[1] || !parts[2]) return;
      e.preventDefault();
      go("lesson", {
        subject: decodeURIComponent(parts[1]),
        skillId: decodeURIComponent(parts[2]),
        stage: Number(parts[3]) || 1,
      });
    });
  });
  appEl.querySelectorAll(".lesson-row[data-lesson]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      go("lesson", {
        subject,
        skillId: btn.dataset.lesson,
        stage: Number(btn.dataset.stage) || activeStage,
      });
    });
  });
}

// —— DIAGNOSTIC QUIZ ——
function renderDiagnostic({ subject }) {
  if (!state.activeLearner) return go("home");
  if (!subject || !SUBJECTS[subject]) return go("dashboard");
  const diagKey = `${state.activeLearner}:${subject}`;
  if (
    liveDiag &&
    liveDiag.key === diagKey &&
    typeof liveDiag.paint === "function" &&
    !liveDiag.finished
  ) {
    liveDiag.paint();
    return;
  }
  const useAdaptive =
    typeof startAdaptivePlacement === "function" &&
    (subject === "maths" || subject === "english" || subject === "science");
  let placer = null;
  let qs = [];
  if (useAdaptive) {
    try {
      placer = startAdaptivePlacement(subject, state.activeLearner);
      if (placer && placer.current()) qs = [placer.current()];
    } catch (e) {
      console.warn("adaptive placement", e);
      placer = null;
    }
  }
  if (!qs.length) {
    try {
      qs = questionsForLearner(subject, state.activeLearner) || [];
    } catch (e) {
      console.warn("diagnostic questions", e);
    }
  }
  if (!qs.length) {
    appEl.innerHTML =
      topbar() +
      `<div class="card" style="margin-top:1rem">
        <h2>Placement not ready</h2>
        <p class="muted">Couldn’t load questions for ${escapeHtml(
          SUBJECTS[subject].name
        )}. Try again or open the hub.</p>
        <button class="btn btn-primary" type="button" data-go="dashboard">Hub</button>
      </div>`;
    bindShell();
    return;
  }
  const answers = {};
  const diagLog = []; // look-back copy for "Previous question" only
  let index = 0;
  let revealed = false;
  const diagStore = `rawson-live-diag-v1:${diagKey}`;
  if (!placer) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(diagStore) || "null");
      if (saved && typeof saved.index === "number" && saved.index >= 0) {
        index = saved.index;
        if (saved.answers && typeof saved.answers === "object") {
          Object.assign(answers, saved.answers);
        }
      }
    } catch (_) {
      /* ignore */
    }
  }
  const persistDiag = () => {
    try {
      sessionStorage.setItem(diagStore, JSON.stringify({ index, answers }));
    } catch (_) {
      /* ignore */
    }
  };
  liveDiag = { key: diagKey, finished: false, paint: null, persist: persistDiag };

  function paint() {
    scrollToTopOnNewQuestion(`diag:${diagKey}:${index}`);
    const q = qs[index];
    if (!q) {
      finish();
      return;
    }
    const S = SUBJECTS[subject];
    const pct = Math.round((index / qs.length) * 100);
    appEl.innerHTML = `
      ${topbar()}
      <button class="btn btn-ghost mb-1" type="button" id="btnDiagBack">← Back to ${escapeHtml(
        S.name
      )}</button>
      <div class="quiz-header">
        <div>
          <div class="q-meta">${S.emoji} ${S.name} placement · Q${index + 1} of ${
      placer ? placer.target : qs.length
    }</div>
          <strong>${escapeHtml((SKILLS[subject] && SKILLS[subject][q.skill] && SKILLS[subject][q.skill].name) || q.skill || "Question")}</strong>
        </div>
        <div class="progress-track" style="max-width:200px"><span style="width:${pct}%"></span></div>
      </div>
      <div class="card question-card">
        ${
          q.passage
            ? `<blockquote class="muted" style="border-left:3px solid var(--english);padding-left:0.75rem;margin:0 0 1rem">${escapeHtml(
                q.passage
              )}</blockquote>`
            : ""
        }
        <h3>${escapeHtml(q.q)}</h3>
        <div id="qBody"></div>
        ${learnAboutButtonHtml()}
        ${adaptHintHtml(subject)}
        <div id="feedback"></div>
        <div class="mt-2" style="display:flex;gap:0.5rem;flex-wrap:wrap">
          <button class="btn btn-primary" type="button" id="btnCheck" ${
            revealed ? "disabled" : ""
          }>Check answer</button>
          ${idkButtonHtml()}
          <button class="btn btn-ok" type="button" id="btnNext" style="display:${
            revealed ? "inline-flex" : "none"
          }">${(placer ? placer.done() : index + 1 >= qs.length) ? "See results" : "Next →"}</button>
        </div>
        ${reportButtonHtml()}
      </div>
    `;
    bindShell();
    attachPrevQuestion(() => {
      if (index <= 0) return null;
      if (diagLog[index - 1]) return diagLog[index - 1];
      const pq = qs[index - 1];
      if (!pq) return null;
      const raw = answers[pq.id];
      const skipped = raw === "__skip__";
      return prevQEntry(pq, {
        answer: skipped ? null : raw,
        skipped,
        ok: raw == null || skipped ? null : checkAnswer(pq, raw),
      });
    });
    document.getElementById("btnDiagBack")?.addEventListener("click", () => {
      persistDiag();
      if (liveDiag && liveDiag.key === diagKey) liveDiag = null;
      goBackTo("subject", { subject });
    });
    bindReport({
      section: S.name,
      lesson: "Placement test",
      screen: "Question",
      question: q.q,
      onSkip: () => {
        if (revealed) {
          document.getElementById("btnNext")?.click();
          return;
        }
        answers[q.id] = "__skip__";
        if (placer) {
          placer.record(false);
          if (typeof placer.storeAnswer === "function") placer.storeAnswer({ id: q.id, skill: q.skill, ok: false });
          const nxt = placer.done() ? null : placer.next();
          if (!nxt) finish();
          else {
            qs.push(nxt);
            index++;
            revealed = false;
            persistDiag();
            paint();
          }
        } else if (index + 1 >= qs.length) finish();
        else {
          index++;
          revealed = false;
          persistDiag();
          paint();
        }
      },
    });
    bindLearnAbout(
      document.getElementById("btnLearnAbout"),
      questionLearnPayload(subject, q.skill, q)
    );
    const body = document.getElementById("qBody");
    if (window.__diagKeyHandler) {
      window.removeEventListener("keydown", window.__diagKeyHandler);
      window.__diagKeyHandler = null;
    }
    if (q.type === "multi") {
      body.innerHTML = `<div class="options">${q.options
        .map(
          (opt, i) =>
            `<button type="button" class="option" data-i="${i}"><span class="opt-key">${
              i + 1
            }</span> ${escapeHtml(opt)}</button>`
        )
        .join("")}</div>`;
      body.querySelectorAll(".option").forEach((btn) => {
        btn.onclick = () => {
          if (revealed) return;
          const already = btn.classList.contains("selected");
          body.querySelectorAll(".option").forEach((b) => b.classList.remove("selected"));
          btn.classList.add("selected");
          answers[q.id] = Number(btn.dataset.i);
          if (already) document.getElementById("btnCheck")?.click();
        };
      });
      window.__diagKeyHandler = (e) => {
        if (revealed) return;
        if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA"))
          return;
        const n = Number(e.key);
        if (n >= 1 && n <= (q.options?.length || 0)) {
          body.querySelector(`.option[data-i="${n - 1}"]`)?.click();
        }
        if (e.key === "Enter") document.getElementById("btnCheck")?.click();
      };
      window.addEventListener("keydown", window.__diagKeyHandler);
    } else {
      body.innerHTML = `<input class="input-answer" id="typedAns" placeholder="Type your answer…" autocomplete="off" />`;
      const input = document.getElementById("typedAns");
      input.focus();
      input.addEventListener("input", () => {
        answers[q.id] = input.value;
      });
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") document.getElementById("btnCheck").click();
      });
    }

    function revealDiag(ok, fromIdk) {
      revealed = true;
      diagLog[index] = prevQEntry(q, { answer: fromIdk ? null : answers[q.id], ok, dontKnow: !!fromIdk });
      if (placer && typeof placer.record === "function") {
        placer.record(!!ok && !fromIdk);
        if (typeof placer.storeAnswer === "function") {
          placer.storeAnswer({ id: q.id, skill: q.skill, ok: !!ok && !fromIdk });
        }
      }
      if (window.__diagKeyHandler) {
        window.removeEventListener("keydown", window.__diagKeyHandler);
        window.__diagKeyHandler = null;
      }
      try {
        recordAdaptResult(profile(), subject, fromIdk ? "dontKnow" : ok ? "correct" : "wrong");
      } catch (_) {
        /* ignore */
      }
      const fb = document.getElementById("feedback");
      fb.className = `feedback ${ok ? "good" : "bad"}`;
      fb.innerHTML = answerFeedbackHtml(q, ok, {
        idk: !!fromIdk,
        lead: "Next questions will ease up.",
      });
      if (q.type === "multi") {
        body.querySelectorAll(".option").forEach((btn) => {
          const i = Number(btn.dataset.i);
          if (i === q.answer) btn.classList.add("correct");
          if (!fromIdk && i === answers[q.id] && !ok) btn.classList.add("wrong");
          btn.disabled = true;
        });
      }
      document.getElementById("btnCheck").disabled = true;
      const idk = document.getElementById("btnIdk");
      if (idk) idk.disabled = true;
      const nextBtn = document.getElementById("btnNext");
      nextBtn.style.display = "inline-flex";
      try {
        if (!profile().diagnostics) profile().diagnostics = {};
        profile().diagnostics[subject] = {
          ...(profile().diagnostics[subject] || {}),
          inProgress: true,
          answers: { ...answers },
          date: todayKey(),
        };
        autosaveSoon();
        persistDiag();
      } catch (_) {
        /* ignore */
      }
      if (ok && !fromIdk) {
        scheduleAutoNext(nextBtn);
      } else {
        nextBtn.focus();
      }
    }

    document.getElementById("btnIdk").onclick = () => {
      if (revealed) return;
      // Mark unanswered so scoring treats it as incorrect
      if (answers[q.id] === undefined) answers[q.id] = "__idk__";
      revealDiag(false, true);
    };

    document.getElementById("btnCheck").onclick = () => {
      if (revealed) return;
      if (answers[q.id] === undefined || answers[q.id] === "") {
        nudgePickAnswer();
        return;
      }
      const ok = checkAnswer(q, answers[q.id]);
      revealDiag(ok, false);
    };

    const idkBtn = document.getElementById("btnDontKnow");
    if (idkBtn) {
      idkBtn.onclick = () => {
        if (revealed) return;
        answers[q.id] = q.type === "multi" ? -1 : "__idk__";
        document.getElementById("btnCheck")?.click();
      };
    }

    document.getElementById("btnNext").onclick = () => {
      if (window.__diagKeyHandler) {
        window.removeEventListener("keydown", window.__diagKeyHandler);
        window.__diagKeyHandler = null;
      }
      if (placer) {
        const nxt = placer.done() ? null : placer.next();
        if (!nxt) finish();
        else {
          qs.push(nxt);
          index++;
          revealed = false;
          persistDiag();
          paint();
        }
      } else if (index + 1 >= qs.length) {
        finish();
      } else {
        index++;
        revealed = false;
        persistDiag();
        paint();
      }
    };
  }

  async function finish() {
    const finishSeq = navSeq;
    if (liveDiag && liveDiag.key === diagKey) {
      liveDiag.finished = true;
      liveDiag = null;
    }
    try {
      sessionStorage.removeItem(diagStore);
    } catch (_) {
      /* ignore */
    }
    const result = placer && typeof placer.finish === "function"
      ? placer.finish()
      : scoreDiagnostic(subject, state.activeLearner, answers);
    recordDiagnostic(profile(), subject, answers, result);
    try {
      await save({ quiet: false }); // toast: Progress saved ✓
    } catch (e) {
      console.error(e);
      try {
        await persistLearner(state, state.activeLearner);
        showSavedToast("Progress saved ✓");
      } catch (_) {
        /* ignore */
      }
    }
    if (!stillOnScreen(finishSeq)) return; // saved; child already left with Back
    go("diagnosticResult", { subject, result });
  }

  if (liveDiag && liveDiag.key === diagKey) liveDiag.paint = paint;
  paint();
}

function renderDiagnosticResult({ subject, result }) {
  if (!subject || !SUBJECTS[subject] || !result) return go("dashboard");
  const S = SUBJECTS[subject];
  const skillHtml = Object.entries(result.skillScores || {})
    .map(([id, score]) => {
      const name = SKILLS[subject]?.[id]?.name || id;
      return `
        <div class="skill-row">
          <label><span>${escapeHtml(name)}</span><span>${score}%</span></label>
          <div class="bar"><i style="width:${score}%"></i></div>
        </div>`;
    })
    .join("");

  appEl.innerHTML = `
    ${topbar()}
    <div class="card score-hero celebrate mb-2">
      <div class="q-meta">${S.emoji} ${S.name} placement complete</div>
      <div class="score-big">${result.score}%</div>
      <p>${result.correct} of ${result.total} correct</p>
      <p class="muted" style="color:var(--ok);font-weight:800">Automatically saved ✓</p>
      <p class="muted">${escapeHtml(randomEncouragement())}</p>
    </div>
    <div class="card mb-2">
      <h3 style="margin-top:0;font-family:var(--display)">How this placement went</h3>
      <div class="skill-bars">${skillHtml}</div>
      <p class="muted mt-1" style="font-size:0.85rem">${
        result.placedStage
          ? "This is today’s quiz, not the whole GCSE, and no grade is promised. " +
            (typeof subjectHasLessonProgress === "function" && subjectHasLessonProgress(profile(), subject)
              ? "You already have work in this subject, so your starting point stays where it is. The test suggested stage " +
                result.placedStage +
                " for anyone starting fresh."
              : "If this is a new subject for you, the course can start at stage " +
                result.placedStage +
                " of 6. A placement never starts higher than stage 4 (GCSE Core).")
          : "This is today’s quiz, not the whole GCSE. 100% here is not a grade 8 or 9, and no grade is promised."
      }</p>
    </div>
    <button class="btn btn-primary btn-lg btn-block" type="button" id="toCourse">See my personalised ${
      S.name
    } course →</button>
  `;
  bindShell();
  document.getElementById("toCourse").onclick = () => go("subject", { subject });
}

/** Teach-screen only. Never used on practice questions. */
function teachClipPanelHtml(mod, skipped, subject, skillId, stage) {
  if (skipped) return "";
  const vid = typeof getVideoForModule === "function" ? getVideoForModule(mod, subject, skillId, stage) : (typeof getVerifiedLessonVideo === "function" ? getVerifiedLessonVideo(subject, skillId, stage) : null);
  if (!vid) return "";
  const title = escapeHtml(vid.title || "Watch a clip");
  let media = "";
  if (vid.embed) {
    media = `<div class="clip-frame"><iframe src="${escapeHtml(
      vid.embed
    )}" title="${title}" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>` +
      (vid.url
        ? `<p class="clip-fallback muted"><a href="${escapeHtml(vid.url)}" target="_blank" rel="noopener noreferrer">Open “${title}” on YouTube (new tab)</a></p>`
        : "");
  } else if (vid.url) {
    media = `<p class="muted" style="margin:0 0 0.65rem">${title}</p>
      <a class="btn btn-secondary" href="${escapeHtml(
        vid.url
      )}" target="_blank" rel="noopener noreferrer">▶ Watch clip (new tab)</a>`;
  } else {
    media = `<p class="muted" style="margin:0 0 0.65rem">${title}</p>`;
  }
  return `
    <div class="clip-panel" id="teachClipPanel">
      <p class="clip-kicker">Watch a clip</p>
      ${media}
      <button type="button" class="btn btn-primary btn-lg clip-skip" id="btnSkipClip" style="margin-top:0.75rem">Skip →</button>
    </div>`;
}

// —— ADAPTIVE LESSON (Teach → Example → Practice → branch if stuck) ——
function coreClearedPracticeHtml(profile, subject, skillId, stage) {
  const course = profile && profile.courses && profile.courses[subject];
  const st = course && course.stages && (course.stages[stage] || course.stages["s" + stage]);
  const saved = !!(st && st.completed && st.completed[skillId]);
  const title = saved ? "This lesson is already saved" : "You have already got these right";
  const line = saved
    ? "The questions stay retired, so the same one does not come back. You can practise them again on purpose, or go back."
    : "Nothing repeats on its own. Have a practice go and get about 7 in every 10 if you still need this lesson to count.";
  const nextId =
    typeof nextLesson === "function" ? nextLesson(profile, subject, stage, skillId) : null;
  const nextTitle =
    nextId && typeof getLessonMeta === "function"
      ? getLessonMeta(subject, nextId, stage).title
      : nextId;
  return `
    <div class="phase-pill">Cleared</div>
    <h3 class="teach-heading">${title}</h3>
    <p class="muted">${line}</p>
    <div class="journey-actions" style="margin-top:1rem">
      ${
        nextId && nextId !== skillId
          ? `<button type="button" class="btn btn-primary" id="btnCoreNext">Next: ${escapeHtml(
              nextTitle || "continue"
            )} →</button>`
          : ""
      }
      <button type="button" class="${nextId && nextId !== skillId ? "btn btn-secondary" : "btn btn-primary"}" id="btnCorePractice">Practice these again</button>
      <button type="button" class="btn btn-secondary" id="btnCoreBack">Back to the subject</button>
    </div>`;
}

function renderLesson({ subject, skillId, stage }) {
  if (!state.activeLearner) return go("home");
  if (!subject || !SUBJECTS[subject] || !skillId) {
    return go(subject && SUBJECTS[subject] ? "subject" : "dashboard", { subject });
  }
  lastLessonSubject = subject;
  const p = profile();
  if (!p) return go("home");
  const stageNum =
    Number(stage) ||
    (p.courses?.[subject] ? getActiveStage(p, subject) : 1) ||
    1;
  const stageMeta =
    typeof courseStageMeta === "function"
      ? courseStageMeta(subject, stageNum)
      : COURSE_STAGES[stageNum] || COURSE_STAGES[1];
  if (!SKILLS[subject]?.[skillId]) {
    return go("subject", { subject });
  }
  const mod = getTeachModule(subject, skillId, stageNum, state.activeLearner);
  if (!mod) {
    return go("subject", { subject });
  }
  if (typeof canAccessStage === "function" && !canAccessStage(p, subject, stageNum)) {
    return go("subject", { subject });
  }

  const liveKey = `${state.activeLearner}:${subject}:${skillId}:${stageNum}`;
  if (lessonFinishLock && lessonFinishLock.key === liveKey) {
    // finishSession is already moving to the result or the next set
    return;
  }
  if (
    liveLesson &&
    liveLesson.key === liveKey &&
    liveLesson.session &&
    !liveLesson.session.finished &&
    typeof liveLesson.paint === "function"
  ) {
    liveLesson.paint();
    return;
  }

  // Revising a finished lesson? Offer a fast skip to practice.
  let isRevise = false;
  try {
    const st = p.courses?.[subject]?.stages?.[stageNum];
    isRevise = !!(st?.completed && st.completed[skillId]);
  } catch (_) {
    isRevise = false;
  }

  const session = createTutorSession(
    subject,
    skillId,
    state.activeLearner,
    stageNum
  );
  if (!session) {
    return go("subject", { subject });
  }
  let answerVal = null;
  let revealed = false;
  let finishing = false;
  let journeyHold = false;
  let coreHold = false;
  let clipSkippedThisLesson = false;
  try {
    clipSkippedThisLesson = !!(
      typeof hasSkippedVideo === "function" &&
      hasSkippedVideo(p, state.activeLearner, subject, skillId, stageNum)
    );
  } catch (_) {
    clipSkippedThisLesson = false;
  }
  liveLesson = { key: liveKey, session, paint: null };

  const mini =
    typeof getMiniLesson === "function"
      ? getMiniLesson(subject, skillId, stageNum)
      : null;

  function lessonQuestionText() {
    if (mini) {
      if (session.phase === "goal") return mini.goal || "";
      if (session.phase === "teach") return mini.title || mod.title || "";
      if (session.phase === "example") return (mini.example && mini.example.title) || "";
      const mq =
        typeof currentMiniQuestion === "function"
          ? currentMiniQuestion(session, mini)
          : null;
      if (mq) return mq.q || "";
    }
    if (session.phase === "teach") return mod.title || "";
    if (session.phase === "example") return (mod.example && mod.example.title) || "";
    const list = currentPracticeList(session);
    const q = list[session.practiceIndex];
    return (q && q.q) || "";
  }

  function skipLessonStep() {
    if (window.__autoNextTimer) {
      clearTimeout(window.__autoNextTimer);
      window.__autoNextTimer = null;
    }
    if (mini && typeof miniLessonNextPhase === "function") {
      if (typeof stopSpeaking === "function") stopSpeaking();
      if (session.phase === "prereq" || session.phase === "guided" || session.phase === "exit") {
        if (revealed) {
          const advBtn = document.getElementById("btnAdvance");
          if (advBtn) {
            advBtn.click();
            return;
          }
        }
        advanceMiniQuestion();
        return;
      }
      if (session.phase === "example") {
        const steps = (mini.example && mini.example.steps) || [];
        if ((Number(session.exampleStep) || 0) < steps.length - 1) {
          session.exampleStep = (Number(session.exampleStep) || 0) + 1;
          if (typeof persistQuizSession === "function") persistQuizSession(session);
          paint();
          return;
        }
      }
      if (session.phase === "practice") {
        /* fall through to the usual practice skip */
      } else {
        const next = miniLessonNextPhase(mini, session.phase);
        if (next === "complete") {
          finishSession();
          return;
        }
        session.phase = next;
        if (next === "practice" && session.practiceIndex == null) session.practiceIndex = 0;
        answerVal = null;
        revealed = false;
        session.hintShown = false;
        if (typeof persistQuizSession === "function") persistQuizSession(session);
        paint();
        return;
      }
    }
    if (session.phase === "teach") {
      if (typeof stopSpeaking === "function") stopSpeaking();
      session.phase = "example";
      if (typeof persistQuizSession === "function") persistQuizSession(session);
      paint();
      return;
    }
    if (session.phase === "example") {
      session.phase = mini && mini.guided && mini.guided.length ? "guided" : "practice";
      if (session.practiceIndex == null) session.practiceIndex = 0;
      answerVal = null;
      revealed = false;
      if (typeof persistQuizSession === "function") persistQuizSession(session);
      paint();
      return;
    }
    if (journeyHold || coreHold || !currentPracticeList(session)[session.practiceIndex]) {
      leaveLessonToSubject(subject, session);
      return;
    }
    if (revealed) {
      const advBtn = document.getElementById("btnAdvance");
      if (advBtn) {
        advBtn.click();
        return;
      }
    }
    session.practiceIndex = (Number(session.practiceIndex) || 0) + 1;
    answerVal = null;
    revealed = false;
    if (!currentPracticeList(session)[session.practiceIndex]) {
      if (mini && mini.exit && !session.exitDone) {
        session.phase = "exit";
        answerVal = null;
        revealed = false;
        if (typeof persistQuizSession === "function") persistQuizSession(session);
        paint();
        return;
      }
      finishSession();
      return;
    }
    if (typeof persistQuizSession === "function") persistQuizSession(session);
    paint();
  }

  function goMiniPhase(next) {
    if (typeof stopSpeaking === "function") stopSpeaking();
    if (next === "complete") {
      finishSession();
      return;
    }
    session.phase = next;
    if (next === "practice" && (session.practiceIndex == null)) session.practiceIndex = 0;
    answerVal = null;
    revealed = false;
    session.hintShown = false;
    if (typeof persistQuizSession === "function") persistQuizSession(session);
    paint();
  }

  function advanceMiniQuestion() {
    if (!mini) return;
    if (session.phase === "prereq") {
      session.prereqIndex = (Number(session.prereqIndex) || 0) + 1;
      if (session.prereqIndex >= (mini.prereq || []).length) {
        goMiniPhase("teach");
        return;
      }
    } else if (session.phase === "guided") {
      session.guidedIndex = (Number(session.guidedIndex) || 0) + 1;
      if (session.guidedIndex >= (mini.guided || []).length) {
        goMiniPhase("practice");
        return;
      }
    } else if (session.phase === "exit") {
      session.exitDone = true;
      goMiniPhase("complete");
      return;
    }
    answerVal = null;
    revealed = false;
    session.hintShown = false;
    if (typeof persistQuizSession === "function") persistQuizSession(session);
    paint();
  }

  function paint() {
    scrollToTopOnNewQuestion(`lesson:${liveKey}:${session.phase}:${session.practiceIndex}:${session.prereqIndex || 0}:${session.guidedIndex || 0}:${session.exampleStep || 0}`);
    if (session.finished || session.phase === "complete") {
      finishSession();
      return;
    }
    const prog = sessionProgress(session);
    const skillName = SKILLS[subject]?.[skillId]?.name || skillId;
    const saved =
      typeof savedStageProgress === "function"
        ? savedStageProgress(profile(), subject, stageNum)
        : null;
    const savedLine =
      saved && saved.total
        ? `<p class="quiz-saved">${escapeHtml(saved.emoji)} Saved: <strong>${saved.done} of ${
            saved.total
          }</strong> ${escapeHtml(saved.name)} lessons done</p>`
        : "";
    let bodyHtml = "";

    if (
      mini &&
      typeof miniLessonBodyHtml === "function" &&
      ["goal", "prereq", "teach", "example", "guided", "exit"].indexOf(session.phase) !== -1
    ) {
      bodyHtml = miniLessonBodyHtml({
        mini,
        session,
        stageName: stageMeta.name,
        isRevise,
        escapeHtml,
        speakEnabled: typeof getVoicePrefs === "function" && getVoicePrefs().enabled,
      });
    } else if (session.phase === "teach") {
      bodyHtml = `
        <div class="phase-pill">📖 Teach · ${escapeHtml(stageMeta.name)}${
        isRevise ? " · revise" : ""
      }</div>
        <img class="lesson-illust" src="${illustFor("teach").src}" alt="${escapeHtml(
        illustFor("teach").alt
      )}" />
        ${
          typeof lessonFunFactHtml === "function"
            ? lessonFunFactHtml(subject, skillId, stageNum)
            : ""
        }
        <h3 class="teach-heading">${escapeHtml(mod.title)}</h3>
        <p class="muted">${escapeHtml(mod.blurb)}</p>
        ${mod.teach.visual ? `<div class="visual-wrap">${mod.teach.visual}</div>` : ""}
        ${teachClipPanelHtml(mod, clipSkippedThisLesson, subject, skillId, stageNum)}
        <ul class="teach-points" id="teachPointsList">
          ${mod.teach.points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join("")}
        </ul>
        ${
          typeof getVoicePrefs === "function" && getVoicePrefs().enabled
            ? `<div class="mt-1" style="display:flex;gap:0.5rem;flex-wrap:wrap">
          <button type="button" class="btn btn-secondary" data-speak
            data-speak-src="#teachPointsList" data-voice-label="🔊 Hear this lesson">
            🔊 Hear this lesson
          </button>
        </div>`
            : ""
        }
        <div class="mt-2" style="display:flex;gap:0.5rem;flex-wrap:wrap">
          <button class="btn btn-primary btn-lg" type="button" id="btnAdvance">Got it — show example →</button>
          ${
            isRevise
              ? `<button class="btn btn-secondary btn-lg" type="button" id="btnSkipPractice">⚡ Skip to practice</button>`
              : ""
          }
        </div>`;
    } else if (session.phase === "example") {
      bodyHtml = `
        <div class="phase-pill">✏️ Example</div>
        <h3 class="teach-heading">${escapeHtml(mod.example.title)}</h3>
        <ol class="teach-steps">
          ${mod.example.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
        </ol>
        <div class="mt-2" style="display:flex;gap:0.5rem;flex-wrap:wrap">
          <button class="btn btn-primary btn-lg" type="button" id="btnAdvance">I'm ready to practise →</button>
          ${
            isRevise
              ? `<button class="btn btn-secondary" type="button" id="btnSkipPractice">⚡ Skip to practice</button>`
              : ""
          }
        </div>`;
    } else {
      // practice — linear queue only (never restarts from Q1)
      const list = currentPracticeList(session);
      const q = list[session.practiceIndex];
      if (
        !q &&
        typeof georgeIsJourneySubject === "function" &&
        georgeIsJourneySubject(subject) &&
        typeof journeyEmptyPracticeHtml === "function"
      ) {
        journeyHold = true;
        coreHold = false;
        bodyHtml = journeyEmptyPracticeHtml(profile(), subject, skillId, stageNum);
      } else if (!q && !session.practiceTotal) {
        journeyHold = false;
        coreHold = true;
        bodyHtml = coreClearedPracticeHtml(profile(), subject, skillId, stageNum);
      } else if (!q) {
        journeyHold = false;
        coreHold = false;
        session.phase = "complete";
        session.finished = true;
        finishSession();
        return;
      } else {
      journeyHold = false;
      coreHold = false;
      const isHelp = q._src === "help" || q._diff === 0;
      const eased = !!session.easedAfterIdk;
      const journeyPill = q._retry
        ? "Retry — you missed this one"
        : q._deliberate
          ? "Practice lap — you asked to see this again"
          : "";
      bodyHtml = `
        <div class="phase-pill">${
          journeyPill
            ? journeyPill
            : isHelp || eased
            ? "🛟 Easier question"
            : q._src === "stretch" || (Number(q._diff) || 1) >= 2
              ? "🔥 Harder question"
              : "🎯 Practice"
        }</div>
        ${
          eased && isHelp
            ? `<p class="adapt-hint muted">Because you said “I don’t know”, the next ones are easier.</p>`
            : session.hardenedAfterCorrect && (q._src === "stretch" || (Number(q._diff) || 1) >= 2)
              ? `<p class="adapt-hint muted">You’re flying — these ones are harder now.</p>`
              : ""
        }
        ${
          q.passage
            ? `<blockquote class="passage">${escapeHtml(q.passage)}</blockquote>`
            : ""
        }
        <h3 class="teach-heading">${escapeHtml(q.q)}</h3>
        ${
          subject === "investing"
            ? `<p class="muted journey-disclaimer">Learning only — not financial advice. A parent decides what happens to real money.</p>`
            : ""
        }
        <div id="qBody"></div>
        ${learnAboutButtonHtml()}
        ${adaptHintHtml(subject)}
        <div id="feedback"></div>
        <div id="aiHelpBox"></div>
        <div class="mt-2" style="display:flex;gap:0.5rem;flex-wrap:wrap">
          <button class="btn btn-primary" type="button" id="btnCheck">Check</button>
          ${idkButtonHtml()}
          <button class="btn btn-ok" type="button" id="btnAdvance" style="display:none">Next →</button>
        </div>`;
      }
    }

    appEl.innerHTML = `
      ${topbar()}
      <button class="btn btn-ghost mb-1" type="button" id="btnBackToSubject">← Back to ${escapeHtml(
        SUBJECTS[subject].name
      )}</button>
      <div class="quiz-header">
        <div>
          <div class="q-meta">${SUBJECTS[subject].emoji} ${escapeHtml(
      stageMeta.emoji + " " + stageMeta.name
    )} · ${escapeHtml(skillName)}</div>
          <strong>${escapeHtml(mod.title)}</strong>
          ${savedLine}
        </div>
        <div class="quiz-this-lesson">
          <div class="muted" style="font-size:0.75rem;margin-bottom:0.25rem">This lesson · ${escapeHtml(
            prog.label
          )} · ${prog.pct}%</div>
          <div class="progress-track"><span style="width:${prog.pct}%"></span></div>
        </div>
      </div>
      <div class="card question-card tutor-card">${bodyHtml}${reportButtonHtml()}</div>
      <button class="btn btn-ghost mt-1" type="button" id="btnExitLesson">Exit lesson</button>
    `;
    bindShell();
    attachPrevQuestion(() => {
      const log = Array.isArray(session.answerLog) ? session.answerLog : [];
      // Once this question is answered, its own entry is last — show the one before
      const at = revealed ? log.length - 2 : log.length - 1;
      return at >= 0 ? log[at] : null;
    });
    bindReport({
      section: SUBJECTS[subject].name,
      lesson: mod.title,
      stage: stageMeta.name,
      screen:
        session.phase === "goal"
          ? "Goal"
          : session.phase === "prereq"
            ? "Ready check"
            : session.phase === "teach"
              ? "Teach"
              : session.phase === "example"
                ? "Example"
                : session.phase === "guided"
                  ? "Guided practice"
                  : session.phase === "exit"
                    ? "End check"
                    : "Question",
      question: lessonQuestionText(),
      onSkip: skipLessonStep,
    });
    const backToSubject = () => leaveLessonToSubject(subject, session);
    document.getElementById("btnBackToSubject").onclick = backToSubject;
    document.getElementById("btnExitLesson").onclick = backToSubject;
    document.getElementById("btnSkipClip")?.addEventListener("click", () => {
      clipSkippedThisLesson = true;
      session.videoShown = true;
      try {
        if (typeof markVideoSkipped === "function") {
          markVideoSkipped(profile(), state.activeLearner, subject, skillId, stageNum);
        }
      } catch (_) {
        /* ignore */
      }
      const panel = document.getElementById("teachClipPanel");
      if (panel) panel.remove();
      save({ quiet: true }).catch(() => {});
    });

    const adv = document.getElementById("btnAdvance");
    if (typeof bindSpeakButtons === "function") bindSpeakButtons(appEl);

    const skipP = document.getElementById("btnSkipPractice");
    if (skipP) {
      skipP.onclick = () => {
        if (typeof stopSpeaking === "function") stopSpeaking();
        session.phase = "practice";
        session.practiceIndex = 0;
        answerVal = null;
        revealed = false;
        paint();
      };
    }

    if (mini && adv && session.phase === "goal") {
      adv.onclick = () =>
        goMiniPhase(mini.prereq && mini.prereq.length ? "prereq" : "teach");
    } else if (mini && adv && session.phase === "teach") {
      adv.onclick = () => goMiniPhase("example");
    } else if (mini && adv && session.phase === "example") {
      adv.onclick = () => {
        const steps = (mini.example && mini.example.steps) || [];
        if ((Number(session.exampleStep) || 0) < steps.length - 1) {
          session.exampleStep = (Number(session.exampleStep) || 0) + 1;
          if (typeof persistQuizSession === "function") persistQuizSession(session);
          paint();
          return;
        }
        goMiniPhase(mini.guided && mini.guided.length ? "guided" : "practice");
      };
    } else if (adv && session.phase === "teach") {
      adv.onclick = () => {
        if (typeof stopSpeaking === "function") stopSpeaking();
        session.phase = "example";
        if (typeof persistQuizSession === "function") persistQuizSession(session);
        paint();
      };
    } else if (adv && session.phase === "example") {
      adv.onclick = () => {
        session.phase = "practice";
        if (session.practiceIndex == null) session.practiceIndex = 0;
        answerVal = null;
        revealed = false;
        if (typeof persistQuizSession === "function") persistQuizSession(session);
        paint();
      };
    }

    if (mini && (session.phase === "prereq" || session.phase === "guided" || session.phase === "exit")) {
      wireMiniQuestion();
    }

    if (journeyHold) {
      const refill = (mode) => {
        session.queue = buildJourneyQueue(mod, profile(), subject, {
          skillId,
          stage: stageNum,
          learnerId: state.activeLearner,
          mode,
        });
        session.practiceIndex = 0;
        session.phase = "practice";
        session.finished = false;
        journeyHold = false;
        answerVal = null;
        revealed = false;
        paint();
      };
      document.getElementById("btnJourneyRetry")?.addEventListener("click", () => refill("retry"));
      document.getElementById("btnJourneyLap")?.addEventListener("click", () => refill("lap"));
    }

    if (coreHold) {
      document.getElementById("btnCoreNext")?.addEventListener("click", () => {
        const nextId =
          typeof nextLesson === "function"
            ? nextLesson(profile(), subject, stageNum, skillId)
            : null;
        if (nextId && nextId !== skillId) {
          go("lesson", { subject, skillId: nextId, stage: stageNum });
        } else {
          leaveLessonToSubject(subject, session);
        }
      });
      document.getElementById("btnCorePractice")?.addEventListener("click", () => {
        session.queue = buildAdaptivePracticeQueue(mod, profile(), subject, {
          skillId,
          stage: stageNum,
          learnerId: state.activeLearner,
          deliberate: true,
        });
        session.practiceIndex = 0;
        session.phase = "practice";
        session.finished = false;
        coreHold = false;
        answerVal = null;
        revealed = false;
        paint();
      });
      document.getElementById("btnCoreBack")?.addEventListener("click", () => {
        leaveLessonToSubject(subject, session);
      });
    }

    if (session.phase === "practice" && !journeyHold && !coreHold) {
      wirePracticeQuestion();
    }
  }

  function wireMiniQuestion() {
    const q = currentMiniQuestion(session, mini);
    const body = document.getElementById("qBody");
    if (!body || !q) return;
    answerVal = null;
    revealed = false;
    if (session._keyHandler) {
      window.removeEventListener("keydown", session._keyHandler);
      session._keyHandler = null;
    }
    const doCheck = () => document.getElementById("btnCheck")?.click();
    if (q.type === "multi") {
      body.innerHTML = `<div class="options">${q.options
        .map(
          (opt, i) =>
            `<button type="button" class="option" data-i="${i}"><span class="opt-key">${
              i + 1
            }</span> ${escapeHtml(opt)}</button>`
        )
        .join("")}</div>`;
      body.querySelectorAll(".option").forEach((btn) => {
        btn.onclick = () => {
          if (revealed) return;
          const already = btn.classList.contains("selected");
          body.querySelectorAll(".option").forEach((b) => b.classList.remove("selected"));
          btn.classList.add("selected");
          answerVal = Number(btn.dataset.i);
          if (already) doCheck();
        };
      });
      session._keyHandler = (e) => {
        if (revealed) return;
        if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
        const n = Number(e.key);
        if (n >= 1 && n <= (q.options?.length || 0)) {
          const btn = body.querySelector(`.option[data-i="${n - 1}"]`);
          if (btn) btn.click();
        }
        if (e.key === "Enter") doCheck();
      };
      window.addEventListener("keydown", session._keyHandler);
    } else {
      body.innerHTML = `<input class="input-answer" id="typedAns" placeholder="Type your answer…" autocomplete="off" />`;
      const input = document.getElementById("typedAns");
      input.focus();
      input.oninput = () => {
        answerVal = input.value;
      };
      input.onkeydown = (e) => {
        if (e.key === "Enter") doCheck();
      };
    }

    const hintBtn = document.getElementById("btnMiniHint");
    if (hintBtn) {
      hintBtn.onclick = () => {
        session.hintShown = true;
        if (typeof persistQuizSession === "function") persistQuizSession(session);
        paint();
      };
    }

    const checkBtn = document.getElementById("btnCheck");
    if (checkBtn) {
      checkBtn.onclick = () => {
        if (revealed) return;
        if (answerVal === null || answerVal === "") {
          nudgePickAnswer();
          return;
        }
        revealed = true;
        if (session._keyHandler) {
          window.removeEventListener("keydown", session._keyHandler);
          session._keyHandler = null;
        }
        const ok = checkAnswer(q, answerVal);
        if (session.phase === "guided" || session.phase === "exit") {
          handlePracticeAnswer(session, q, answerVal);
        }
        logAnsweredQuestion(session, q, answerVal, ok, false);
        const fb = document.getElementById("feedback");
        if (fb) {
          fb.className = `feedback ${ok ? "good" : "bad"}`;
          fb.innerHTML = answerFeedbackHtml(q, ok);
        }
        if (q.type === "multi") {
          body.querySelectorAll(".option").forEach((btn) => {
            const i = Number(btn.dataset.i);
            if (i === q.answer) btn.classList.add("correct");
            if (i === answerVal && !ok) btn.classList.add("wrong");
            btn.disabled = true;
          });
        }
        const advBtn = document.getElementById("btnAdvance");
        if (advBtn) {
          const lastPrereq =
            session.phase === "prereq" &&
            (Number(session.prereqIndex) || 0) >= (mini.prereq || []).length - 1;
          const lastGuided =
            session.phase === "guided" &&
            (Number(session.guidedIndex) || 0) >= (mini.guided || []).length - 1;
          advBtn.style.display = "inline-flex";
          advBtn.textContent =
            session.phase === "exit"
              ? "Finish lesson →"
              : lastPrereq
                ? "Show the lesson →"
                : lastGuided
                  ? "I'm ready to practise →"
                  : "Next →";
          advBtn.onclick = () => advanceMiniQuestion();
          if (ok) scheduleAutoNext(advBtn);
          else advBtn.focus();
        }
        if (!ok && session.phase === "prereq" && mini.bridge) {
          const box = document.getElementById("miniBridge");
          if (box) {
            box.innerHTML = `
              <div class="mini-bridge">
                <p>This idea builds on <strong>${escapeHtml(mini.bridge.label)}</strong>. ${escapeHtml(
              mini.bridge.reason || ""
            )} You can try that lesson first, or carry on and I'll explain.</p>
                <div style="display:flex;gap:0.5rem;flex-wrap:wrap">
                  <button class="btn btn-secondary" type="button" id="btnMiniBridge">Try ${escapeHtml(
                    mini.bridge.label
                  )} first</button>
                  <button class="btn btn-ghost" type="button" id="btnMiniContinue">Explain it anyway</button>
                </div>
              </div>`;
            document.getElementById("btnMiniBridge").onclick = () => {
              go("lesson", {
                subject: mini.bridge.subject,
                skillId: mini.bridge.skillId,
                stage: mini.bridge.stage,
              });
            };
            document.getElementById("btnMiniContinue").onclick = () => {
              goMiniPhase("teach");
            };
          }
        }
        if (typeof persistQuizSession === "function") persistQuizSession(session);
      };
    }
  }

  function wirePracticeQuestion() {
    const list = currentPracticeList(session);
    const q = list[session.practiceIndex];
    answerVal = null;
    revealed = false;
    const body = document.getElementById("qBody");
    if (!body || !q) return;

    bindLearnAbout(
      document.getElementById("btnLearnAbout"),
      questionLearnPayload(subject, skillId, q)
    );

    // Clean any prior keyboard binding for this lesson paint
    if (session._keyHandler) {
      window.removeEventListener("keydown", session._keyHandler);
      session._keyHandler = null;
    }

    const doCheck = () => document.getElementById("btnCheck")?.click();

    if (q.type === "multi") {
      body.innerHTML = `<div class="options">${q.options
        .map(
          (opt, i) =>
            `<button type="button" class="option" data-i="${i}"><span class="opt-key">${
              i + 1
            }</span> ${escapeHtml(opt)}</button>`
        )
        .join("")}</div>`;
      body.querySelectorAll(".option").forEach((btn) => {
        btn.onclick = () => {
          if (revealed) return;
          const already = btn.classList.contains("selected");
          body.querySelectorAll(".option").forEach((b) =>
            b.classList.remove("selected")
          );
          btn.classList.add("selected");
          answerVal = Number(btn.dataset.i);
          // Double-tap same option = check (speed)
          if (already) doCheck();
        };
      });
      session._keyHandler = (e) => {
        if (revealed) return;
        if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA"))
          return;
        const n = Number(e.key);
        if (n >= 1 && n <= (q.options?.length || 0)) {
          const btn = body.querySelector(`.option[data-i="${n - 1}"]`);
          if (btn) btn.click();
        }
        if (e.key === "Enter") doCheck();
      };
      window.addEventListener("keydown", session._keyHandler);
    } else {
      body.innerHTML = `<input class="input-answer" id="typedAns" placeholder="Type your answer…" autocomplete="off" />`;
      const input = document.getElementById("typedAns");
      input.focus();
      input.oninput = () => {
        answerVal = input.value;
      };
      input.onkeydown = (e) => {
        if (e.key === "Enter") doCheck();
      };
    }

    function afterAnswerReveal(ok, fromIdk) {
      logAnsweredQuestion(session, q, fromIdk ? null : answerVal, ok, !!fromIdk);
      if (typeof persistQuizSession === "function") persistQuizSession(session);
      const fb = document.getElementById("feedback");
      fb.className = `feedback ${ok ? "good" : "bad"}`;
      if (fromIdk) {
        const lv =
          typeof adaptLevelLabel === "function"
            ? adaptLevelLabel(session.adaptLevel)
            : "easier";
        const nextIsEasy =
          session.queue &&
          session.queue[session.practiceIndex + 1] &&
          (session.queue[session.practiceIndex + 1]._src === "help" ||
            session.queue[session.practiceIndex + 1]._diff === 0);
        fb.innerHTML = answerFeedbackHtml(q, false, {
          idk: true,
          lead: `Next questions are easier now (${escapeHtml(lv)})${
            nextIsEasy ? " · 🛟 help question coming up" : ""
          }.`,
        });
      } else {
        const journeySubject =
          typeof georgeIsJourneySubject === "function" &&
          georgeIsJourneySubject(session.subject);
        if (!journeySubject && ok && typeof hardenRemainingQueue === "function") {
          const trail = (session.history || []).slice().reverse();
          let consec = 0;
          for (const h of trail) {
            if (h && h.ok && !h.dontKnow) consec++;
            else break;
          }
          const remainingQs = (session.queue || []).slice(session.practiceIndex + 1);
          const remainingEasy =
            remainingQs.length > 0 &&
            remainingQs.every((item) => (Number(item._diff) || 1) < 2);
          if ((consec >= 3 || (Number(session.adaptLevel) || 0) >= 1) && remainingEasy) {
            hardenRemainingQueue(session, mod);
          }
        }
        const nextQ =
          session.queue && session.queue[session.practiceIndex + 1];
        const nextHarder =
          !journeySubject &&
          ok &&
          nextQ &&
          (nextQ._src === "stretch" || (Number(nextQ._diff) || 1) >= 2);
        fb.innerHTML = answerFeedbackHtml(q, ok, {
          extra: nextHarder ? " · 🔥 harder question coming up" : "",
        });
      }

      if (q.type === "multi") {
        body.querySelectorAll(".option").forEach((btn) => {
          const i = Number(btn.dataset.i);
          if (i === q.answer) btn.classList.add("correct");
          if (!fromIdk && i === answerVal && !ok) btn.classList.add("wrong");
          btn.disabled = true;
        });
      }
      const checkBtn = document.getElementById("btnCheck");
      const idkBtn = document.getElementById("btnIdk");
      if (checkBtn) checkBtn.disabled = true;
      if (idkBtn) idkBtn.disabled = true;
      autosaveSoon();

      const advBtn = document.getElementById("btnAdvance");
      const remaining = session.queue.length - session.practiceIndex - 1;
      const journeySubject =
        typeof georgeIsJourneySubject === "function" &&
        georgeIsJourneySubject(session.subject);
      const willInject =
        !journeySubject &&
        !ok &&
        mod.struggle?.practice?.length &&
        !session.helpShownForIndex[session.practiceIndex];
      const mightExtend =
        !journeySubject &&
        ok &&
        remaining <= 0 &&
        (session.extendedHarder || 0) < 2 &&
        ((session.practiceCorrect / Math.max(1, session.practiceTotal) >= 0.7) ||
          (Number(session.adaptLevel) || 0) >= 1);
      advBtn.style.display = "inline-flex";
      advBtn.textContent =
        remaining <= 0 && !willInject && !mightExtend ? "Finish lesson →" : "Next →";
      advBtn.onclick = () => {
        const result = advanceAfterAnswer(session, ok);
        if (typeof persistQuizSession === "function") persistQuizSession(session);
        if (result.done || session.finished || session.phase === "complete") {
          finishSession();
          return;
        }
        answerVal = null;
        revealed = false;
        paint();
      };
      if (ok && !fromIdk) {
        scheduleAutoNext(advBtn);
      } else {
        advBtn.focus();
      }
    }

    document.getElementById("btnIdk").onclick = () => {
      if (revealed) return;
      revealed = true;
      if (session._keyHandler) {
        window.removeEventListener("keydown", session._keyHandler);
        session._keyHandler = null;
      }
      handleDontKnow(session, q);
      afterAnswerReveal(false, true);
    };

    document.getElementById("btnCheck").onclick = async () => {
      if (revealed) return;
      if (answerVal === null || answerVal === "") {
        nudgePickAnswer();
        return;
      }
      revealed = true;
      if (session._keyHandler) {
        window.removeEventListener("keydown", session._keyHandler);
        session._keyHandler = null;
      }
      const ok = handlePracticeAnswer(session, q, answerVal);
      afterAnswerReveal(ok, false);

      if (!ok && isAiConfigured()) {
        const box = document.getElementById("aiHelpBox");
        if (box) {
          box.innerHTML = `<p class="muted" style="font-size:0.85rem">✨ Getting an extra tip…</p>`;
          try {
            const text = await grokStruggleHelp({
              learnerMeta: learner(),
              subject: SUBJECTS[subject].name,
              skillName: SKILLS[subject][skillId].name,
              question: q.q,
              userAnswer:
                q.type === "multi" ? q.options[answerVal] : String(answerVal),
              correctExplain: q.explain,
            });
            box.innerHTML = `<div class="ai-bubble"><strong>✨ AI tip</strong><p>${escapeHtml(
              text
            ).replace(/\n/g, "<br>")}</p></div>`;
          } catch {
            box.innerHTML = "";
          }
        }
      }
    };

    const idkLesson = document.getElementById("btnDontKnow");
    if (idkLesson) {
      idkLesson.onclick = () => {
        if (revealed) return;
        answerVal = q.type === "multi" ? -1 : "__idk__";
        document.getElementById("btnCheck")?.click();
      };
    }
  }

  async function finishSession() {
    if (finishing) return;
    finishing = true;
    const finishSeq = navSeq;
    session.finished = true;
    session.phase = "complete";
    lessonFinishLock = { key: liveKey, subject, skillId, stage: stageNum, at: Date.now() };
    if (liveLesson && liveLesson.key === liveKey) liveLesson = null;
    if (typeof clearQuizSession === "function") {
      clearQuizSession(state.activeLearner, subject, skillId, stageNum);
    }
    try {
      if (typeof rememberAskedQuestions === "function") {
        rememberAskedQuestions(profile(), subject, session.queue || []);
      }
    } catch (_) {
      /* ignore */
    }
    if (session._keyHandler) {
      window.removeEventListener("keydown", session._keyHandler);
      session._keyHandler = null;
    }
    const scorePct = scoreSession(session);
    const passed =
      typeof lessonCountsAsDone === "function"
        ? lessonCountsAsDone(scorePct)
        : scorePct >= 70;
    if (passed) {
      recordLesson(profile(), subject, skillId, scorePct, stageNum);
      if (typeof journeyAwardLesson === "function") {
        try {
          journeyAwardLesson(profile(), subject, skillId, stageNum, scorePct);
        } catch (_) {
          /* ignore */
        }
      }
    }
    // Store adaptive stats
    if (!profile().tutorStats) profile().tutorStats = {};
    profile().tutorStats[`${subject}:${skillId}:s${stageNum}`] = {
      wrong: session.totalWrong,
      struggle: session.struggleUsed,
      video: session.videoShown,
      at: todayKey(),
      stage: stageNum,
    };
    // AI coach memory
    const title =
      getLessonMeta(subject, skillId, stageNum).title || skillId;
    if (typeof recordTutorWin === "function") {
      recordTutorWin(profile(), subject, skillId, scorePct, title);
    }
    if (
      typeof recordTutorStruggle === "function" &&
      (session.struggleUsed || session.totalWrong >= 2)
    ) {
      recordTutorStruggle(profile(), subject, skillId, title);
    }
    const mem = ensureTutorMemory(profile());
    mem.lastSubject = subject;
    mem.lastSkillId = skillId;
    mem.lastStage = stageNum;
    try {
      await save({ quiet: false });
    } catch (e) {
      console.error(e);
      try {
        await persistLearner(state, state.activeLearner);
        showSavedToast("Progress saved ✓");
      } catch (_) {
        /* ignore */
      }
    }
    // A lesson counts at 70% or better (about 3 out of 4).
    if (passed) {
      try {
        const course = profile().courses?.[subject];
        if (course) {
          const migrated = migrateCourseEntry(course);
          profile().courses[subject] = migrated;
          const st = migrated.stages[stageNum];
          if (st) {
            if (!st.completed || typeof st.completed !== "object" || Array.isArray(st.completed)) {
              st.completed = {};
            }
            if (!st.completed[skillId]) {
              st.completed[skillId] = {
                score: scorePct,
                date: todayKey(),
                stage: stageNum,
              };
            }
          }
        }
      } catch (_) {
        /* ignore */
      }
    }
    // Saved locally already. If the child tapped Back while the cloud save was
    // running, stay where they went — don't pull them back to the result.
    if (!stillOnScreen(finishSeq)) {
      setTimeout(() => {
        if (lessonFinishLock && lessonFinishLock.key === liveKey) lessonFinishLock = null;
      }, 0);
      return;
    }
    // If this lesson finished the whole level, celebrate FIRST — don't silently skip ahead
    const stageDoneNow = isStageComplete(profile(), subject, stageNum);
    if (stageDoneNow) {
      go("levelComplete", {
        subject,
        stage: stageNum,
        skillId,
        scorePct,
      });
      setTimeout(() => {
        if (lessonFinishLock && lessonFinishLock.key === liveKey) lessonFinishLock = null;
      }, 0);
      return;
    }

    const nextSkill = nextLesson(profile(), subject, stageNum, skillId);
    go("lessonResult", {
      subject,
      skillId,
      scorePct,
      correctCount: session.practiceCorrect,
      total: session.practiceTotal,
      struggle: session.struggleUsed,
      stage: stageNum,
      nextSkill: nextSkill === skillId ? null : nextSkill,
    });
    setTimeout(() => {
      if (lessonFinishLock && lessonFinishLock.key === liveKey) lessonFinishLock = null;
    }, 0);
  }

  if (liveLesson && liveLesson.key === liveKey) liveLesson.paint = paint;
  paint();
}

/**
 * Big celebration when a stage/level bar hits 100%.
 * One clear button unlocks the next level (or sends them back if the pathway is done).
 */
function renderLevelComplete({ subject, stage, skillId, scorePct }) {
  if (!state.activeLearner || !SUBJECTS[subject]) return go("dashboard");
  const p = profile();
  const L = learner();
  const stageNum = Number(stage) || getActiveStage(p, subject) || 1;
  const stageMeta =
    typeof courseStageMeta === "function"
      ? courseStageMeta(subject, stageNum)
      : COURSE_STAGES[stageNum] || COURSE_STAGES[1];
  const maxS =
    typeof maxStageWithContent === "function"
      ? maxStageWithContent(subject)
      : MAX_COURSE_STAGE;
  const nextStage = stageNum < maxS ? stageNum + 1 : null;
  const nextOpen =
    !!nextStage &&
    (typeof canAccessStage !== "function" || canAccessStage(p, subject, nextStage));
  const waitWhy =
    nextStage && !nextOpen && typeof stageUnlockBlock === "function"
      ? stageUnlockBlock(p, subject, stageNum)
      : "";
  const nextMeta = nextStage
    ? typeof courseStageMeta === "function"
      ? courseStageMeta(subject, nextStage)
      : COURSE_STAGES[nextStage]
    : null;
  const celeb =
    state.activeLearner === "bella"
      ? illustFor("celebrate", "bella")
      : state.activeLearner === "george"
        ? illustFor("celebrate", "george")
        : illustFor("celebrate");

  appEl.innerHTML = `
    ${topbar()}
    <div class="level-complete-screen">
      <div class="card level-complete-card">
        ${
          celeb
            ? `<img class="level-complete-art" src="${celeb.src}" alt="${escapeHtml(
                celeb.alt || ""
              )}" />`
            : ""
        }
        <p class="level-complete-kicker">Progress bar full · 100%</p>
        <div class="level-complete-badge">${stageMeta.emoji || "🎉"}</div>
        <h1 class="level-complete-title">Level complete!</h1>
        <h2 class="level-complete-stage">${escapeHtml(stageMeta.name)} · ${
    SUBJECTS[subject].emoji
  } ${escapeHtml(SUBJECTS[subject].name)}</h2>
        <p class="level-complete-msg">
          Brilliant work, <strong>${escapeHtml(L.name)}</strong> —
          you finished every lesson in this level${
            scorePct != null ? ` (last lesson ${scorePct}%)` : ""
          }.
        </p>
        <div class="level-complete-bar" aria-hidden="true"><i style="width:100%"></i></div>
        ${
          nextMeta && nextOpen
            ? `<button type="button" class="btn btn-primary btn-xl level-complete-cta" id="btnUnlockLevel">
                 ${nextMeta.emoji} Unlock ${escapeHtml(nextMeta.name)} →
               </button>
               <p class="muted level-complete-hint">Tap the big button to start the next level</p>`
            : nextMeta
              ? `<p class="level-complete-msg">${escapeHtml(
                  waitWhy || "This level is meant to last. The next one opens after a few days."
                )}</p>
               <button type="button" class="btn btn-primary btn-xl level-complete-cta" id="btnLevelStay">
                 Back to ${escapeHtml(SUBJECTS[subject].name)} →
               </button>
               <p class="muted level-complete-hint">Your lessons are saved. Come back on another day for ${escapeHtml(
                 nextMeta.name
               )}.</p>`
            : `<button type="button" class="btn btn-primary btn-xl level-complete-cta" id="btnUnlockLevel">
                 ⭐ Pathway complete — back to ${escapeHtml(SUBJECTS[subject].name)} →
               </button>
               <p class="muted level-complete-hint">You can revise lessons or try Power 5 next</p>`
        }
        <button type="button" class="btn btn-ghost mt-1" data-go="dashboard">Home hub</button>
      </div>
    </div>
  `;
  bindShell();
  if (typeof fireConfetti === "function") fireConfetti();

  document.getElementById("btnUnlockLevel")?.addEventListener("click", async () => {
    if (nextStage && nextMeta && nextOpen) {
      await unlockAndOpenStage(subject, nextStage);
    } else {
      await save({ quiet: true });
      go("subject", { subject });
    }
  });
  document.getElementById("btnLevelStay")?.addEventListener("click", async () => {
    await save({ quiet: true });
    go("subject", { subject });
  });
}

/** Unlock the next level and open lesson 1 of that stage’s teach bank. */
async function unlockAndOpenStage(subject, nextStage) {
  const p = profile();
  if (!p || !SUBJECTS[subject]) return;
  const stage = Number(nextStage) || 2;
  // The subject page already explains a same-day wait. Do not open the next
  // level from the celebration screen or the hub until that wait is over.
  if (typeof canAccessStage === "function" && !canAccessStage(p, subject, stage)) {
    go("subject", { subject });
    return;
  }
  startCourseStage(p, subject, stage);
  if (!p.courses[subject]) {
    p.courses[subject] = { activeStage: stage, stages: {} };
  }
  p.courses[subject].activeStage = stage;
  if (!p.courses[subject].stages[stage]?.path?.length) {
    buildCourse(p, subject, stage);
  }
  const live = p.courses[subject].stages[stage];
  if (live && typeof sanitiseStageCompletions === "function") {
    sanitiseStageCompletions(live, stage);
  }
  p.updatedAt = Date.now();
  const unlockSeq = navSeq;
  await save({ quiet: false });
  if (!stillOnScreen(unlockSeq)) return; // new stage is saved; child went elsewhere
  const firstId =
    (typeof firstLessonOfStage === "function" && firstLessonOfStage(p, subject, stage)) ||
    (live && Array.isArray(live.path) && live.path[0]) ||
    nextLesson(p, subject, stage);
  if (firstId) {
    go("lesson", { subject, skillId: firstId, stage });
  } else {
    go("subject", { subject });
  }
}

function renderLessonResult({
  subject,
  skillId,
  scorePct,
  correctCount,
  total,
  stage,
  nextSkill,
}) {
  if (subject && SUBJECTS[subject]) lastLessonSubject = subject;
  const stageNum = Number(stage) || 1;
  const p = profile();
  const passed =
    typeof lessonCountsAsDone === "function"
      ? lessonCountsAsDone(scorePct)
      : (Number(scorePct) || 0) >= 70;
  let nextId = nextSkill;
  if (passed) {
    try {
      const again = nextLesson(p, subject, stageNum, skillId);
      if (again && again !== skillId) nextId = again;
      else if (again === skillId) {
        const course = p.courses?.[subject] && migrateCourseEntry(p.courses[subject]);
        if (course?.stages?.[stageNum]) {
          if (!course.stages[stageNum].completed || Array.isArray(course.stages[stageNum].completed)) {
            course.stages[stageNum].completed = {};
          }
          course.stages[stageNum].completed[skillId] = {
            score: scorePct,
            date: todayKey(),
            stage: stageNum,
          };
          p.courses[subject] = course;
          nextId = nextLesson(p, subject, stageNum);
        }
      }
    } catch (e) {
      console.warn(e);
    }
  } else {
    nextId = skillId;
  }

  // If the bar hit 100% on this lesson, always use the big Level Complete screen
  if (isStageComplete(p, subject, stageNum)) {
    return go("levelComplete", {
      subject,
      stage: stageNum,
      skillId,
      scorePct,
    });
  }

  const mod = getTeachModule(subject, skillId, stageNum, state.activeLearner);
  const nextTitle =
    nextId && typeof getLessonMeta === "function"
      ? getLessonMeta(subject, nextId, stageNum).title
      : nextId;

  // ONE clear action for kids — no clutter
  let primaryHtml = "";
  if (nextId && nextId !== skillId) {
    primaryHtml = `
      <button class="btn btn-primary btn-xl big-next-btn" type="button" id="btnNextSkill">
        ✅ Next: ${escapeHtml(nextTitle || "continue")} →
      </button>
      <p class="muted" id="autoNextHint" style="margin-top:0.75rem;font-size:0.9rem">
        Starting automatically in <strong id="autoNextCount">3</strong>…
      </p>`;
  } else if (!passed) {
    primaryHtml = `
      <button class="btn btn-primary btn-xl big-next-btn" type="button" id="btnRetryLesson">
        Try this lesson again →
      </button>
      <p class="muted" style="margin-top:0.75rem">Get at least 7 in every 10 right and it will count.</p>`;
  } else {
    primaryHtml = `
      <button class="btn btn-primary btn-xl big-next-btn" type="button" id="more">
        ✅ Back to ${escapeHtml(SUBJECTS[subject].name)} →
      </button>`;
  }

  const celeb =
    state.activeLearner === "bella" ? illustFor("celebrate", "bella") : null;
  appEl.innerHTML = `
    ${topbar()}
    <button class="btn btn-ghost mb-1" type="button" id="btnBackToSubject">← Back to ${escapeHtml(
      SUBJECTS[subject].name
    )}</button>
    <div class="card simple-done-card mb-2">
      ${
        celeb
          ? `<img class="home-score-art" src="${celeb.src}" alt="${escapeHtml(celeb.alt)}" style="border-radius:14px;margin:0 0 1rem;max-height:180px;object-fit:cover;width:100%" />`
          : ""
      }
      <p class="next-step-label" style="margin:0 0 0.5rem">${
        passed ? "Lesson finished · saved ✓" : "Have another go"
      }</p>
      <h1 class="simple-done-title">${escapeHtml(mod?.title || "Well done!")}</h1>
      <p class="simple-done-score">${scorePct}%</p>
      ${
        (subject === "karting" ||
          subject === "investing" ||
          subject === "horses" ||
          subject === "f1" ||
          subject === "horseworld") &&
        typeof journeyStarsFor === "function"
          ? `<p class="journey-inline-stars">${journeyStarsFor(
              p,
              subject,
              skillId,
              stageNum
            ) || "★"}</p>`
          : ""
      }
      <p class="muted" style="margin:0 0 1.25rem">${correctCount || 0} of ${
    total || "?"
  } correct</p>
      ${primaryHtml}
      <div style="margin-top:1.25rem">
        <button class="btn btn-ghost" type="button" data-go="dashboard">Home hub</button>
      </div>
    </div>
  `;
  if (scorePct >= 80 && typeof fireConfetti === "function") fireConfetti();
  bindShell();

  let autoTimer = null;
  let countTimer = null;
  const clearAuto = () => {
    if (autoTimer) clearTimeout(autoTimer);
    if (countTimer) clearInterval(countTimer);
    const hint = document.getElementById("autoNextHint");
    if (hint) hint.remove();
  };

  document.getElementById("btnBackToSubject")?.addEventListener("click", () => {
    clearAuto();
    goBackTo("subject", { subject });
  });
  document.getElementById("more")?.addEventListener("click", () => {
    clearAuto();
    goBackTo("subject", { subject });
  });
  document.getElementById("btnNextSkill")?.addEventListener("click", () => {
    clearAuto();
    go("lesson", { subject, skillId: nextId, stage: stageNum });
  });
  document.getElementById("btnRetryLesson")?.addEventListener("click", () => {
    clearAuto();
    go("lesson", { subject, skillId, stage: stageNum });
  });

  // Auto-start next lesson so kids aren't stuck choosing
  if (nextId && nextId !== skillId) {
    let n = 3;
    const countEl = document.getElementById("autoNextCount");
    countTimer = setInterval(() => {
      n -= 1;
      if (countEl) countEl.textContent = String(Math.max(0, n));
      if (n <= 0) clearInterval(countTimer);
    }, 1000);
    autoTimer = setTimeout(() => {
      if (currentScreen === "lessonResult" || document.getElementById("btnNextSkill")) {
        go("lesson", { subject, skillId: nextId, stage: stageNum });
      }
    }, 3000);
  }
}

// —— PARENT ZONE ——
function renderParent() {
  const synced = isSyncEnabled();
  const cfg = getSyncConfig();

  appEl.innerHTML = `
    ${topbar(`<button class="btn btn-ghost" data-go="home" type="button">Home</button>`)}
    <h2 class="section-title">Parent zone</h2>
    <p class="lead">Live progress for Bella-Rose &amp; George · watch from your iMac while they learn on theirs</p>

    <div class="card mb-2" style="border-color:rgba(61,220,151,0.45)">
      <h3 style="margin-top:0">☁️ Automatic saving (kids do nothing)</h3>
      <p class="muted" style="margin:0 0 0.5rem">
        Progress is saved <strong style="color:var(--text)">automatically</strong> after every answer, test and lesson —
        on this Mac and to the family cloud. No “save” or “restore” for the children.
      </p>
      <p class="muted" id="syncStatusLine" style="margin:0 0 0.5rem;font-size:0.85rem">${escapeHtml(
        syncStatus || "Background sync every few seconds…"
      )}</p>
      <p class="muted" id="metaLine" style="margin:0 0 0.75rem;font-size:0.85rem"></p>
      <p class="muted" style="font-size:0.8rem;margin:0">
        Cloud: Firebase <em>Rawson Labs</em> · family <code style="color:var(--gold)">RAWSON-HOME</code>
        ${cfg ? "" : " · connecting…"}
      </p>
    </div>

    <div id="parentKids">
      ${parentKid("bella")}
      ${parentKid("george")}
    </div>

    <div class="card mt-2">
      <h3 style="margin-top:0;font-family:var(--display)">📅 Weekly &amp; monthly goals</h3>
      <p class="muted">Coach uses these to nudge each child. Counts lessons + exam workouts.</p>
      <div class="grid-2">
        ${parentGoalsForm("bella")}
        ${parentGoalsForm("george")}
      </div>
    </div>

    <div class="card mt-2">
      <h3 style="margin-top:0">Recent activity</h3>
      <div id="activityFeed" class="muted" style="font-size:0.9rem;line-height:1.5">
        ${activityFeedHtml()}
      </div>
    </div>

    <div class="card mt-2">
      <h3 style="margin-top:0">✨ AI tutor (Grok)</h3>
      <p class="muted">
        Lessons already adapt offline (teach → practice → easier path → video).
        Optional Grok AI adds personalised explanations when they get stuck.
        ${
          isAiConfigured()
            ? `<strong style="color:var(--ok)"> · AI is ON on this Mac</strong>`
            : `<strong style="color:var(--gold)"> · AI not connected yet</strong>`
        }
      </p>
      <button class="btn btn-primary" type="button" data-go="aiSettings">AI settings →</button>
    </div>

    <div class="card mt-2">
      <h3 style="margin-top:0">Local backup (optional)</h3>
      <p class="muted">Extra safety copy as a file — not required if cloud sync is on.</p>
      <div style="display:flex;gap:0.5rem;flex-wrap:wrap">
        <button class="btn btn-secondary" type="button" id="pExport">Export file</button>
        <button class="btn btn-secondary" type="button" id="pImport">Import file</button>
        <input type="file" id="pFile" accept="application/json" hidden />
      </div>
    </div>

    <div class="card mt-2">
      <h3 style="margin-top:0">Curriculum note</h3>
      <p class="muted" style="margin:0;line-height:1.55">
        Full pathway: First steps → Intermediate → Secure → GCSE Core → Higher → grades 8–9 stretch
        in Maths, English Language and Science (KS2 George · KS3 Bella-Rose entry points).
        Complements school / home education — not a substitute for past papers under timed exam conditions,
        but designed to take them from their current level through to GCSE, working towards grades 8–9. No grade is promised.
      </p>
    </div>
    ${siteFooter()}
  `;
  bindShell();

  document.querySelectorAll("[data-save-goals]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.saveGoals;
      const p = state.profiles[id];
      if (!p) return;
      const m = ensureTutorMemory(p);
      const w = Number(document.getElementById(`wg-${id}`)?.value);
      const mo = Number(document.getElementById(`mg-${id}`)?.value);
      if (w >= 1 && w <= 40) m.weeklyGoal = w;
      if (mo >= 1 && mo <= 120) m.monthlyGoal = mo;
      const dailyG = Number(document.getElementById(`dg-${id}`)?.value);
      if (dailyG >= 1 && dailyG <= 10) {
        ensureDaily(p);
        p.daily.goal = dailyG;
      }
      await persistLearner(state, id);
      showSavedToast("Goals saved ✓");
      go("parent");
    });
  });

  document.getElementById("pExport").onclick = () => {
    const blob = new Blob([exportState(state)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `rawson-learning-backup-${todayKey()}.json`;
    a.click();
  };
  document.getElementById("pImport").onclick = () =>
    document.getElementById("pFile").click();
  document.getElementById("pFile").onchange = async (e) => {
    try {
      state = importState(await e.target.files[0].text());
      await save({ pushCloud: false });
      alert("Imported!");
      go("parent");
    } catch {
      alert("Import failed");
    }
  };

  // Always live-poll for parent — fully automatic
  (async () => {
    await refreshFromCloud({ silent: true });
    const kids = document.getElementById("parentKids");
    const feed = document.getElementById("activityFeed");
    const status = document.getElementById("syncStatusLine");
    if (kids) kids.innerHTML = parentKid("bella") + parentKid("george");
    if (feed) feed.innerHTML = activityFeedHtml();
    if (status) status.textContent = syncStatus || "Auto-syncing…";
    try {
      const meta = await fetchMeta();
      const metaLine = document.getElementById("metaLine");
      if (metaLine && meta) {
        metaLine.textContent = meta.lastActivityName
          ? `Last activity: ${meta.lastActivityName} · ${formatTime(meta.lastActivityAt)}`
          : "";
      }
    } catch {
      /* ignore */
    }
  })();

  parentPollTimer = setInterval(async () => {
    const changed = await refreshFromCloud({ silent: true });
    const status = document.getElementById("syncStatusLine");
    if (status) status.textContent = syncStatus || "Auto-syncing…";
    if (changed) {
      const kids = document.getElementById("parentKids");
      const feed = document.getElementById("activityFeed");
      if (kids) kids.innerHTML = parentKid("bella") + parentKid("george");
      if (feed) feed.innerHTML = activityFeedHtml();
    }
    try {
      const meta = await fetchMeta();
      const metaLine = document.getElementById("metaLine");
      if (metaLine && meta?.lastActivityName) {
        metaLine.textContent = `Last activity: ${meta.lastActivityName} · ${formatTime(
          meta.lastActivityAt
        )}`;
      }
    } catch {
      /* ignore */
    }
  }, 5000);
}

function activityFeedHtml() {
  const events = [];
  for (const id of Object.keys(LEARNERS)) {
    const p = state.profiles[id];
    const name = LEARNERS[id].name;
    for (const [sub, d] of Object.entries(p.diagnostics || {})) {
      if (d?.completed) {
        events.push({
          t: d.date || "",
          ts: p.updatedAt || 0,
          text: `${name} finished ${SUBJECTS[sub].name} placement test — ${d.score}%`,
        });
      }
    }
    for (const h of p.lessonHistory || []) {
      events.push({
        t: h.date || "",
        ts: p.updatedAt || 0,
        text: `${name} completed ${SUBJECTS[h.subject].name}: ${
          getLessonMeta(h.subject, h.skillId, h.stage || 1).title || h.skillId
        } (${h.score}%)`,
      });
    }
    for (const h of p.examHistory || []) {
      const modeLabel =
        h.mode === "power5"
          ? "Power 5"
          : h.mode === "timed"
            ? "timed mock"
            : h.mode === "revision"
              ? "revision"
              : "exam";
      events.push({
        t: h.date || "",
        ts: p.updatedAt || 0,
        text: `${name} ${modeLabel}: ${SUBJECTS[h.subject]?.name || h.subject} — ${h.score}%${
          h.elapsedSec != null ? ` (${h.elapsedSec}s)` : ""
        }`,
      });
    }
    // Coach goals snapshot
    if (typeof ensureTutorMemory === "function") {
      const m = ensureTutorMemory(p);
      if (m.weekDone > 0) {
        events.push({
          t: "",
          ts: (p.updatedAt || 0) - 1,
          text: `${name} this week: ${m.weekDone}/${m.weeklyGoal} activities · streak ${p.streak || 0}`,
        });
      }
    }
  }
  events.sort((a, b) => (b.ts || 0) - (a.ts || 0));
  const top = events.slice(0, 16);
  if (!top.length) {
    return "No activity yet — when the kids finish a test or lesson (with cloud sync on), it will show up here.";
  }
  return top.map((e) => `• ${escapeHtml(e.text)}`).join("<br>");
}

function parentGoalsForm(id) {
  const L = LEARNERS[id];
  const p = state.profiles[id] || defaultProfile(id);
  const m = ensureTutorMemory(p);
  const d = ensureDaily(p);
  return `
    <div class="card" style="margin:0;background:rgba(0,0,0,0.15)">
      <h4 style="margin:0 0 0.5rem">${L.emoji} ${escapeHtml(L.name)}</h4>
      <p class="muted" style="font-size:0.82rem;margin:0 0 0.65rem">
        This week <strong>${m.weekDone}/${m.weeklyGoal}</strong> ·
        This month <strong>${m.monthDone}/${m.monthlyGoal}</strong>
      </p>
      <label class="muted" style="font-size:0.78rem;display:block">Daily goal (activities)
        <input class="input-answer" id="dg-${id}" type="number" min="1" max="10" value="${
    d.goal || 2
  }" style="margin-top:0.25rem" />
      </label>
      <label class="muted" style="font-size:0.78rem;display:block;margin-top:0.5rem">Weekly goal
        <input class="input-answer" id="wg-${id}" type="number" min="1" max="40" value="${
    m.weeklyGoal
  }" style="margin-top:0.25rem" />
      </label>
      <label class="muted" style="font-size:0.78rem;display:block;margin-top:0.5rem">Monthly goal
        <input class="input-answer" id="mg-${id}" type="number" min="1" max="120" value="${
    m.monthlyGoal
  }" style="margin-top:0.25rem" />
      </label>
      <button class="btn btn-primary mt-1" type="button" data-save-goals="${id}">Save goals</button>
    </div>`;
}

function parentKid(id) {
  const L = LEARNERS[id];
  const p = state.profiles[id];
  const mem = ensureTutorMemory(p);
  const struggles = topStruggles(p, 3);
  const subjectCards = (
    typeof subjectsForLearner === "function" ? subjectsForLearner(id) : Object.keys(SUBJECTS)
  )
    .map((sub) => {
      const s = subjectProgressSummary(p, sub);
      const barPct = s.started ? s.stagePct : 0;
      const pathway = s.started ? s.pathwayPct : 0;
      const testLabel =
        s.placementScore != null ? `${s.placementScore}% placement` : "No placement yet";
      return `
        <div class="parent-subject-card">
          <div class="parent-subject-head">
            <strong>${SUBJECTS[sub].emoji} ${SUBJECTS[sub].name}</strong>
            <span class="parent-stage-pill">${escapeHtml(s.stageEmoji)} ${escapeHtml(
              s.stageName
            )}</span>
          </div>
          <p class="parent-subject-status muted">${escapeHtml(s.statusLabel)}</p>
          <div class="parent-bar-label"><span>This level</span><strong>${
            s.started ? `${s.stageLessonDone}/${s.stageLessonTotal || "?"} · ${barPct}%` : "—"
          }</strong></div>
          <div class="parent-progress-bar"><i style="width:${Math.max(
            s.started ? barPct : 0,
            s.started && barPct === 0 ? 2 : 0
          )}%"></i></div>
          <div class="parent-bar-label"><span>Whole pathway</span><strong>${
            s.started ? pathway + "%" : "—"
          }</strong></div>
          <div class="parent-progress-bar parent-progress-bar-path"><i style="width:${
            s.started ? Math.max(pathway, pathway === 0 ? 2 : 0) : 0
          }%"></i></div>
          <p class="parent-test-line muted">${escapeHtml(testLabel)}</p>
          ${
            CORE_SUBJECTS.includes(sub)
              ? `<div class="diff-picks diff-picks-parent" role="group" aria-label="Difficulty">${[
                  ["easier", "Easier"],
                  ["right", "Just right"],
                  ["harder", "A bit harder"],
                ]
                  .map(([cid, label]) => {
                    const on =
                      typeof ensureAdaptSubject === "function" &&
                      ensureAdaptSubject(p, sub).choice === cid;
                    return `<button type="button" class="diff-pick${
                      on ? " is-on" : ""
                    }" data-set-diff="${id}:${sub}:${cid}" aria-pressed="${
                      on ? "true" : "false"
                    }">${label}</button>`;
                  })
                  .join("")}</div><p class="muted diff-note" data-diff-note="${id}:${sub}">${escapeHtml(
                  typeof difficultyNote === "function"
                    ? difficultyNote(
                        typeof ensureAdaptSubject === "function"
                          ? ensureAdaptSubject(p, sub).choice
                          : ""
                      )
                    : ""
                )}</p>`
              : ""
          }
        </div>`;
    })
    .join("");

  const nextRec = typeof findNextAction === "function" ? findNextAction(p) : null;
  return `
    <div class="card mb-2">
      <h3 style="margin-top:0;font-family:var(--display)">${L.emoji} ${escapeHtml(
    L.fullName
  )}</h3>
      <p class="muted">Age ${L.age} · ${L.yearGroup} · App level ${p.level} · ${
    p.xp
  } XP · ★ ${ensureTimeBonus(p).points} Time Bonus · Streak ${p.streak} days · ${
    p.badges.length
  } badges
      · Today ${dailyProgress(p).done}/${dailyProgress(p).goal} goal
      · Week ${mem.weekDone}/${mem.weeklyGoal} · Month ${mem.monthDone}/${mem.monthlyGoal}
      · Updated ${formatTime(p.updatedAt)}</p>
      ${learningTimeBoardHtml(id)}
      ${progressGraphsHtml(p, { kidMode: false })}
      ${
        nextRec
          ? `<p class="parent-next-rec"><strong>Coach next step:</strong> ${escapeHtml(
              nextRec.label
            )}</p>`
          : ""
      }
      ${
        struggles.length
          ? `<p class="muted" style="font-size:0.85rem">Coach focus zone: <strong style="color:var(--gold)">${escapeHtml(
              struggles.map((s) => s.title).join(", ")
            )}</strong></p>`
          : ""
      }
      <h4 class="parent-subjects-title">Subjects &amp; levels</h4>
      <p class="muted parent-subjects-legend">“This level” = lessons on their current stage. “Whole pathway” is the whole climb — a high quiz score is not 100% of the course, and no grade is promised.</p>
      <div class="parent-subjects-grid">${subjectCards}</div>
    </div>`;
}

// —— FAMILY SYNC (auto — parents only see status) ——
function renderSyncSetup() {
  ensureCloudEnabled();
  appEl.innerHTML = `
    ${topbar(`<button class="btn btn-ghost" data-go="parent" type="button">← Parent zone</button>`)}
    <h2 class="section-title">☁️ Automatic cloud save</h2>
    <p class="lead">Kids never need this screen. Saving is automatic after every go.</p>
    <div class="card mb-2">
      <p style="margin:0;font-weight:800;color:var(--ok)">✓ Connected to Rawson Labs family cloud</p>
      <p class="muted mt-1">Family: <strong style="color:var(--gold)">RAWSON-HOME</strong> · Firebase europe-west1</p>
      <p class="muted" id="syncSetupMsg" style="font-size:0.9rem">Running auto-sync…</p>
      <button class="btn btn-secondary mt-1" type="button" data-go="parent">Back to Parent zone</button>
    </div>
    ${siteFooter()}
  `;
  bindShell();
  refreshFromCloud({ silent: true }).then(() => {
    const msg = document.getElementById("syncSetupMsg");
    if (msg) msg.textContent = syncStatus || "Auto-sync OK";
  });
}

// —— AI SETTINGS ——
function renderAiSettings() {
  const key = getAiKey();
  const proxy = getAiProxy();
  const vp = typeof getVoicePrefs === "function" ? getVoicePrefs() : {};
  const voiceOpts = (typeof GROK_VOICES !== "undefined" ? GROK_VOICES : [{ id: "eve", label: "Eve" }])
    .map(
      (v) =>
        `<option value="${escapeHtml(v.id)}" ${
          vp.voiceId === v.id ? "selected" : ""
        }>${escapeHtml(v.label)}</option>`
    )
    .join("");

  appEl.innerHTML = `
    ${topbar(`<button class="btn btn-ghost" data-go="parent" type="button">← Parent zone</button>`)}
    <h2 class="section-title">✨ AI + Voice settings</h2>
    <p class="lead">Text lessons work without AI. Grok chat + <strong>Grok Voice</strong> make Coach speak and explain out loud.</p>

    <div class="card mb-2">
      <h3 style="margin-top:0">💬 Coach chat (recommended)</h3>
      <p class="muted" style="font-size:0.9rem;margin:0">
        Kids chat with <strong style="color:var(--text)">Coach</strong> on their hub — greets them, remembers progress, guides next steps.
        Paste your xAI key below so Coach answers with Grok. <strong style="color:var(--text)">Voice is optional and off by default</strong> (Apple robot voice is disabled for kids).
      </p>
    </div>

    <div class="card mb-2">
      <h3 style="margin-top:0">🔊 Grok Voice (optional — later)</h3>
      <p class="muted" style="font-size:0.9rem;margin-top:0">
        Leave voice <strong style="color:var(--text)">off</strong> until we wire real Grok Voice properly.
        Do not use Apple’s built-in voice for the kids.
      </p>
      <label class="muted" style="display:flex;align-items:center;gap:0.5rem;font-weight:700;margin:0.5rem 0">
        <input type="checkbox" id="voiceEnabled" ${vp.enabled === true ? "checked" : ""} />
        Enable Grok Voice on this Mac (advanced)
      </label>
      <label class="muted" style="display:flex;align-items:center;gap:0.5rem;font-weight:700;margin:0.5rem 0">
        <input type="checkbox" id="voiceAuto" ${vp.autoSpeak === true ? "checked" : ""} />
        Auto-speak Coach messages (only if Grok Voice works)
      </label>
      <details class="muted" style="margin:0.75rem 0;font-size:0.85rem">
        <summary style="cursor:pointer;font-weight:800;color:var(--gold)">Setup notes for later (proxy)</summary>
        <pre class="proxy-cmd" style="margin:0.5rem 0;padding:0.65rem;border-radius:10px;background:rgba(0,0,0,0.35);font-size:0.78rem;overflow:auto;color:var(--text)">cd ~/rawson-learning-lab
export XAI_API_KEY="xai-your-key"
node worker/local-voice-proxy.mjs
# Proxy URL = http://127.0.0.1:8787</pre>
      </details>
      <label class="sync-label mt-1" style="display:flex;flex-direction:column;gap:0.35rem;font-size:0.8rem;font-weight:800;color:var(--muted)">
        Voice engine
        <select id="voiceProvider" class="input-answer">
          <option value="grok" ${vp.provider === "grok" || !vp.provider ? "selected" : ""}>Grok Voice only (recommended)</option>
          <option value="auto" ${vp.provider === "auto" ? "selected" : ""}>Auto (Grok, then Apple if Grok fails)</option>
          <option value="browser" ${vp.provider === "browser" ? "selected" : ""}>Apple/Mac voice only</option>
        </select>
      </label>
      <label class="sync-label mt-1" style="display:flex;flex-direction:column;gap:0.35rem;font-size:0.8rem;font-weight:800;color:var(--muted)">
        Grok voice
        <select id="voiceId" class="input-answer">${voiceOpts}</select>
      </label>
      <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-top:0.75rem">
        <button class="btn btn-primary" type="button" id="btnSaveVoice">Save voice settings</button>
        <button class="btn btn-secondary" type="button" id="btnTestVoice">Test voice</button>
        <button class="btn btn-ghost" type="button" id="btnStopVoice">Stop</button>
      </div>
      <p id="voiceMsg" class="muted mt-1" style="font-size:0.85rem"></p>
    </div>

    <div class="card mb-2">
      <h3 style="margin-top:0">Optional: connect Grok (xAI) text + voice</h3>
      <p class="muted" style="font-size:0.9rem">
        1. API key at
        <a href="https://console.x.ai/" target="_blank" rel="noopener" style="color:#7ec0f0">console.x.ai</a><br>
        2. Paste on <strong style="color:var(--text)">each Mac</strong><br>
        3. For best Voice results, redeploy the proxy worker (supports <code style="color:var(--gold)">/tts</code>) and paste its URL.
      </p>
      <label class="sync-label" style="display:flex;flex-direction:column;gap:0.35rem;font-size:0.8rem;font-weight:800;color:var(--muted)">
        xAI API key
        <input type="password" id="aiKey" class="input-answer" placeholder="xai-…" value="${escapeHtml(
          key
        )}" autocomplete="off" />
      </label>
      <label class="sync-label mt-1" style="display:flex;flex-direction:column;gap:0.35rem;font-size:0.8rem;font-weight:800;color:var(--muted)">
        AI proxy URL (recommended for Voice)
        <input type="url" id="aiProxy" class="input-answer" placeholder="https://your-worker.workers.dev" value="${escapeHtml(
          proxy
        )}" />
      </label>
      <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-top:1rem">
        <button class="btn btn-primary" type="button" id="btnSaveAi">Save AI settings</button>
        <button class="btn btn-secondary" type="button" id="btnTestAi">Test chat AI</button>
        <button class="btn btn-ghost" type="button" id="btnClearAi">Clear key</button>
      </div>
      <p id="aiMsg" class="muted mt-1" style="font-size:0.85rem"></p>
    </div>
    ${siteFooter()}
  `;
  bindShell();
  const msg = document.getElementById("aiMsg");
  const vMsg = document.getElementById("voiceMsg");

  document.getElementById("btnSaveVoice").onclick = () => {
    setVoicePrefs({
      enabled: document.getElementById("voiceEnabled").checked,
      autoSpeak: document.getElementById("voiceAuto").checked,
      provider: document.getElementById("voiceProvider").value,
      voiceId: document.getElementById("voiceId").value,
    });
    vMsg.textContent = "Voice settings saved ✓";
  };
  document.getElementById("btnTestVoice").onclick = async () => {
    setAiKey(document.getElementById("aiKey").value);
    setAiProxy(document.getElementById("aiProxy").value);
    setVoicePrefs({
      enabled: true,
      provider: document.getElementById("voiceProvider").value,
      voiceId: document.getElementById("voiceId").value,
      allowBrowserFallback: document.getElementById("voiceProvider").value !== "grok",
    });
    vMsg.textContent = "Playing Grok Voice…";
    try {
      const which = await speakText(
        "Hello! I’m your AI coach, powered by Grok. Ready for a quick learning win today?",
        { force: true, allowBrowserFallback: false }
      );
      vMsg.textContent =
        which === "grok"
          ? "✓ That was Grok Voice — not Apple. You’re set!"
          : which === "browser"
            ? "That was the Mac voice. Start the local proxy and set Proxy URL to http://127.0.0.1:8787"
            : "Voice finished.";
      if (typeof updateVoiceStatusBanners === "function") updateVoiceStatusBanners();
    } catch (e) {
      vMsg.innerHTML =
        "<strong style='color:var(--danger)'>Grok Voice failed</strong> (so you were hearing Apple before).<br>" +
        escapeHtml(e.message || e) +
        "<br><br>Run the Terminal commands above, set Proxy URL to <code>http://127.0.0.1:8787</code>, then Test again.";
    }
  };
  document.getElementById("btnStopVoice").onclick = () => {
    if (typeof stopSpeaking === "function") stopSpeaking();
    vMsg.textContent = "Stopped.";
  };

  document.getElementById("btnSaveAi").onclick = () => {
    setAiKey(document.getElementById("aiKey").value);
    setAiProxy(document.getElementById("aiProxy").value);
    msg.textContent = isAiConfigured()
      ? "Saved ✓ AI + Voice enabled on this Mac."
      : "Cleared — using built-in lessons; browser voice still works.";
  };
  document.getElementById("btnClearAi").onclick = () => {
    setAiKey("");
    setAiProxy("");
    document.getElementById("aiKey").value = "";
    document.getElementById("aiProxy").value = "";
    msg.textContent = "AI cleared on this Mac.";
  };
  document.getElementById("btnTestAi").onclick = async () => {
    setAiKey(document.getElementById("aiKey").value);
    setAiProxy(document.getElementById("aiProxy").value);
    msg.textContent = "Testing…";
    try {
      const reply = await askGrok([
        {
          role: "user",
          content:
            "In one short friendly sentence for a 10-year-old in the UK: what is half of 10?",
        },
      ]);
      msg.textContent = "AI OK ✓ “" + reply.slice(0, 120) + "”";
    } catch (e) {
      msg.textContent =
        "Test failed: " +
        (e.message || e) +
        " — Built-in lessons still work. A proxy may be required for browser calls.";
    }
  };
}

// —— Boot ——
(async function boot() {
  // Handle ?reset=1 from the error screen (works even if JS partially broken)
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("reset") === "1") {
      try {
        localStorage.removeItem("rawson-learning-lab-v1");
      } catch (_) {
        /* ignore */
      }
      // Keep cloud config so auto-sync still works. Stay on this copy of the site.
      const path = window.location.pathname || "/";
      window.history.replaceState({}, "", path);
    }
  } catch (_) {
    /* ignore */
  }

  try {
    // Re-load state after possible reset
    state = loadState();
    // Normalize all profiles
    for (const id of Object.keys(LEARNERS)) {
      state.profiles[id] = normalizeProfile(id, state.profiles[id]);
    }
    appEl = getAppEl();

    try {
      ensureCloudEnabled();
      startAutoSync();
      await refreshFromCloud({ silent: true });
      // Normalize again after cloud merge
      for (const id of Object.keys(LEARNERS)) {
        state.profiles[id] = normalizeProfile(id, state.profiles[id]);
      }
    } catch (syncErr) {
      console.warn("Cloud sync on boot failed (app still opens)", syncErr);
    }

    // Prefer home if learner data odd — safer than crashing dashboard
    const canDash =
      state.activeLearner &&
      LEARNERS[state.activeLearner] &&
      state.profiles[state.activeLearner];

    // Browser back/forward inside the lab
    window.addEventListener("popstate", () => {
      try {
        onHashNavigation();
      } catch (e) {
        console.warn("popstate nav", e);
      }
    });
    window.addEventListener("hashchange", () => {
      try {
        onHashNavigation();
      } catch (e) {
        console.warn("hashchange nav", e);
      }
    });

    // Deep link or resume from hash when possible
    const route = parseHashRoute();
    const deepOk =
      route.screen &&
      route.screen !== "home" &&
      (canDash ||
        route.screen === "parent" ||
        route.screen === "sync" ||
        route.screen === "aiSettings");
    if (deepOk) {
      go(route.screen, route.params, { fromHash: true });
    } else {
      go(canDash ? "dashboard" : "home");
    }
  } catch (err) {
    console.error("Boot failed", err);
    showFatalError(err);
  }
})();
