/**
 * Progress store + adaptive course engine
 * Saves to localStorage; export/import for backup across devices
 */

const STORAGE_KEY = "rawson-learning-lab-v1";

function defaultProfile(learnerId) {
  const learner = LEARNERS[learnerId];
  return {
    id: learnerId,
    fullName: learner.fullName,
    xp: 0,
    level: 1,
    streak: 0,
    lastActiveDate: null,
    badges: [],
    diagnostics: {
      // subject -> { completed, score, skillScores, date, answers }
    },
    courses: {
      // subject -> { path: [lessonKey...], completed: { lessonKey: true }, generatedAt }
    },
    lessonHistory: [],
    examHistory: [],
    daily: null, // { date, lessons, exams, goal }
    tutorMemory: null, // AI coach memory — see companion.js
    parentNotes: "",
    // Time on Learning Lab (seconds) — synced across Macs
    // totalSec / days = ACTIVE learning; idleSec / idleDays = sitting idle
    learningTime: {
      totalSec: 0,
      idleSec: 0,
      todaySec: 0,
      todayIdleSec: 0,
      todayKey: null,
      sessions: [], // { id, date, startMs, endMs, sec, idleSec }
      days: {}, // active seconds by date
      idleDays: {}, // idle seconds by date
    },
    // Adaptive difficulty: -3 easier … 0 … +3 harder (per subject)
    adapt: {
      bySubject: {},
    },
    // Time Bonus — separate from XP; earned from ACTIVE learning minutes
    timeBonus: {
      points: 0,
      claimedActiveMin: 0,
    },
    // Background progress log for AI tailoring + graphs
    progressLog: {
      entries: [], // { at, date, subject, skillId, kind, score, adaptLevel }
    },
    // Teach-screen clip skip: "learner:subject:skill:sN" → true
    skippedVideos: {},
    // 0 = empty shell — must NOT beat real cloud progress on merge
    updatedAt: 0,
  };
}

/** Make sure a profile is always a safe object (never null diagnostics etc.) */
function normalizeProfile(learnerId, raw) {
  const base = defaultProfile(learnerId);
  if (!raw || typeof raw !== "object") return base;
  const p = { ...base, ...raw, id: learnerId };
  if (!Array.isArray(p.badges)) p.badges = [];
  if (!Array.isArray(p.lessonHistory)) p.lessonHistory = [];
  if (!Array.isArray(p.examHistory)) p.examHistory = [];
  if (typeof p.xp !== "number" || Number.isNaN(p.xp)) p.xp = Number(p.xp) || 0;
  if (typeof p.level !== "number" || Number.isNaN(p.level) || p.level < 1) {
    p.level = 1 + Math.floor((p.xp || 0) / 100);
  }
  if (!p.diagnostics || typeof p.diagnostics !== "object" || Array.isArray(p.diagnostics)) {
    p.diagnostics = {};
  }
  // Clean diagnostic entries
  for (const [sk, d] of Object.entries(p.diagnostics)) {
    if (!d || typeof d !== "object") {
      delete p.diagnostics[sk];
      continue;
    }
    if (d.answers && (typeof d.answers !== "object" || Array.isArray(d.answers))) {
      d.answers = {};
    }
    if (d.skillScores && (typeof d.skillScores !== "object" || Array.isArray(d.skillScores))) {
      d.skillScores = {};
    }
  }
  if (!p.courses || typeof p.courses !== "object" || Array.isArray(p.courses)) {
    p.courses = {};
  }
  // Fix course shapes from Firebase + migrate flat → staged courses
  for (const [sk, c] of Object.entries(p.courses)) {
    if (!c || typeof c !== "object") {
      delete p.courses[sk];
      continue;
    }
    p.courses[sk] = migrateCourseEntry(c);
  }
  for (const sk of Object.keys(p.courses)) {
    try {
      applyPacePlacement(p, sk);
    } catch (_) {
      /* ignore */
    }
  }
  // Restore ticks that a rebuild / Firebase array wipe dropped
  const subjectsToRepair = new Set([
    ...Object.keys(p.courses),
    ...Object.keys(p.diagnostics || {}),
  ]);
  for (const sk of subjectsToRepair) {
    try {
      recoverCompletionsFromHistory(p, sk);
    } catch (_) {
      /* ignore */
    }
  }
  if (p.daily && typeof p.daily !== "object") p.daily = null;
  if (p.tutorMemory && typeof p.tutorMemory !== "object") p.tutorMemory = null;
  if (typeof p.streak !== "number" || Number.isNaN(p.streak)) p.streak = Number(p.streak) || 0;
  if (typeof p.updatedAt !== "number") p.updatedAt = Number(p.updatedAt) || 0;
  if (!p.fullName) p.fullName = base.fullName;
  p.learningTime = ensureLearningTime(p);
  p.adapt = ensureAdapt(p);
  p.timeBonus = ensureTimeBonus(p);
  if (!p.recentQuestions || typeof p.recentQuestions !== "object") {
    p.recentQuestions = {};
  }
  if (!p.masteredQs || typeof p.masteredQs !== "object" || Array.isArray(p.masteredQs)) {
    p.masteredQs = {};
  }
  for (const sub of Object.keys(p.masteredQs)) {
    if (!Array.isArray(p.masteredQs[sub])) p.masteredQs[sub] = [];
    p.masteredQs[sub] = p.masteredQs[sub].map((x) => String(x || "")).filter(Boolean).slice(-400);
  }
  p.progressLog = ensureProgressLog(p);
  if (!p.skippedVideos || typeof p.skippedVideos !== "object" || Array.isArray(p.skippedVideos)) {
    p.skippedVideos = {};
  }
  if (typeof ensureJourney === "function") {
    try {
      ensureJourney(p);
    } catch (_) {
      /* ignore */
    }
  }
  return p;
}

function ensureProgressLog(profile) {
  const base = { entries: [] };
  let log =
    profile && profile.progressLog && typeof profile.progressLog === "object"
      ? { ...base, ...profile.progressLog }
      : { ...base };
  if (!Array.isArray(log.entries)) log.entries = [];
  if (profile) profile.progressLog = log;
  return log;
}

/**
 * Append a progress event for graphs + AI pathway tailoring.
 * kind: lesson | diagnostic | power5 | exam | dontKnow | wrong | correct
 */
function logProgress(profile, opts) {
  if (!profile || !opts || !opts.subject) return;
  const log = ensureProgressLog(profile);
  const entry = {
    at: Date.now(),
    date: todayKey(),
    subject: opts.subject,
    skillId: opts.skillId || null,
    kind: opts.kind || "lesson",
    score: typeof opts.score === "number" ? Math.round(opts.score) : null,
    adaptLevel:
      typeof opts.adaptLevel === "number"
        ? opts.adaptLevel
        : typeof getAdaptLevel === "function"
          ? getAdaptLevel(profile, opts.subject)
          : 0,
  };
  log.entries.push(entry);
  if (log.entries.length > 400) log.entries = log.entries.slice(-400);
  profile.progressLog = log;
  profile.updatedAt = Date.now();
  return entry;
}

function recentSkillEvents(profile, subject, skillId, limit) {
  const log = ensureProgressLog(profile);
  const max = limit || 8;
  return log.entries
    .filter(
      (e) =>
        e &&
        e.subject === subject &&
        (!skillId || e.skillId === skillId)
    )
    .slice(-max);
}

/** Lower = weaker → teach sooner. Uses live skill score + recent struggle log. */
function skillWeaknessScore(profile, subject, skillId) {
  const base = profile.diagnostics?.[subject]?.skillScores?.[skillId];
  let score = typeof base === "number" ? base : 55;
  const recent = recentSkillEvents(profile, subject, skillId, 10);
  for (const e of recent) {
    if (e.kind === "dontKnow") score -= 14;
    else if (e.kind === "wrong") score -= 8;
    else if (e.kind === "correct") score += 3;
    else if (typeof e.score === "number") {
      if (e.score < 50) score -= 12;
      else if (e.score < 70) score -= 6;
      else if (e.score >= 85) score += 4;
    }
  }
  // Adapt level already easy → keep focusing weak areas
  try {
    const lv = getAdaptLevel(profile, subject);
    if (lv <= -2) score -= 5;
  } catch (_) {
    /* ignore */
  }
  return score;
}

function rankedSkillsByWeakness(profile, subject) {
  const ids = Object.keys(SKILLS[subject] || {});
  return ids
    .map((id) => ({
      id,
      score: skillWeaknessScore(profile, subject, id),
      live: profile.diagnostics?.[subject]?.skillScores?.[id] ?? null,
      name: SKILLS[subject][id]?.name || id,
    }))
    .sort((a, b) => a.score - b.score);
}

/** Snapshot for graphs: skill bars + last scores trend */
function progressGraphData(profile, subject) {
  const ranked = rankedSkillsByWeakness(profile, subject);
  const log = ensureProgressLog(profile);
  const subjectEntries = log.entries.filter(
    (e) => e && e.subject === subject && typeof e.score === "number"
  );
  const trend = subjectEntries.slice(-12).map((e) => ({
    date: e.date,
    score: e.score,
    skillId: e.skillId,
    kind: e.kind,
  }));
  const focus = ranked.slice(0, 2);
  const strong = ranked.slice(-1);
  return {
    subject,
    skills: ranked,
    trend,
    focus,
    strong,
    adaptLevel:
      typeof getAdaptLevel === "function" ? getAdaptLevel(profile, subject) : 0,
    adaptLabel:
      typeof adaptLevelLabel === "function"
        ? adaptLevelLabel(
            typeof getAdaptLevel === "function"
              ? getAdaptLevel(profile, subject)
              : 0
          )
        : "",
  };
}

function mergeProgressLog(a, b) {
  const ae = (a && Array.isArray(a.entries) && a.entries) || [];
  const be = (b && Array.isArray(b.entries) && b.entries) || [];
  const byKey = new Map();
  for (const e of [...ae, ...be]) {
    if (!e || !e.at) continue;
    const key = [e.at, e.subject, e.skillId || "", e.kind || "", e.score].join("|");
    byKey.set(key, e);
  }
  const entries = [...byKey.values()].sort((x, y) => (x.at || 0) - (y.at || 0));
  return { entries: entries.slice(-400) };
}

function ensureTimeBonus(profile) {
  const base = { points: 0, claimedActiveMin: 0 };
  let tb =
    profile && profile.timeBonus && typeof profile.timeBonus === "object"
      ? { ...base, ...profile.timeBonus }
      : { ...base };
  tb.points = Math.max(0, Math.floor(Number(tb.points) || 0));
  tb.claimedActiveMin = Math.max(0, Math.floor(Number(tb.claimedActiveMin) || 0));
  if (profile) profile.timeBonus = tb;
  return tb;
}

/**
 * Award Time Bonus from active learning minutes (1 point per active minute).
 * Idle time does not count. Separate from XP / levels.
 */
function syncTimeBonus(profile) {
  if (!profile) return ensureTimeBonus(profile || {});
  const lt = ensureLearningTime(profile);
  const tb = ensureTimeBonus(profile);
  const activeMin = Math.floor((Number(lt.totalSec) || 0) / 60);
  const delta = activeMin - tb.claimedActiveMin;
  if (delta > 0) {
    tb.points += delta;
    tb.claimedActiveMin = activeMin;
    profile.updatedAt = Date.now();
  } else if (tb.claimedActiveMin > activeMin) {
    tb.points = Math.min(tb.points, activeMin);
    tb.claimedActiveMin = activeMin;
  }
  profile.timeBonus = tb;
  return tb;
}

function mergeTimeBonus(a, b) {
  const A = ensureTimeBonus({ timeBonus: a || {} });
  const B = ensureTimeBonus({ timeBonus: b || {} });
  return {
    points: Math.max(A.points, B.points),
    claimedActiveMin: Math.max(A.claimedActiveMin, B.claimedActiveMin),
  };
}

/** Per-subject adaptive difficulty (-3 easy … +3 hard) */
function ensureAdapt(profile) {
  const base = { bySubject: {} };
  let a =
    profile && profile.adapt && typeof profile.adapt === "object"
      ? { ...base, ...profile.adapt }
      : { ...base };
  if (!a.bySubject || typeof a.bySubject !== "object" || Array.isArray(a.bySubject)) {
    a.bySubject = {};
  }
  if (profile) profile.adapt = a;
  return a;
}

function ensureAdaptSubject(profile, subject) {
  const a = ensureAdapt(profile);
  if (!a.bySubject[subject] || typeof a.bySubject[subject] !== "object") {
    a.bySubject[subject] = {
      level: 0,
      correctStreak: 0,
      missStreak: 0,
      dontKnowCount: 0,
      correctCount: 0,
      answeredCount: 0,
    };
  }
  const s = a.bySubject[subject];
  s.level = Math.max(-3, Math.min(3, Math.round(Number(s.level) || 0)));
  s.correctStreak = Math.max(0, Math.floor(Number(s.correctStreak) || 0));
  s.missStreak = Math.max(0, Math.floor(Number(s.missStreak) || 0));
  s.dontKnowCount = Math.max(0, Math.floor(Number(s.dontKnowCount) || 0));
  s.correctCount = Math.max(0, Math.floor(Number(s.correctCount) || 0));
  s.answeredCount = Math.max(0, Math.floor(Number(s.answeredCount) || 0));
  s.choice = s.choice === "easier" || s.choice === "right" || s.choice === "harder" ? s.choice : "";
  s.choiceAt = Math.max(0, Number(s.choiceAt) || 0);
  return s;
}

/** How far automatic marking may move a pinned choice. */
function difficultyBand(choice) {
  if (choice === "easier") return { min: -3, max: -2 };
  if (choice === "right") return { min: -2, max: 0 };
  if (choice === "harder") return { min: -1, max: 3 };
  return { min: -3, max: 3 };
}

/**
 * Level used to pick questions.
 * Early and middle stages stay gentle unless a parent or child pins "A bit harder".
 * A high automatic score from easy First steps questions does not jump the next level.
 */
function effectiveAdaptLevel(profile, subject, stage) {
  const s = ensureAdaptSubject(profile, subject);
  let level = s.level;
  const stageN = Number(stage) || 1;
  const core = subject === "maths" || subject === "english" || subject === "science";
  if (s.choice === "easier") level = Math.min(level, -2);
  else if (s.choice === "right") level = Math.min(level, 0);
  else if (s.choice === "harder") level = Math.max(Math.min(level, 3), -1);
  else if (core) {
    if (stageN <= 3) level = Math.min(level, 0);
    else level = Math.min(level, 1);
  }
  return Math.max(-3, Math.min(3, level));
}

/** Pin Easier / Just right / A bit harder. Does not clear stars, badges or lesson ticks. */
function setDifficultyChoice(profile, subject, choice) {
  const levels = { easier: -2, right: 0, harder: 1 };
  if (!profile || !subject || !Object.prototype.hasOwnProperty.call(levels, choice)) return 0;
  const s = ensureAdaptSubject(profile, subject);
  s.choice = choice;
  s.choiceAt = Date.now();
  s.level = levels[choice];
  s.correctStreak = 0;
  s.missStreak = 0;
  profile.updatedAt = Date.now();
  return s.level;
}

function difficultyNote(choice) {
  if (choice === "easier") return "Pinned to easier. Lessons stay on the gentle questions.";
  if (choice === "harder")
    return "Pinned a bit harder. Every lesson still starts with an easy question, then climbs further.";
  if (choice === "right") return "Pinned to just right. An easy start, then a small step up.";
  return "Not pinned. Every lesson starts easy, then climbs. Early levels stay gentle.";
}

function getAdaptLevel(profile, subject) {
  return ensureAdaptSubject(profile, subject).level;
}

function adaptLevelLabel(level) {
  const n = Math.max(-3, Math.min(3, Number(level) || 0));
  if (n <= -2) return "Easier questions";
  if (n === -1) return "A bit easier";
  if (n === 0) return "Just right";
  if (n === 1) return "A bit harder";
  return "Harder questions";
}

/**
 * Update difficulty from an answer.
 * result: "correct" | "wrong" | "dontKnow"
 * skillId optional — stored in progress log for graphs / tailoring
 */
function recordAdaptResult(profile, subject, result, skillId) {
  if (!profile || !subject) return 0;
  const s = ensureAdaptSubject(profile, subject);
  s.answeredCount++;
  if (result === "correct") {
    s.correctCount++;
    s.correctStreak++;
    s.missStreak = 0;
    // Getting loads right → a little harder, slowly. A pin sets the ceiling.
    const cap = difficultyBand(s.choice).max;
    if (s.correctStreak >= 6 && s.level < cap) {
      s.level = Math.min(cap, s.level + 1);
      s.correctStreak = 0;
    }
  } else if (result === "dontKnow") {
    s.dontKnowCount++;
    s.missStreak++;
    s.correctStreak = 0;
    // Each "I don't know" eases; repeated ones ease faster
    const floor = difficultyBand(s.choice).min;
    const drop = s.missStreak >= 3 ? 2 : 1;
    s.level = Math.max(floor, s.level - drop);
  } else {
    // wrong
    s.missStreak++;
    s.correctStreak = 0;
    const floor = difficultyBand(s.choice).min;
    if (s.missStreak >= 3) {
      s.level = Math.max(floor, s.level - 1);
      s.missStreak = 1;
    } else if (s.missStreak >= 2 && s.level > floor) {
      s.level = Math.max(floor, s.level - 1);
    }
  }
  const band = difficultyBand(s.choice);
  s.level = Math.max(band.min, Math.min(band.max, s.level));
  try {
    logProgress(profile, {
      subject,
      skillId: skillId || null,
      kind: result === "dontKnow" ? "dontKnow" : result === "correct" ? "correct" : "wrong",
      score: result === "correct" ? 100 : result === "dontKnow" ? 0 : 40,
      adaptLevel: s.level,
    });
  } catch (_) {
    /* ignore */
  }
  profile.updatedAt = Date.now();
  return s.level;
}

/** Fingerprint a question so we can avoid repeats */
function questionFingerprint(q) {
  if (!q) return "";
  return String(q.q || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .slice(0, 120);
}

function ensureRecentQuestions(profile, subject) {
  if (!profile.recentQuestions || typeof profile.recentQuestions !== "object") {
    profile.recentQuestions = {};
  }
  if (!Array.isArray(profile.recentQuestions[subject])) {
    profile.recentQuestions[subject] = [];
  }
  return profile.recentQuestions[subject];
}

/** Remember a question answered correctly so a later lesson can skip it. */
function noteMasteredQuestion(profile, subject, question) {
  if (!profile || !subject || !question) return;
  if (!profile.masteredQs || typeof profile.masteredQs !== "object" || Array.isArray(profile.masteredQs)) {
    profile.masteredQs = {};
  }
  if (!Array.isArray(profile.masteredQs[subject])) profile.masteredQs[subject] = [];
  const fp = questionFingerprint(question);
  if (!fp) return;
  const list = profile.masteredQs[subject];
  if (!list.includes(fp)) list.push(fp);
  while (list.length > 400) list.shift();
  profile.updatedAt = Date.now();
}

function rememberAskedQuestions(profile, subject, questions) {
  if (!profile || !subject || !questions || !questions.length) return;
  const list = ensureRecentQuestions(profile, subject);
  for (const q of questions) {
    const fp = questionFingerprint(q);
    if (!fp) continue;
    const idx = list.indexOf(fp);
    if (idx >= 0) list.splice(idx, 1);
    list.push(fp);
  }
  // Long enough to cover several lessons of the same subject, so a new attempt
  // starts on questions the child has not just seen.
  while (list.length > 120) list.shift();
  profile.updatedAt = Date.now();
}

function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Prefer questions not asked recently. Falls back to full pool if filtered empty.
 */
function preferFreshQuestions(pool, profile, subject) {
  if (!pool || !pool.length) return [];
  const recent = new Set(
    profile && subject ? ensureRecentQuestions(profile, subject) : []
  );
  const fresh = pool.filter((q) => !recent.has(questionFingerprint(q)));
  return fresh.length ? fresh : pool.slice();
}

function mergeAdapt(a, b) {
  const out = { bySubject: {} };
  const A = a && typeof a === "object" ? a : {};
  const B = b && typeof b === "object" ? b : {};
  const keys = new Set([
    ...Object.keys(A.bySubject || {}),
    ...Object.keys(B.bySubject || {}),
  ]);
  for (const sub of keys) {
    const x = (A.bySubject && A.bySubject[sub]) || {};
    const y = (B.bySubject && B.bySubject[sub]) || {};
    const xChoice = x.choice === "easier" || x.choice === "right" || x.choice === "harder" ? x.choice : "";
    const yChoice = y.choice === "easier" || y.choice === "right" || y.choice === "harder" ? y.choice : "";
    const xAt = Number(x.choiceAt) || 0;
    const yAt = Number(y.choiceAt) || 0;
    // A pinned Easier / Just right / Harder from the newer device wins.
    // With no pin, keep the higher automatic climb so a stale Mac cannot wipe it.
    let picked = null;
    if (xChoice && yChoice) picked = xAt >= yAt ? x : y;
    else if (xChoice) picked = x;
    else if (yChoice) picked = y;
    if (picked) {
      const choice = picked.choice === "easier" || picked.choice === "right" || picked.choice === "harder" ? picked.choice : "";
      out.bySubject[sub] = {
        level: Math.max(-3, Math.min(3, Math.round(Number(picked.level) || 0))),
        correctStreak: Math.max(0, Math.floor(Number(picked.correctStreak) || 0)),
        missStreak: Math.max(0, Math.floor(Number(picked.missStreak) || 0)),
        dontKnowCount: Math.max(Number(x.dontKnowCount) || 0, Number(y.dontKnowCount) || 0),
        correctCount: Math.max(Number(x.correctCount) || 0, Number(y.correctCount) || 0),
        answeredCount: Math.max(Number(x.answeredCount) || 0, Number(y.answeredCount) || 0),
        choice,
        choiceAt: Math.max(xAt, yAt),
      };
    } else {
      out.bySubject[sub] = {
        level: Math.max(Number(x.level) || 0, Number(y.level) || 0),
        correctStreak: Math.max(Number(x.correctStreak) || 0, Number(y.correctStreak) || 0),
        missStreak: Math.max(Number(x.missStreak) || 0, Number(y.missStreak) || 0),
        dontKnowCount: Math.max(Number(x.dontKnowCount) || 0, Number(y.dontKnowCount) || 0),
        correctCount: Math.max(Number(x.correctCount) || 0, Number(y.correctCount) || 0),
        answeredCount: Math.max(Number(x.answeredCount) || 0, Number(y.answeredCount) || 0),
        choice: "",
        choiceAt: 0,
      };
    }
  }
  return out;
}

/** Safe learning-time shape + roll “today” if the calendar day changed */
/** Sittings within this gap are one block (stops 1-minute session spam). */
const SESSION_JOIN_MS = 2 * 60 * 1000;

function sessionEndMs(s) {
  if (!s) return 0;
  const start = Number(s.startMs) || 0;
  const marked = Number(s.endMs) || start;
  const byDur = start + (Math.max(0, Number(s.sec) || 0) + Math.max(0, Number(s.idleSec) || 0)) * 1000;
  return Math.max(marked, byDur, start);
}

/** Merge overlapping / back-to-back fragments into real sittings. Cap time to wall clock. */
function coalesceSessions(sessions) {
  const list = (sessions || [])
    .filter((s) => s && (Number(s.startMs) || Number(s.endMs)))
    .map((s) => ({
      id: s.id || "",
      date: s.date || "",
      startMs: Number(s.startMs) || Number(s.endMs) || 0,
      endMs: sessionEndMs(s),
      sec: Math.max(0, Math.floor(Number(s.sec) || 0)),
      idleSec: Math.max(0, Math.floor(Number(s.idleSec) || 0)),
      open: !!s.open,
    }))
    .sort((a, b) => a.startMs - b.startMs);
  const out = [];
  for (const s of list) {
    const last = out[out.length - 1];
    if (
      last &&
      s.date === last.date &&
      s.startMs <= last.endMs + SESSION_JOIN_MS
    ) {
      last.endMs = Math.max(last.endMs, s.endMs);
      last.sec += s.sec;
      last.idleSec += s.idleSec;
      last.open = last.open || s.open;
      last.id = last.open ? last.id || s.id : last.id || s.id;
    } else {
      out.push({ ...s });
    }
  }
  for (const s of out) {
    const wall = Math.max(0, Math.floor((s.endMs - s.startMs) / 1000));
    const raw = s.sec + s.idleSec;
    if (wall > 0 && raw > wall) {
      s.idleSec = Math.round((s.idleSec * wall) / raw);
      s.sec = Math.max(0, wall - s.idleSec);
    }
  }
  return out.slice(-80);
}

function rebuildLearningTimeFromSessions(lt) {
  const prevDays = lt.days && typeof lt.days === "object" ? lt.days : {};
  const prevIdle = lt.idleDays && typeof lt.idleDays === "object" ? lt.idleDays : {};
  const sessions = coalesceSessions(lt.sessions);
  const days = {};
  const idleDays = {};
  for (const s of sessions) {
    if (!s.date) continue;
    days[s.date] = (days[s.date] || 0) + s.sec;
    idleDays[s.date] = (idleDays[s.date] || 0) + s.idleSec;
  }
  for (const [k, v] of Object.entries(prevDays)) {
    if (days[k] == null) days[k] = Math.max(0, Math.floor(Number(v) || 0));
  }
  for (const [k, v] of Object.entries(prevIdle)) {
    if (idleDays[k] == null) idleDays[k] = Math.max(0, Math.floor(Number(v) || 0));
  }
  const today = todayKey();
  lt.sessions = sessions;
  lt.days = days;
  lt.idleDays = idleDays;
  lt.totalSec = Object.values(days).reduce((n, v) => n + (Number(v) || 0), 0);
  lt.idleSec = Object.values(idleDays).reduce((n, v) => n + (Number(v) || 0), 0);
  lt.todayKey = today;
  lt.todaySec = Math.max(0, Math.floor(Number(days[today]) || 0));
  lt.todayIdleSec = Math.max(0, Math.floor(Number(idleDays[today]) || 0));
  return lt;
}

function ensureLearningTime(profile) {
  const base = {
    totalSec: 0,
    idleSec: 0,
    todaySec: 0,
    todayIdleSec: 0,
    todayKey: null,
    sessions: [],
    days: {},
    idleDays: {},
  };
  let lt =
    profile && profile.learningTime && typeof profile.learningTime === "object"
      ? { ...base, ...profile.learningTime }
      : { ...base };
  if (!lt.days || typeof lt.days !== "object" || Array.isArray(lt.days)) lt.days = {};
  if (!lt.idleDays || typeof lt.idleDays !== "object" || Array.isArray(lt.idleDays)) {
    lt.idleDays = {};
  }
  if (!Array.isArray(lt.sessions)) lt.sessions = [];
  rebuildLearningTimeFromSessions(lt);
  if (profile) profile.learningTime = lt;
  return lt;
}

/** Human duration: 45s · 12m · 1h 05m · 2h 30m */
function formatDuration(sec) {
  sec = Math.max(0, Math.floor(Number(sec) || 0));
  if (sec < 60) return sec + "s";
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h <= 0) return m + "m";
  if (m <= 0) return h + "h";
  return h + "h " + String(m).padStart(2, "0") + "m";
}

function formatClockMs(ms) {
  try {
    return new Date(ms).toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (_) {
    return "—";
  }
}

function formatDayLabel(dateStr) {
  if (!dateStr) return "—";
  const today = todayKey();
  if (dateStr === today) return "Today";
  try {
    const y = new Date(today + "T12:00:00");
    y.setDate(y.getDate() - 1);
    const yKey =
      y.getFullYear() +
      "-" +
      String(y.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(y.getDate()).padStart(2, "0");
    if (dateStr === yKey) return "Yesterday";
  } catch (_) {
    /* ignore */
  }
  try {
    return new Date(dateStr + "T12:00:00").toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  } catch (_) {
    return dateStr;
  }
}

/**
 * Add learning seconds while the child has the lab open.
 * kind: "active" (interacting) | "idle" (tab open but not doing anything)
 */
function addLearningSeconds(profile, seconds, atMs, kind) {
  if (!profile || !(seconds > 0)) return ensureLearningTime(profile);
  const now = typeof atMs === "number" ? atMs : Date.now();
  const isIdle = kind === "idle";
  const lt = ensureLearningTime(profile);
  const day = todayKey();
  const add = Math.floor(seconds);

  let open = lt.sessions.find((s) => s && s.open);
  if (!open) {
    const last = lt.sessions[lt.sessions.length - 1];
    if (
      last &&
      last.date === day &&
      now - sessionEndMs(last) <= SESSION_JOIN_MS
    ) {
      last.open = true;
      open = last;
    } else {
      open = {
        id: (profile.id || "kid") + "-" + now,
        date: day,
        startMs: now,
        endMs: now,
        sec: 0,
        idleSec: 0,
        open: true,
      };
      lt.sessions.push(open);
    }
  }
  if (isIdle) {
    open.idleSec = Math.max(0, Math.floor(Number(open.idleSec) || 0)) + add;
  } else {
    open.sec = Math.max(0, Math.floor(Number(open.sec) || 0)) + add;
  }
  open.endMs = now;
  open.date = open.date || day;
  if (lt.sessions.length > 80) lt.sessions = lt.sessions.slice(-80);

  rebuildLearningTimeFromSessions(lt);
  if (!isIdle) {
    try {
      syncTimeBonus(profile);
    } catch (_) {
      /* ignore */
    }
  }
  profile.learningTime = lt;
  profile.updatedAt = Math.max(Number(profile.updatedAt) || 0, now);
  return lt;
}

function beginLearningSession(profile) {
  if (!profile) return null;
  const lt = ensureLearningTime(profile);
  const now = Date.now();
  const day = todayKey();
  const last = lt.sessions[lt.sessions.length - 1];
  if (last && last.date === day && now - sessionEndMs(last) <= SESSION_JOIN_MS) {
    last.open = true;
    last.endMs = now;
    profile.learningTime = lt;
    return last;
  }
  for (const s of lt.sessions) {
    if (s && s.open) {
      s.open = false;
      if (!s.endMs) s.endMs = now;
    }
  }
  const sess = {
    id: (profile.id || "kid") + "-" + now,
    date: day,
    startMs: now,
    endMs: now,
    sec: 0,
    idleSec: 0,
    open: true,
  };
  lt.sessions.push(sess);
  if (lt.sessions.length > 80) lt.sessions = lt.sessions.slice(-80);
  profile.learningTime = lt;
  return sess;
}

function endLearningSession(profile) {
  if (!profile) return;
  const lt = ensureLearningTime(profile);
  for (const s of lt.sessions) {
    if (s && s.open) {
      s.open = false;
      s.endMs = Date.now();
    }
  }
  profile.learningTime = lt;
}

function mergeLearningTime(a, b) {
  const A = a && typeof a === "object" ? a : {};
  const B = b && typeof b === "object" ? b : {};
  const localOpen = (A.sessions || []).some((s) => s && s.open);
  const merged = rebuildLearningTimeFromSessions({
    sessions: [...(A.sessions || []), ...(B.sessions || [])],
  });
  if (localOpen && merged.sessions.length) {
    merged.sessions[merged.sessions.length - 1].open = true;
  } else {
    for (const s of merged.sessions) s.open = false;
  }
  return merged;
}

/** Summary for scoreboards / parent view */
function learningTimeSummary(profile) {
  const lt = ensureLearningTime(profile || {});
  const today = todayKey();
  const todayActive =
    lt.todayKey === today ? lt.todaySec : Math.floor(Number(lt.days[today]) || 0);
  const todayIdle =
    lt.todayKey === today
      ? lt.todayIdleSec
      : Math.floor(Number(lt.idleDays[today]) || 0);

  const dayKeys = [
    ...new Set([
      ...Object.keys(lt.days || {}),
      ...Object.keys(lt.idleDays || {}),
    ]),
  ]
    .filter(
      (d) => (Number(lt.days[d]) || 0) > 0 || (Number(lt.idleDays[d]) || 0) > 0
    )
    .sort()
    .reverse()
    .slice(0, 7);

  const recentDays = dayKeys.map((date) => {
    const active = Math.floor(Number(lt.days[date]) || 0);
    const idle = Math.floor(Number(lt.idleDays[date]) || 0);
    const daySessions = (lt.sessions || [])
      .filter(
        (s) =>
          s && s.date === date && ((s.sec || 0) > 0 || (s.idleSec || 0) > 0)
      )
      .sort((a, b) => (a.startMs || 0) - (b.startMs || 0));
    const slots = daySessions.map((s) => {
      const start = formatClockMs(s.startMs);
      const end = formatClockMs(s.endMs || s.startMs);
      return {
        start,
        end,
        sec: s.sec || 0,
        idleSec: s.idleSec || 0,
        label: start === end ? start : start + "–" + end,
        open: !!s.open,
      };
    });
    return {
      date,
      label: formatDayLabel(date),
      sec: active,
      idleSec: idle,
      dur: formatDuration(active),
      idleDur: formatDuration(idle),
      slots,
      slotText: slots.map((s) => s.label + (s.open ? " (now)" : "")).join(", "),
    };
  });

  return {
    totalSec: lt.totalSec,
    idleSec: lt.idleSec,
    todaySec: todayActive,
    todayIdleSec: todayIdle,
    totalLabel: formatDuration(lt.totalSec),
    idleLabel: formatDuration(lt.idleSec),
    todayLabel: formatDuration(todayActive),
    todayIdleLabel: formatDuration(todayIdle),
    recentDays,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createFreshState();
    const data = JSON.parse(raw);
    if (!data.profiles || typeof data.profiles !== "object") {
      return createFreshState();
    }
    // Ensure both kids exist and are safe shapes
    for (const id of Object.keys(LEARNERS)) {
      data.profiles[id] = normalizeProfile(id, data.profiles[id]);
    }
    // Drop invalid active learner
    if (data.activeLearner && !LEARNERS[data.activeLearner]) {
      data.activeLearner = null;
    }
    return data;
  } catch {
    return createFreshState();
  }
}

function createFreshState() {
  return {
    version: 1,
    activeLearner: null,
    profiles: {
      bella: defaultProfile("bella"),
      george: defaultProfile("george"),
    },
  };
}

function saveState(state) {
  // Bump updatedAt on active profile when they have progress or are saving work
  if (state.activeLearner && state.profiles[state.activeLearner]) {
    const p = state.profiles[state.activeLearner];
    p.updatedAt = Date.now();
    p.id = state.activeLearner;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error("localStorage save failed", e);
    throw e;
  }
}

/** Force-save a specific learner (e.g. after exam) to local + cloud */
async function persistLearner(state, learnerId) {
  if (!state.profiles[learnerId]) return;
  state.profiles[learnerId].updatedAt = Date.now();
  state.profiles[learnerId].id = learnerId;
  saveState(state);
  if (typeof ensureCloudEnabled === "function") ensureCloudEnabled();
  if (typeof pushProfile === "function" && typeof isSyncEnabled === "function" && isSyncEnabled()) {
    return pushProfile(learnerId, state.profiles[learnerId]);
  }
  return { skipped: true };
}

function exportState(state) {
  return JSON.stringify(state, null, 2);
}

function importState(json) {
  const data = JSON.parse(json);
  if (!data.profiles) throw new Error("Invalid backup");
  for (const id of Object.keys(LEARNERS)) {
    if (!data.profiles[id]) data.profiles[id] = defaultProfile(id);
  }
  data.version = 1;
  return data;
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function updateStreak(profile) {
  const today = todayKey();
  if (profile.lastActiveDate === today) return;
  if (!profile.lastActiveDate) {
    profile.streak = 1;
  } else {
    const prev = new Date(profile.lastActiveDate);
    const now = new Date(today);
    const diff = Math.round((now - prev) / 86400000);
    profile.streak = diff === 1 ? (profile.streak || 0) + 1 : 1;
  }
  profile.lastActiveDate = today;
  if (profile.streak >= 3) unlockBadge(profile, "streak_3");
  if (profile.streak >= 7) unlockBadge(profile, "streak_7");
}

function addXp(profile, amount) {
  profile.xp = (Number(profile.xp) || 0) + Math.max(0, Math.round(Number(amount) || 0));
  const newLevel = 1 + Math.floor(profile.xp / 100);
  profile.level = newLevel;
}

/** Harder adaptive level → more XP; easier → a bit less (still fair). */
function xpMultiplierForAdapt(level) {
  const n = Math.max(-3, Math.min(3, Number(level) || 0));
  const table = {
    "-3": 0.7,
    "-2": 0.8,
    "-1": 0.9,
    "0": 1,
    "1": 1.15,
    "2": 1.35,
    "3": 1.55,
  };
  return table[String(n)] || 1;
}

/**
 * Award XP scaled by subject difficulty (and optional question difficulty).
 * questionDiff: 0 = help/easy, 1 = normal, 2 = stretch
 * Returns actual XP added.
 */
function awardXp(profile, baseAmount, opts) {
  opts = opts || {};
  let amount = Math.max(0, Number(baseAmount) || 0);
  if (!amount) return 0;
  let mult = 1;
  if (opts.subject && typeof getAdaptLevel === "function") {
    mult *= xpMultiplierForAdapt(getAdaptLevel(profile, opts.subject));
  }
  if (typeof opts.questionDiff === "number") {
    if (opts.questionDiff <= 0) mult *= 0.75;
    else if (opts.questionDiff >= 2) mult *= 1.25;
  }
  if (opts.perfect) mult *= 1.1;
  const gained = Math.max(1, Math.round(amount * mult));
  addXp(profile, gained);
  return gained;
}

function unlockBadge(profile, badgeId) {
  if (!profile || !badgeId) return false;
  if (!Array.isArray(profile.badges)) profile.badges = [];
  if (!profile.badges.includes(badgeId)) {
    profile.badges.push(badgeId);
    return true;
  }
  return false;
}

function questionsForLearner(subject, learnerId) {
  const stage = LEARNERS[learnerId] ? LEARNERS[learnerId].stage : "both";
  const bank = (typeof DIAGNOSTICS !== "undefined" && DIAGNOSTICS[subject]) || [];
  return bank.filter((q) => q.stage === "both" || q.stage === stage);
}

function normaliseAnswer(str) {
  return String(str ?? "")
    .trim()
    .toLowerCase()
    .replace(/,/g, "")
    .replace(/£/g, "")
    .replace(/%/g, "")
    .replace(/[?.!]+$/g, "")
    .replace(/\s+/g, " ");
}

/** Small whole numbers, so "seven" and "7" can both be right. */
const ANSWER_NUMBER_WORDS = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen",
  "eighteen", "nineteen", "twenty",
];

function answerForms(raw) {
  const forms = new Set();
  const base = normaliseAnswer(raw);
  if (!base) return forms;
  forms.add(base);
  const stripped = base
    .replace(/\bpounds?\b/g, "")
    .replace(/\bpence\b/g, "")
    .replace(/\bpercent\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (/^-?\d+(?:\.\d+)?$/.test(stripped)) {
    forms.add(stripped);
    const n = Number(stripped);
    if (Number.isInteger(n)) forms.add(String(n));
    if (Number.isInteger(n) && n >= 0 && n < ANSWER_NUMBER_WORDS.length) {
      forms.add(ANSWER_NUMBER_WORDS[n]);
    }
  }
  const word = ANSWER_NUMBER_WORDS.indexOf(base);
  if (word >= 0) forms.add(String(word));
  return forms;
}

function checkAnswer(question, userAnswer) {
  if (!question) return false;
  if (question.type === "multi") {
    const want = Number(question.answer);
    const got = Number(userAnswer);
    return Number.isInteger(want) && got === want;
  }
  const accepted = new Set();
  for (const form of answerForms(question.answer)) accepted.add(form);
  if (question.accept && question.accept.length) {
    for (const extra of question.accept) {
      for (const form of answerForms(extra)) accepted.add(form);
    }
  }
  if (!accepted.size) return false;
  for (const form of answerForms(userAnswer)) {
    if (accepted.has(form)) return true;
  }
  return false;
}

/**
 * Full Rawson pathway: current level through to GCSE, working towards grades 8–9.
 * Each stage unlocks when the previous stage is 100% complete for that subject.
 */
const COURSE_STAGES = {
  1: {
    id: 1,
    name: "First steps",
    emoji: "🌱",
    short: "1",
    gradeBand: "Year 2–3 · about two school years",
    blurb: "Counting, bonds and simple words. No algebra yet. This level is meant to last.",
  },
  2: {
    id: 2,
    name: "Intermediate",
    emoji: "🚀",
    short: "I",
    gradeBand: "Year 4 · about one school year",
    blurb: "Times tables, bigger numbers and clearer writing. Still primary school.",
  },
  3: {
    id: 3,
    name: "Secure",
    emoji: "🔷",
    short: "S",
    gradeBand: "Year 5–6 · about two school years",
    blurb: "Secure primary work. Letters, gradients and standard form wait until GCSE Core.",
  },
  4: {
    id: 4,
    name: "GCSE Core",
    emoji: "📘",
    short: "C",
    gradeBand: "Secondary · about three school years",
    blurb: "After a full primary course. Algebra starts here. Foundation GCSE topics live in this level.",
  },
  5: {
    id: 5,
    name: "GCSE Higher",
    emoji: "🎯",
    short: "H",
    gradeBand: "Years 10–11 · about two school years",
    blurb: "Higher-tier methods, multi-step problems and exam technique.",
  },
  6: {
    id: 6,
    name: "Grades 8–9 stretch",
    emoji: "⭐",
    short: "8–9",
    gradeBand: "Higher-tier stretch",
    blurb: "Working towards grades 8–9 after the GCSE course. This is practice, not a promised grade.",
  },
};

const MAX_COURSE_STAGE = 6;

/** Kid-facing names for fun courses (not GCSE “Intermediate”). */
const FUN_STAGE_NAMES = {
  karting: {
    1: { name: "First laps", emoji: "🌱", short: "1", gradeBand: "Beginner · helmet on", blurb: "Safety, kit, the kart, and your first slow laps." },
    2: { name: "Getting quicker", emoji: "🚦", short: "2", gradeBand: "Flags, starts, smoother feet", blurb: "Yellow flags, visors, and lights-out starts." },
    3: { name: "Race craft", emoji: "🔷", short: "3", gradeBand: "Line, traffic, wet and dry", blurb: "Racing line, blue flags, and using the track." },
    4: { name: "Club racer", emoji: "🏁", short: "4", gradeBand: "Overtaking, braking, kerbs", blurb: "Leave a kart’s width. Brake in a straight line." },
    5: { name: "Hot lap", emoji: "🎯", short: "5", gradeBand: "Setup, strategy, grip", blurb: "Tyres, weather, and thinking a corner ahead." },
    6: { name: "Champion", emoji: "⭐", short: "6", gradeBand: "Season brain · consistent laps", blurb: "Points over one hero crash. Same marks, every lap." },
  },
  investing: {
    1: { name: "Pocket money", emoji: "🌱", short: "1", gradeBand: "Piggy bank · start here", blurb: "Save, the 20% rule, and what money is." },
    2: { name: "The snowball", emoji: "❄️", short: "2", gradeBand: "Growth on growth", blurb: "Leave it in. Needs vs wants. Time starts to matter." },
    3: { name: "Real things", emoji: "🔷", short: "3", gradeBand: "Gold, shops, wobble", blurb: "Metals, bags of shops, and it can go down." },
    4: { name: "Markets", emoji: "📈", short: "4", gradeBand: "Risk, mix, fees", blurb: "Never lunch money. Mix is a seatbelt." },
    5: { name: "Your plan", emoji: "🎯", short: "5", gradeBand: "Rules on a calm day", blurb: "Write the plan while you are calm. Fees nibble." },
    6: { name: "Long-term", emoji: "⭐", short: "6", gradeBand: "Years · not headlines", blurb: "20% + mix + cheap + years. Not licensed advice." },
  },
  horses: {
    1: { name: "First yard", emoji: "🌱", short: "1", gradeBand: "Beginner · hat on", blurb: "Water, grooming, the stable, and kind hands." },
    2: { name: "Daily care", emoji: "🪣", short: "2", gradeBand: "Feet, beds, buckets", blurb: "Hooves, ice in buckets, and a clean bed." },
    3: { name: "Riding on", emoji: "🔷", short: "3", gradeBand: "Walk, tack, quiet hands", blurb: "Mount from the left. Soft reins. Fit matters." },
    4: { name: "Horse sports", emoji: "🏇", short: "4", gradeBand: "Yard sense · after work", blurb: "Cool them down. Field checks. Aisle clear." },
    5: { name: "Yard pro", emoji: "🎯", short: "5", gradeBand: "Health tells · tack care", blurb: "Notice sores. Leather can snap. Tell an adult." },
    6: { name: "Horsemaster", emoji: "⭐", short: "6", gradeBand: "Care is the job", blurb: "Leave the yard better. Champions still pick feet." },
  },
  f1: {
    1: { name: "First grid", emoji: "🌱", short: "1", gradeBand: "Year 3 · start here", blurb: "Teams, flags, pit stops, the car, history and easy lap sums. No this-season line-ups." },
    2: { name: "Reading the race", emoji: "🚦", short: "2", gradeBand: "A step harder", blurb: "The same six ideas, with more of the rules. Facts that change each year stay out." },
    3: { name: "How it works", emoji: "🔷", short: "3", gradeBand: "Wings, tyres, brakes", blurb: "Downforce, slick tyres and brakes, still in plain words and small numbers." },
    4: { name: "Race craft", emoji: "🏁", short: "4", gradeBand: "History that stays true", blurb: "1950 onwards. A win’s points can change, so we learn the idea, not a table." },
    5: { name: "Hot lap sums", emoji: "🎯", short: "5", gradeBand: "Means and fuel stories", blurb: "Averages of lap times and simple fuel stories. Still no letters for numbers." },
    6: { name: "Champion", emoji: "⭐", short: "6", gradeBand: "Putting it together", blurb: "Flags, history and the harder sums. The rule book can still change next season." },
  },
  horseworld: {
    1: { name: "First horses", emoji: "🌱", short: "1", gradeBand: "Breeds and kind rules", blurb: "Breeds, gaits, famous horses, yard rules and easy hand sums." },
    2: { name: "How they move", emoji: "🐴", short: "2", gradeBand: "Walk, trot, canter", blurb: "The same ideas, a step harder. 14.2 hands is not a decimal." },
    3: { name: "Famous and real", emoji: "🔷", short: "3", gradeBand: "History, not this season", blurb: "Red Rum’s three Nationals stay true. This year’s star is news, not a lesson." },
    4: { name: "Horse sports", emoji: "🏇", short: "4", gradeBand: "Racing, dressage, care", blurb: "What the sports are, and how to leave a horse better than you found it." },
    5: { name: "Yard maths", emoji: "🎯", short: "5", gradeBand: "Hands, strides, time", blurb: "Hands, strides and small feed stories. The yard’s real chart beats a story sum." },
    6: { name: "Horsemaster", emoji: "⭐", short: "6", gradeBand: "Care and craft together", blurb: "Movement, history and the sums, all in one round." },
  },
};

function courseStageMeta(subject, stageNum) {
  const n = Number(stageNum) || 1;
  const fun = FUN_STAGE_NAMES[subject] && FUN_STAGE_NAMES[subject][n];
  if (fun) return { id: n, ...fun };
  return COURSE_STAGES[n] || COURSE_STAGES[1];
}

/** XP base per lesson by stage (higher stages reward more) */
function stageXpBase(stageNum) {
  const s = Number(stageNum) || 1;
  return 20 + s * 10; // 30 … 80
}

/** Lookup teach bank for a stage number */
function getStageTeachBank(stageNum) {
  const stage = Number(stageNum) || 1;
  // Karting / horses stages 2–6 are patched onto the core banks
  if (stage >= 2 && typeof funInstallStages === "function") {
    try {
      funInstallStages();
    } catch (_) {
      /* ignore */
    }
  }
  if (stage <= 1) {
    return typeof TEACH_MODULES !== "undefined" ? TEACH_MODULES : null;
  }
  const name = `TEACH_MODULES_STAGE${stage}`;
  try {
    // eslint-disable-next-line no-eval
    const bank = typeof globalThis !== "undefined" ? globalThis[name] : undefined;
    if (bank) return bank;
  } catch (_) {
    /* ignore */
  }
  // Browser globals (no modules)
  if (stage === 2 && typeof TEACH_MODULES_STAGE2 !== "undefined") return TEACH_MODULES_STAGE2;
  if (stage === 3 && typeof TEACH_MODULES_STAGE3 !== "undefined") return TEACH_MODULES_STAGE3;
  if (stage === 4 && typeof TEACH_MODULES_STAGE4 !== "undefined") return TEACH_MODULES_STAGE4;
  if (stage === 5 && typeof TEACH_MODULES_STAGE5 !== "undefined") return TEACH_MODULES_STAGE5;
  if (stage === 6 && typeof TEACH_MODULES_STAGE6 !== "undefined") return TEACH_MODULES_STAGE6;
  return null;
}

/** Cloud-safe stage key. Firebase RTDB turns {1: …} into [null, …] and wipes progress. */
function stageStorageKey(n) {
  return `s${Number(n) || 1}`;
}

function parseStageStorageKey(k) {
  if (typeof k === "number" && Number.isFinite(k)) return k;
  const s = String(k || "");
  if (/^s\d+$/i.test(s)) return Number(s.slice(1));
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

/** Ticks without a stage field are First steps only — never copy them onto stage 2+. */
function completionBelongsToStage(rec, stageNum) {
  const stage = Number(stageNum) || 1;
  if (!rec) return false;
  if (typeof rec === "object" && rec.stage != null && rec.stage !== "") {
    return Number(rec.stage) === stage;
  }
  return stage === 1;
}

function filterCompletionsForStage(completed, stageNum) {
  const src =
    completed && typeof completed === "object" && !Array.isArray(completed) ? completed : {};
  const out = {};
  for (const [id, rec] of Object.entries(src)) {
    if (completionBelongsToStage(rec, stageNum)) out[id] = rec;
  }
  return out;
}

function sanitiseStageCompletions(st, stageNum) {
  if (!st || typeof st !== "object") return st;
  st.completed = filterCompletionsForStage(st.completed, stageNum);
  return st;
}

function normaliseStageRecord(st) {
  if (!st || typeof st !== "object") {
    return { path: [], completed: {}, generatedAt: 0, focusMessage: "" };
  }
  return {
    path: Array.isArray(st.path) ? st.path.slice() : [],
    completed:
      st.completed && typeof st.completed === "object" && !Array.isArray(st.completed)
        ? { ...st.completed }
        : {},
    generatedAt: st.generatedAt || 0,
    focusMessage: st.focusMessage || "",
  };
}

/**
 * Pull stages out of every shape we have shipped:
 *   { s1: … }           — cloud-safe
 *   { 1: … } / { "1" }  — in-memory / localStorage
 *   [null, stage1]      — Firebase array (the wipe bug)
 *   { path, completed } — original flat course
 */
function collectStageMap(c) {
  const out = {};
  const src = c && c.stages;
  if (Array.isArray(src)) {
    src.forEach((st, i) => {
      if (!st || typeof st !== "object") return;
      const n = i >= 1 ? i : 1;
      out[n] = normaliseStageRecord(st);
    });
  } else if (src && typeof src === "object") {
    for (const [k, st] of Object.entries(src)) {
      if (!st || typeof st !== "object") continue;
      const n = parseStageStorageKey(k);
      if (!Number.isFinite(n) || n < 1) continue;
      out[n] = normaliseStageRecord(st);
    }
  }
  if (!out[1] && (Array.isArray(c.path) || c.completed)) {
    out[1] = normaliseStageRecord({
      path: c.path,
      completed: c.completed,
      generatedAt: c.generatedAt,
      focusMessage: c.focusMessage,
    });
  }
  return out;
}

/** Normalise one subject course: flat / Firebase-array / s-keys → { activeStage, stages } */
function migrateCourseEntry(c) {
  if (!c || typeof c !== "object") return null;
  const stages = collectStageMap(c);
  const active = Number(c.activeStage) || 1;
  const paceDone = {};
  const rawDone = c.paceDone && typeof c.paceDone === "object" ? c.paceDone : {};
  for (const [k, v] of Object.entries(rawDone)) {
    if (Array.isArray(v)) paceDone[String(k)] = v.map((id) => String(id));
  }
  return {
    activeStage: active >= 1 ? active : 1,
    stages,
    contentVersion: c.contentVersion || "",
    paceVersion: c.paceVersion || "",
    homeStage: Number(c.homeStage) || 0,
    paceClimbedTo: Number(c.paceClimbedTo) || 0,
    paceStartedOn: c.paceStartedOn || "",
    paceDone,
    // Set once the fun-course climb has been put back. Stops every load
    // jumping the open level after a child switches stage on purpose.
    climbRestored: c.climbRestored || "",
  };
}

/** Write stages as s1/s2 so Firebase cannot turn them into an array. */
function serializeCourseEntry(c) {
  const m = migrateCourseEntry(c);
  if (!m) return null;
  const stages = {};
  for (const [k, st] of Object.entries(m.stages || {})) {
    const n = Number(k);
    if (!Number.isFinite(n) || n < 1 || !st) continue;
    stages[stageStorageKey(n)] = normaliseStageRecord(st);
  }
  return {
    activeStage: Number(m.activeStage) || 1,
    stages,
    contentVersion: m.contentVersion || "",
    paceVersion: m.paceVersion || "",
    homeStage: Number(m.homeStage) || 0,
    paceClimbedTo: Number(m.paceClimbedTo) || 0,
    paceStartedOn: m.paceStartedOn || "",
    paceDone: m.paceDone && typeof m.paceDone === "object" ? m.paceDone : {},
    climbRestored: m.climbRestored || "",
  };
}

/** Union two course maps so cloud sync cannot drop completed lessons. */
function mergeCourseEntry(a, b) {
  const A = migrateCourseEntry(a) || { activeStage: 1, stages: {} };
  const B = migrateCourseEntry(b) || { activeStage: 1, stages: {} };
  const stages = {};
  const keys = new Set([
    ...Object.keys(A.stages || {}),
    ...Object.keys(B.stages || {}),
  ]);
  for (const k of keys) {
    const sa = A.stages[k] || { path: [], completed: {}, generatedAt: 0, focusMessage: "" };
    const sb = B.stages[k] || { path: [], completed: {}, generatedAt: 0, focusMessage: "" };
    const completed = { ...(sb.completed || {}) };
    for (const [id, rec] of Object.entries(sa.completed || {})) {
      const prev = completed[id];
      if (!prev || (Number(rec?.score) || 0) >= (Number(prev?.score) || 0)) {
        completed[id] = rec;
      }
    }
    const path = dedupeLessonPath(
      (sa.path || []).length >= (sb.path || []).length ? sa.path || [] : sb.path || []
    );
    stages[k] = {
      path,
      completed,
      generatedAt: Math.max(Number(sa.generatedAt) || 0, Number(sb.generatedAt) || 0),
      focusMessage: sa.focusMessage || sb.focusMessage || "",
    };
  }
  const versions = [A.contentVersion, B.contentVersion].filter(Boolean);
  let contentVersion = A.contentVersion || B.contentVersion || "";
  if (typeof FUN_COURSE_VERSION === "string" && versions.includes(FUN_COURSE_VERSION)) {
    contentVersion = FUN_COURSE_VERSION;
  } else if (versions.includes(FIRST_STEPS_VERSION)) {
    contentVersion = FIRST_STEPS_VERSION;
  }
  const pace = mergePaceFields(A, B);
  return {
    activeStage: pace.activeStage,
    stages,
    contentVersion,
    paceVersion: pace.paceVersion,
    homeStage: pace.homeStage,
    paceClimbedTo: pace.paceClimbedTo,
    paceStartedOn: pace.paceStartedOn,
    paceDone: pace.paceDone,
    climbRestored: (A && A.climbRestored) || (B && B.climbRestored) || "",
  };
}

function mergeHistory(a, b) {
  const out = [];
  const seen = new Set();
  const push = (h) => {
    if (!h || typeof h !== "object") return;
    const key = [h.date || "", h.subject || "", h.skillId || "", h.stage || "", h.score || ""].join("|");
    if (seen.has(key)) return;
    seen.add(key);
    out.push(h);
  };
  (Array.isArray(a) ? a : []).forEach(push);
  (Array.isArray(b) ? b : []).forEach(push);
  return out;
}

/** Keep the best of both profiles. Never replace a working local with a wiped cloud copy. */
function mergeProfiles(localP, remoteP, learnerId) {
  if (!remoteP) return localP;
  if (!localP) return normalizeProfile(learnerId, remoteP);
  const L = normalizeProfile(learnerId, localP);
  const R = normalizeProfile(learnerId, remoteP);
  const out = { ...R, ...L, id: learnerId };
  out.xp = Math.max(Number(L.xp) || 0, Number(R.xp) || 0);
  out.level = Math.max(Number(L.level) || 1, Number(R.level) || 1);
  out.streak = Math.max(Number(L.streak) || 0, Number(R.streak) || 0);
  out.updatedAt = Math.max(Number(L.updatedAt) || 0, Number(R.updatedAt) || 0);
  out.badges = [...new Set([...(L.badges || []), ...(R.badges || [])])];
  out.lessonHistory = mergeHistory(L.lessonHistory, R.lessonHistory);
  out.examHistory = mergeHistory(L.examHistory, R.examHistory);
  out.diagnostics = { ...(R.diagnostics || {}), ...(L.diagnostics || {}) };
  for (const sub of new Set([
    ...Object.keys(R.diagnostics || {}),
    ...Object.keys(L.diagnostics || {}),
  ])) {
    const ld = L.diagnostics?.[sub];
    const rd = R.diagnostics?.[sub];
    if (ld && rd) {
      out.diagnostics[sub] = {
        ...rd,
        ...ld,
        completed: !!(ld.completed || rd.completed),
        score: Math.max(Number(ld.score) || 0, Number(rd.score) || 0),
        skillScores: { ...(rd.skillScores || {}), ...(ld.skillScores || {}) },
      };
    }
  }
  out.courses = {};
  const courseKeys = new Set([
    ...Object.keys(L.courses || {}),
    ...Object.keys(R.courses || {}),
  ]);
  for (const sub of courseKeys) {
    if (L.courses?.[sub] && R.courses?.[sub]) {
      out.courses[sub] = mergeCourseEntry(L.courses[sub], R.courses[sub]);
    } else {
      out.courses[sub] = migrateCourseEntry(L.courses?.[sub] || R.courses?.[sub]);
    }
  }
  if (L.tutorMemory || R.tutorMemory) {
    out.tutorMemory = { ...(R.tutorMemory || {}), ...(L.tutorMemory || {}) };
  }
  out.learningTime = mergeLearningTime(L.learningTime, R.learningTime);
  out.adapt = mergeAdapt(L.adapt, R.adapt);
  out.timeBonus = mergeTimeBonus(L.timeBonus, R.timeBonus);
  out.skippedVideos = { ...(R.skippedVideos || {}), ...(L.skippedVideos || {}) };
  out.recentQuestions = {};
  for (const sub of new Set([
    ...Object.keys(L.recentQuestions || {}),
    ...Object.keys(R.recentQuestions || {}),
  ])) {
    const merged = [
      ...new Set([
        ...((L.recentQuestions && L.recentQuestions[sub]) || []),
        ...((R.recentQuestions && R.recentQuestions[sub]) || []),
      ]),
    ];
    out.recentQuestions[sub] = merged.slice(-120);
  }
  out.masteredQs = {};
  for (const sub of new Set([
    ...Object.keys(L.masteredQs || {}),
    ...Object.keys(R.masteredQs || {}),
  ])) {
    const merged = [
      ...new Set([
        ...((L.masteredQs && L.masteredQs[sub]) || []),
        ...((R.masteredQs && R.masteredQs[sub]) || []),
      ]),
    ];
    out.masteredQs[sub] = merged.filter(Boolean).slice(-400);
  }
  out.progressLog = mergeProgressLog(L.progressLog, R.progressLog);
  if (typeof mergeJourney === "function") {
    out.journey = mergeJourney(L.journey, R.journey);
  } else {
    out.journey = L.journey || R.journey || {};
  }
  const li = L.investMachine;
  const ri = R.investMachine;
  if ((li && typeof li === "object") || (ri && typeof ri === "object")) {
    const lt = Number(li && li.savedAt) || 0;
    const rt = Number(ri && ri.savedAt) || 0;
    out.investMachine = rt > lt ? ri : li || ri;
  }
  return normalizeProfile(learnerId, out);
}

/** Copy a profile for localStorage / Firebase without mutating live state. */
function prepareProfileForCloud(profile, learnerId) {
  if (!profile || typeof profile !== "object") return profile;
  const p = { ...profile, id: learnerId || profile.id };
  const courses = {};
  for (const [sub, c] of Object.entries(p.courses || {})) {
    const ser = serializeCourseEntry(c);
    if (ser) courses[sub] = ser;
  }
  p.courses = courses;
  return p;
}

/**
 * Re-apply completed ticks from lessonHistory.
 * Rebuilds were wiping the path; history still has every lesson the kids finished.
 */
function subjectIsFunCourse(subject) {
  if (typeof isFunSubject === "function") return isFunSubject(subject);
  return !!(typeof SUBJECTS !== "undefined" && SUBJECTS[subject] && SUBJECTS[subject].fun);
}

/** Highest saved score for one lesson sitting, or null if history is silent. */
function bestHistoryScore(hist, subject, stage, skillId) {
  let best = null;
  const want = String(skillId || "");
  for (const h of hist || []) {
    if (!h || h.subject !== subject || String(h.skillId || "") !== want) continue;
    const st = h.stage == null || h.stage === "" ? 1 : Number(h.stage);
    if (st !== stage) continue;
    const score = Number(h.score);
    if (!Number.isFinite(score)) continue;
    if (best == null || score > best) best = score;
  }
  return best;
}

/**
 * Fun courses (karting, horses, money, Formula 1) keep every level the child
 * actually passed. The Nov 2026 pace reset parked everyone on First steps and
 * cleared later ticks; lesson history and paceDone still have them.
 * Core maths, English and science stay on the year-group home level.
 */
function restoreFunClimb(profile, subject, course, hist) {
  if (!course || !subjectIsFunCourse(subject)) return;
  const snap = course.paceDone && typeof course.paceDone === "object" ? course.paceDone : {};
  for (const [key, ids] of Object.entries(snap)) {
    const stage = parseStageStorageKey(key);
    if (!Number.isFinite(stage) || stage < 1 || !Array.isArray(ids)) continue;
    if (!course.stages[stage]) course.stages[stage] = normaliseStageRecord(null);
    const done = course.stages[stage].completed;
    for (const skillId of ids) {
      const id = String(skillId || "");
      if (!id || done[id]) continue;
      const best = bestHistoryScore(hist, subject, stage, id);
      if (best != null && best < 50) continue;
      done[id] = {
        score: best != null ? best : 70,
        date: course.paceStartedOn || (typeof todayKey === "function" ? todayKey() : ""),
        stage,
      };
    }
  }
  let frontier = 0;
  for (const [k, st] of Object.entries(course.stages || {})) {
    const n = parseStageStorageKey(k);
    if (!Number.isFinite(n) || n < 1 || !st || !st.completed) continue;
    const any = Object.keys(st.completed).some((id) => st.completed[id]);
    if (any) frontier = Math.max(frontier, n);
  }
  if (frontier < 1) return;
  course.paceClimbedTo = Math.max(Number(course.paceClimbedTo) || 1, frontier);
  // One-time: open the level they had reached. After that, stage chips stick.
  if (course.climbRestored !== "fun-climb-v1") {
    if ((Number(course.activeStage) || 1) < frontier) course.activeStage = frontier;
    course.climbRestored = "fun-climb-v1";
  }
}

function recoverCompletionsFromHistory(profile, subject) {
  if (!profile || !subject) return null;
  if (!profile.courses || typeof profile.courses !== "object") profile.courses = {};
  if (!profile.courses[subject]) {
    profile.courses[subject] = { activeStage: 1, stages: {} };
  } else {
    profile.courses[subject] = migrateCourseEntry(profile.courses[subject]);
  }
  const c = profile.courses[subject];
  applyPacePlacement(profile, subject);
  const climbed = paceClimbLimit(c);
  const fun = subjectIsFunCourse(subject);
  const hist = Array.isArray(profile.lessonHistory) ? profile.lessonHistory : [];
  for (const h of hist) {
    if (!h || h.subject !== subject || !h.skillId) continue;
    // Missing stage = old First steps work. Never stamp those ticks onto stage 2+.
    const stage = h.stage == null || h.stage === "" ? 1 : Number(h.stage);
    if (!Number.isFinite(stage) || stage < 1) continue;
    // Old GCSE sittings must not climb back over the pace reset,
    // even years later when a higher level is finally unlocked.
    // Fun courses are not that reset — a finished karting season stays finished.
    if (!fun && c.paceVersion === PACE_VERSION) {
      const home = Number(c.homeStage) || 1;
      const started = c.paceStartedOn ? String(c.paceStartedOn) : "";
      const when = h.date ? String(h.date) : "";
      if (stage > home && (!when || !started || when < started)) continue;
    }
    if (!fun && climbed && stage > climbed) continue;
    if (!c.stages[stage]) {
      c.stages[stage] = normaliseStageRecord(null);
    }
    const done = c.stages[stage].completed;
    const prev = done[h.skillId];
    const score = Number(h.score);
    // A failed sitting must not come back as a finished lesson.
    if (Number.isFinite(score) && score < 50) continue;
    const better =
      !prev || (Number.isFinite(score) && score > (Number(prev.score) || 0));
    if (better) {
      done[h.skillId] = {
        score: Number.isFinite(score) ? score : Number(prev && prev.score) || 0,
        date: h.date || (prev && prev.date) || todayKey(),
        stage,
      };
    }
  }
  if (fun) restoreFunClimb(profile, subject, c, hist);
  return c;
}

function ensureCourseShape(profile, subject) {
  if (!profile.courses || typeof profile.courses !== "object") profile.courses = {};
  const c = profile.courses[subject];
  if (!c) return null;
  profile.courses[subject] = migrateCourseEntry(c);
  // Normalise string stage keys from Firebase ("1") → number keys
  const stages = profile.courses[subject].stages || {};
  const fixed = {};
  for (const [k, st] of Object.entries(stages)) {
    const n = Number(k);
    if (!Number.isNaN(n) && st) fixed[n] = st;
  }
  profile.courses[subject].stages = fixed;
  return profile.courses[subject];
}

/** Bump this when Stage 1 content is rewritten so kids restart First steps (not skip to hard work). */
const FIRST_STEPS_VERSION = "first-steps-v1";
/** Fun courses: long beginner path. Keep ticks; send them back to stage 1. */
const FUN_COURSE_VERSION = "fun-long-v1";
/**
 * Year-scale pacing. A cloud profile that jumped to GCSE must not Math.max
 * itself back up. Stars, XP and badges are not stored on the course.
 */
const PACE_VERSION = "pace-years-v1";
/** A lesson counts when about 7 in every 10 answers are right (3 of 4). */
const LESSON_PASS_PCT = 70;

function lessonCountsAsDone(scorePct) {
  return (Number(scorePct) || 0) >= LESSON_PASS_PCT;
}

function homeStageForLearner(learnerId, subject) {
  const fun =
    typeof isFunSubject === "function"
      ? isFunSubject(subject)
      : !!(typeof SUBJECTS !== "undefined" && SUBJECTS[subject] && SUBJECTS[subject].fun);
  if (learnerId === "bella" && !fun) return 3;
  return 1;
}

function paceClimbLimit(course) {
  if (!course || course.paceVersion !== PACE_VERSION) return 0;
  const home = Number(course.homeStage) || 1;
  return Math.max(home, Number(course.paceClimbedTo) || home);
}

function mergePaceFields(A, B) {
  const aOk = A && A.paceVersion === PACE_VERSION;
  const bOk = B && B.paceVersion === PACE_VERSION;
  if (!aOk && !bOk) {
    return {
      paceVersion: (A && A.paceVersion) || (B && B.paceVersion) || "",
      homeStage: 0,
      paceClimbedTo: 0,
      paceStartedOn: "",
      paceDone: {},
      activeStage: Math.max(Number(A && A.activeStage) || 1, Number(B && B.activeStage) || 1),
    };
  }
  const paced = [aOk ? A : null, bOk ? B : null].filter(Boolean);
  const home = Math.min(...paced.map((p) => Number(p.homeStage) || 1));
  const climbed = Math.max(
    ...paced.map((p) => Math.max(Number(p.homeStage) || 1, Number(p.paceClimbedTo) || 1))
  );
  const active = Math.min(
    climbed,
    Math.max(...paced.map((p) => Number(p.activeStage) || 1))
  );
  const keys = new Set();
  paced.forEach((p) => Object.keys(p.paceDone || {}).forEach((k) => keys.add(k)));
  const paceDone = {};
  for (const k of keys) {
    const lists = paced.map((p) => (p.paceDone && p.paceDone[k]) || null).filter(Boolean);
    if (!lists.length) continue;
    if (lists.length === 1) paceDone[k] = lists[0].slice();
    else {
      const other = new Set(lists[1]);
      paceDone[k] = lists[0].filter((id) => other.has(id));
    }
  }
  const starts = paced.map((p) => p.paceStartedOn).filter(Boolean).sort();
  return {
    paceVersion: PACE_VERSION,
    homeStage: home,
    paceClimbedTo: climbed,
    paceStartedOn: starts[0] || "",
    paceDone,
    activeStage: active,
  };
}

/** Place George on First steps and Bella-Rose on Secure. Keep badges elsewhere. */
function applyPacePlacement(profile, subject) {
  if (!profile || !subject || !profile.courses || !profile.courses[subject]) return;
  const course = profile.courses[subject];
  const home = homeStageForLearner(profile.id, subject);
  if (course.paceVersion !== PACE_VERSION) {
    const done = {};
    for (const [k, st] of Object.entries(course.stages || {})) {
      const n = parseStageStorageKey(k);
      if (!Number.isFinite(n) || !st || !st.completed || typeof st.completed !== "object") continue;
      done[stageStorageKey(n)] = Object.keys(st.completed);
    }
    course.paceDone = done;
    course.paceVersion = PACE_VERSION;
    course.homeStage = home;
    course.paceClimbedTo = home;
    course.paceStartedOn = typeof todayKey === "function" ? todayKey() : "";
    course.activeStage = home;
  } else {
    if (!course.homeStage) course.homeStage = home;
    if (!course.paceStartedOn && typeof todayKey === "function") course.paceStartedOn = todayKey();
    const climbed = Math.max(Number(course.homeStage) || home, Number(course.paceClimbedTo) || home);
    course.paceClimbedTo = climbed;
    if ((Number(course.activeStage) || 1) > climbed) course.activeStage = climbed;
    if (
      (Number(course.paceClimbedTo) || 0) === (Number(course.homeStage) || 0) &&
      Number(course.homeStage) !== home
    ) {
      course.homeStage = home;
      course.paceClimbedTo = home;
      course.activeStage = home;
    }
  }
  clearCompletionsPastActiveStage(course);
}

function isPrePaceLesson(course, stageNum, skillId, rec) {
  if (!course) return false;
  const snap = course.paceDone && course.paceDone[stageStorageKey(stageNum)];
  if (Array.isArray(snap) && snap.indexOf(String(skillId)) !== -1) return true;
  if (
    rec &&
    course.paceStartedOn &&
    rec.date &&
    String(rec.date) < String(course.paceStartedOn)
  ) {
    return true;
  }
  return false;
}

function daysNeededToUnlock(subject, freshCount) {
  const n = Number(freshCount) || 0;
  if (n <= 0) return 0;
  const fun =
    typeof isFunSubject === "function"
      ? isFunSubject(subject)
      : !!(typeof SUBJECTS !== "undefined" && SUBJECTS[subject] && SUBJECTS[subject].fun);
  const cap = fun ? 2 : 4;
  if (n < cap) return n >= 2 ? 2 : 1;
  return cap;
}

/** Empty string when the next level may open. */
function stageUnlockBlock(profile, subject, stageNum) {
  const stage = Number(stageNum) || 1;
  const meta =
    typeof courseStageMeta === "function"
      ? courseStageMeta(subject, stage)
      : COURSE_STAGES[stage] || COURSE_STAGES[1];
  const name = (meta && meta.name) || "this level";
  const st = getCourseStageData(profile, subject, stage);
  const path = (st && Array.isArray(st.path) && st.path) || [];
  const done = path.filter((id) => st && st.completed && st.completed[id]).length;
  if (!path.length) return `Finish every ${name} lesson first`;
  if (done < path.length) {
    return `Finish the ${path.length} ${name} lessons first (${done}/${path.length} done)`;
  }
  const course = profile && profile.courses && profile.courses[subject];
  const fresh = path.filter((id) => !isPrePaceLesson(course, stage, id, st.completed[id]));
  const need = daysNeededToUnlock(subject, fresh.length);
  if (!need) return "";
  const dates = new Set();
  fresh.forEach((id) => {
    const rec = st.completed[id];
    if (rec && rec.date) dates.add(String(rec.date));
  });
  if (dates.size >= need) return "";
  return `${name} lessons are finished. This level is meant to last, so spread the new lessons over ${need} different days first (${dates.size}/${need} days so far)`;
}

function syncStageLessonPath(profile, subject, stageNum) {
  const course = profile && profile.courses && profile.courses[subject];
  if (!course || !course.stages) return;
  const stage = Number(stageNum) || 1;
  const st = course.stages[stage];
  if (!st) return;
  const want = Object.keys((typeof SKILLS !== "undefined" && SKILLS[subject]) || {}).filter((id) =>
    lessonExistsForStage(subject, id, stage)
  );
  const path = Array.isArray(st.path) ? st.path.slice() : [];
  const have = new Set(path);
  want.forEach((id) => {
    if (!have.has(id)) path.push(id);
  });
  st.path = dedupeLessonPath(path);
}

/**
 * After placement: always ensure a non-empty lesson path for the active stage.
 * Keeps any completed lesson scores already saved.
 */
function ensureCourseReady(profile, subject) {
  if (!profile?.diagnostics?.[subject]?.completed) return null;
  if (!profile.courses) profile.courses = {};
  recoverCompletionsFromHistory(profile, subject);
  if (!profile.courses[subject]) {
    buildCourse(profile, subject, 1);
  } else {
    ensureCourseShape(profile, subject);
  }
  let course = profile.courses[subject];
  const funSubject =
    typeof isFunSubject === "function" ? isFunSubject(subject) : !!(SUBJECTS[subject] && SUBJECTS[subject].fun);
  if (funSubject && course && course.contentVersion !== FUN_COURSE_VERSION) {
    const keep = (course.stages && course.stages[1] && course.stages[1].completed) || {};
    buildCourse(profile, subject, 1);
    course = profile.courses[subject];
    if (course.stages && course.stages[1]) {
      course.stages[1].completed = { ...keep, ...(course.stages[1].completed || {}) };
    }
    course.contentVersion = FUN_COURSE_VERSION;
  } else if (!funSubject && course && course.contentVersion !== FIRST_STEPS_VERSION) {
    buildCourse(profile, subject, 1);
    course = profile.courses[subject];
    if (course.stages && course.stages[1]) course.stages[1].completed = {};
    course.contentVersion = FIRST_STEPS_VERSION;
  }
  if (course) {
    applyPacePlacement(profile, subject);
    clearCompletionsPastActiveStage(course);
  }
  const c = profile.courses[subject];
  if (!c) return null;
  const stage = Number(c.activeStage) || 1;
  c.activeStage = stage;
  let st = c.stages[stage];
  const keptCompleted = filterCompletionsForStage((st && st.completed) || {}, stage);
  if (!st || !Array.isArray(st.path) || st.path.length === 0) {
    buildCourse(profile, subject, stage);
    st = c.stages[stage];
    if (st) {
      st.completed = filterCompletionsForStage(
        { ...keptCompleted, ...(st.completed || {}) },
        stage
      );
    }
  }
  // Still empty? only skills that actually have this stage (never recycle First steps)
  if (!st || !st.path || !st.path.length) {
    const skillIds = dedupeLessonPath(
      Object.keys(SKILLS[subject] || {}).filter((id) => lessonExistsForStage(subject, id, stage))
    );
    c.stages[stage] = {
      path: skillIds,
      completed: filterCompletionsForStage(
        { ...keptCompleted, ...((st && st.completed) || {}) },
        stage
      ),
      generatedAt: Date.now(),
      focusMessage:
        (st && st.focusMessage) ||
        `Your ${SUBJECTS[subject].name} lessons are ready — start at the top!`,
    };
  }
  Object.keys(c.stages || {}).forEach((k) => {
    const stg = c.stages[k];
    if (!stg || !Array.isArray(stg.path)) return;
    const nextPath = dedupeLessonPath(stg.path);
    if (nextPath.length !== stg.path.length) stg.path = nextPath;
  });
  const climbedNow = paceClimbLimit(c) || Number(c.activeStage) || 1;
  const activeNow = Number(c.activeStage) || 1;
  for (let s = 1; s <= Math.max(climbedNow, activeNow); s++) {
    if (!c.stages[s] || !Array.isArray(c.stages[s].path) || !c.stages[s].path.length) {
      if (s === activeNow || s === climbedNow) buildCourse(profile, subject, s);
    }
    syncStageLessonPath(profile, subject, s);
  }
  // Do NOT auto-skip to the next stage here — kids need a clear "Level complete!" moment.
  // Unlock happens from the Level Complete screen / subject unlock button.
  return c.stages[c.activeStage] || c.stages[stage];
}

/** Same lesson must not appear twice in one level. Ticks on that lesson stay. */
function dedupeLessonPath(path) {
  const seen = new Set();
  return (Array.isArray(path) ? path : []).filter((id) => {
    const key = String(id || "");
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** If Foundation (or any stage) is finished, move them on. Don't send them back to Q1. */
function autoProgressStages(profile, subject) {
  if (!profile?.diagnostics?.[subject]?.completed) return;
  recoverCompletionsFromHistory(profile, subject);
  let guard = 0;
  while (guard++ < MAX_COURSE_STAGE) {
    const stage = Number(profile.courses?.[subject]?.activeStage) || 1;
    if (!isStageComplete(profile, subject, stage)) break;
    if (stage >= MAX_COURSE_STAGE) break;
    const next = stage + 1;
    if (!canAccessStage(profile, subject, next)) break;
    startCourseStage(profile, subject, next);
    if (!profile.courses[subject].stages[next]?.path?.length) {
      buildCourse(profile, subject, next);
    }
  }
}

function getCourseStageData(profile, subject, stageNum) {
  const c = ensureCourseShape(profile, subject);
  if (!c) return null;
  const stage = Number(stageNum) || Number(c.activeStage) || 1;
  const st = c.stages[stage] || c.stages[String(stage)] || null;
  if (st) sanitiseStageCompletions(st, stage);
  return st;
}

function getActiveStage(profile, subject) {
  const c = ensureCourseShape(profile, subject);
  return c?.activeStage || 1;
}

/** True if every lesson on this stage path is completed */
function isStageComplete(profile, subject, stageNum) {
  const st = getCourseStageData(profile, subject, stageNum);
  if (!st || !Array.isArray(st.path) || !st.path.length) return false;
  if (!st.completed || typeof st.completed !== "object") return false;
  return st.path.every((id) => !!st.completed[id]);
}

/** True if this subject has at least one lesson at that stage. */
function subjectHasStageContent(subject, stageNum) {
  const stage = Number(stageNum) || 1;
  const ids = Object.keys((typeof SKILLS !== "undefined" && SKILLS[subject]) || {});
  if (!ids.length) return false;
  return ids.some((id) => lessonExistsForStage(subject, id, stage));
}

/** Highest stage that actually has lessons (karting, horses and money climb to 6). */
function maxStageWithContent(subject) {
  let max = 1;
  for (let s = 1; s <= MAX_COURSE_STAGE; s++) {
    if (subjectHasStageContent(subject, s)) max = s;
  }
  return max;
}

/** Stage N unlocks when N-1 is mastered (stage 1 needs the placement test). */
function canAccessStage(profile, subject, stageNum) {
  const stage = Number(stageNum) || 1;
  if (stage < 1 || stage > MAX_COURSE_STAGE) return false;
  if (!subjectHasStageContent(subject, stage)) return false;
  if (!profile?.diagnostics?.[subject]?.completed) return false;
  if (stage === 1) return true;
  const course = profile.courses && profile.courses[subject];
  const climbed = paceClimbLimit(course);
  if (climbed && stage <= climbed) return true;
  return stageUnlockBlock(profile, subject, stage - 1) === "";
}

function funStageBank(subject) {
  if (subject === "karting" && typeof FUN_KARTING_STAGES !== "undefined") return FUN_KARTING_STAGES;
  if (subject === "horses" && typeof FUN_HORSES_STAGES !== "undefined") return FUN_HORSES_STAGES;
  if (subject === "investing" && typeof FUN_INVESTING_STAGES !== "undefined") return FUN_INVESTING_STAGES;
  if (subject === "f1" && typeof FUN_F1_STAGES !== "undefined") return FUN_F1_STAGES;
  if (subject === "horseworld" && typeof FUN_HORSEWORLD_STAGES !== "undefined") return FUN_HORSEWORLD_STAGES;
  return null;
}

function lessonExistsForStage(subject, skillId, stageNum) {
  const stage = Number(stageNum) || 1;
  const bank = getStageTeachBank(stage);
  if (bank && bank[subject] && bank[subject][skillId]) return true;
  const funBank = funStageBank(subject);
  if (funBank && funBank[stage] && funBank[stage][skillId]) return true;
  if (stage <= 1) {
    if (typeof TEACH_MODULES !== "undefined" && TEACH_MODULES[subject]?.[skillId]) return true;
    return !!(LESSONS[subject] && LESSONS[subject][skillId]);
  }
  return false;
}

function getLessonMeta(subject, skillId, stageNum) {
  const stage = Number(stageNum) || 1;
  if (typeof getTeachModule === "function") {
    const mod = getTeachModule(subject, skillId, stage);
    if (mod) return { title: mod.title, blurb: mod.blurb || "" };
  }
  const L = LESSONS[subject]?.[skillId];
  if (L) return { title: L.title, blurb: L.blurb || "" };
  return { title: skillId, blurb: "" };
}

/**
 * Adaptive course builder for a stage:
 * ranks skills by diagnostic score (weak first), builds ordered lesson path
 */
function buildCourse(profile, subject, stageNum) {
  if (!profile.courses) profile.courses = {};
  recoverCompletionsFromHistory(profile, subject);
  const home =
    typeof homeStageForLearner === "function" ? homeStageForLearner(profile.id, subject) : 1;
  const existing = profile.courses[subject]
    ? migrateCourseEntry(profile.courses[subject])
    : { activeStage: home, stages: {} };
  profile.courses[subject] = existing;

  const stage = Number(stageNum) || existing.activeStage || home;
  const diag = profile.diagnostics[subject];
  const skillDefs = SKILLS[subject];
  const skillIds = Object.keys(skillDefs);

  // Weakest first using live scores + struggle log (AI tailoring)
  let ranked = rankedSkillsByWeakness(profile, subject);
  if (!ranked.length) {
    ranked = skillIds.map((id, i) => ({ id, score: 50 - i }));
  }

  const path = ranked.map((s) => s.id);
  const filtered = dedupeLessonPath(path.filter((id) => lessonExistsForStage(subject, id, stage)));
  const prevCompleted = filterCompletionsForStage(
    existing.stages[stage]?.completed || {},
    stage
  );

  const focus =
    stage <= 1
      ? makeFocusMessage(subject, ranked, diag)
      : makeStageFocusMessage(subject, ranked, diag, stage);

  existing.stages[stage] = {
    path: filtered,
    completed: prevCompleted,
    generatedAt: Date.now(),
    focusMessage: focus,
  };
  if (!existing.activeStage) existing.activeStage = stage;
  return existing.stages[stage];
}

function makeStageFocusMessage(subject, ranked, diag, stageNum) {
  const subName = SUBJECTS[subject].name;
  const stageMeta =
    typeof courseStageMeta === "function"
      ? courseStageMeta(subject, stageNum)
      : COURSE_STAGES[stageNum] || COURSE_STAGES[2];
  if (!diag) {
    return `${stageMeta.emoji} ${stageMeta.name} ${subName}: take the placement test first.`;
  }
  const weak = ranked.slice(0, 2).map((s) => SKILLS[subject][s.id].name);
  const fun =
    typeof isFunSubject === "function" ? isFunSubject(subject) : !!(SUBJECTS[subject] && SUBJECTS[subject].fun);
  if (fun) {
    return `${stageMeta.emoji} ${stageMeta.name} ${subName}: next up ${weak.join(
      " and "
    )}. Finish this level to keep getting better.`;
  }
  if (Number(stageNum) <= 3) {
    return `${stageMeta.emoji} ${stageMeta.name} ${subName} (${stageMeta.gradeBand}): practising ${weak.join(
      " and "
    )}. Finish every lesson in this level before the next one opens.`;
  }
  return `${stageMeta.emoji} ${stageMeta.name} ${subName} (${stageMeta.gradeBand}): prioritising ${weak.join(
    " and "
  )}. Finish this stage to unlock the next step, working towards grades 8–9.`;
}

/** Start a later level. Never silently no-op on the Unlock button. */
function startCourseStage(profile, subject, stageNum) {
  const stage = Number(stageNum) || 2;
  if (!profile || !subject) return null;
  if (stage < 1 || stage > MAX_COURSE_STAGE) return null;
  if (!profile.diagnostics?.[subject]?.completed) return null;
  if (stage > 1 && !subjectHasStageContent(subject, stage)) return null;

  if (!profile.courses) profile.courses = {};
  if (!profile.courses[subject]) {
    profile.courses[subject] = { activeStage: 1, stages: {} };
  } else {
    profile.courses[subject] = migrateCourseEntry(profile.courses[subject]);
  }
  profile.courses[subject].activeStage = stage;
  // Only ticks recorded on THIS stage. First steps completions must not fill stage 2.
  const kept = filterCompletionsForStage(
    profile.courses[subject].stages[stage]?.completed || {},
    stage
  );
  buildCourse(profile, subject, stage);
  const live = profile.courses[subject];
  live.activeStage = stage;
  if (live.stages[stage]) {
    live.stages[stage].completed = filterCompletionsForStage(
      { ...kept, ...(live.stages[stage].completed || {}) },
      stage
    );
  }
  if (live.paceVersion === PACE_VERSION) {
    live.paceClimbedTo = Math.max(Number(live.paceClimbedTo) || 0, stage);
  }
  profile.courses[subject] = live;
  profile.updatedAt = Date.now();
  unlockBadge(profile, "pathway_climber");
  unlockBadge(profile, `stage_${stage}_start`);
  if (stage === 2) unlockBadge(profile, `intermediate_${subject}`);
  if (stage === 4) unlockBadge(profile, `gcse_core_${subject}`);
  if (stage === 5) unlockBadge(profile, `gcse_higher_${subject}`);
  if (stage === 6) unlockBadge(profile, `astar_${subject}`);
  return profile.courses[subject].stages[stage];
}

/** Count completed stages across subjects (for parent / hub) */
function countCompletedStages(profile, subject) {
  let n = 0;
  for (let s = 1; s <= MAX_COURSE_STAGE; s++) {
    if (isStageComplete(profile, subject, s)) n++;
  }
  return n;
}

/**
 * Share of the full climb each level is worth.
 * First steps is a tiny rung — most of the journey is GCSE Core, Higher and the grades 8–9 stretch.
 */
const STAGE_A_STAR_WEIGHTS = {
  1: 5,
  2: 8,
  3: 12,
  4: 20,
  5: 25,
  6: 30,
};

function stageAStarWeight(subject, stageNum) {
  const maxS =
    typeof maxStageWithContent === "function"
      ? maxStageWithContent(subject)
      : MAX_COURSE_STAGE;
  if (maxS <= 1) return 100;
  return STAGE_A_STAR_WEIGHTS[stageNum] || 0;
}

/** Drop ticks on levels above the placed/unlocked level (not merely the one on screen). */
function clearCompletionsPastActiveStage(course) {
  if (!course || !course.stages || typeof course.stages !== "object") return;
  const climbed = paceClimbLimit(course);
  const active = climbed || Number(course.activeStage) || 1;
  const stages = course.stages;
  const keys = Array.isArray(stages) ? stages.map((_, i) => i) : Object.keys(stages);
  for (const k of keys) {
    const n = parseStageStorageKey(k);
    if (!Number.isFinite(n) || n <= active) continue;
    const st = stages[k];
    if (st && typeof st === "object") st.completed = {};
  }
}

function pathwayProgressPct(profile, subject) {
  const maxS =
    typeof maxStageWithContent === "function"
      ? maxStageWithContent(subject)
      : MAX_COURSE_STAGE;
  const active = Math.max(1, Number(getActiveStage(profile, subject)) || 1);
  // Credit every level they have unlocked, including ones above the level
  // currently open. New lessons added to an earlier level must not hide a
  // later level that is already finished.
  let climbed = 0;
  try {
    climbed = paceClimbLimit(profile.courses && profile.courses[subject]);
  } catch (_) {
    climbed = 0;
  }
  const upTo = Math.min(maxS, Math.max(active, climbed || 0));

  let totalW = 0;
  for (let s = 1; s <= maxS; s++) totalW += stageAStarWeight(subject, s);
  if (totalW <= 0) totalW = 100;

  let score = 0;
  for (let s = 1; s <= upTo; s++) {
    const w = (stageAStarWeight(subject, s) / totalW) * 100;
    if (isStageComplete(profile, subject, s)) {
      score += w;
    } else {
      const st = getCourseStageData(profile, subject, s);
      if (st && st.path && st.path.length) {
        const done = st.path.filter((id) => st.completed && st.completed[id]).length;
        score += w * (done / st.path.length);
      }
    }
  }
  return Math.min(100, Math.round(score));
}

function makeFocusMessage(subject, ranked, diag) {
  const subName = SUBJECTS[subject].name;
  if (!diag) {
    return `Take the ${subName} placement test first so we can personalise your course.`;
  }
  const weak = ranked.slice(0, 2).map((s) => SKILLS[subject][s.id].name);
  const strong = ranked
    .slice(-1)
    .map((s) => SKILLS[subject][s.id].name);
  const fun =
    typeof isFunSubject === "function" ? isFunSubject(subject) : !!(SUBJECTS[subject] && SUBJECTS[subject].fun);
  if (fun) {
    return `We'll start with ${weak.join(" and ")}. This is a whole beginner course — not a handful of questions.`;
  }
  return `Based on your test, we'll practise ${weak.join(
    " and "
  )} first. First steps is a long level, about two school years of work.`;
}

function scoreDiagnostic(subject, learnerId, answers) {
  // answers: { questionId: userAnswer }
  const qs = questionsForLearner(subject, learnerId);
  const skillTotals = {};
  const skillCorrect = {};
  let correct = 0;

  for (const q of qs) {
    if (answers && answers[q.id] === "__skip__") continue;
    skillTotals[q.skill] = (skillTotals[q.skill] || 0) + 1;
    skillCorrect[q.skill] = skillCorrect[q.skill] || 0;
    const ok = checkAnswer(q, answers[q.id]);
    if (ok) {
      correct++;
      skillCorrect[q.skill]++;
    }
  }

  const skillScores = {};
  for (const skill of Object.keys(skillTotals)) {
    skillScores[skill] = Math.round(
      (skillCorrect[skill] / skillTotals[skill]) * 100
    );
  }

  const answered = qs.filter((q) => !answers || answers[q.id] !== "__skip__").length;
  const score = answered ? Math.round((correct / answered) * 100) : 0;
  return { score, skillScores, correct, total: answered };
}

function recordDiagnostic(profile, subject, answers, result) {
  profile.diagnostics[subject] = {
    completed: true,
    score: result.score,
    skillScores: result.skillScores,
    correct: result.correct,
    total: result.total,
    date: todayKey(),
    answers,
  };
  updateStreak(profile);
  awardXp(profile, 40 + Math.round(result.score / 5), {
    subject,
    perfect: result.score >= 100,
  });
  unlockBadge(profile, "first_steps");
  if (result.score >= 70) {
    if (subject === "maths") unlockBadge(profile, "maths_star");
    if (subject === "english") unlockBadge(profile, "english_star");
    if (subject === "science") unlockBadge(profile, "science_star");
  }
  const doneCount = Object.values(profile.diagnostics).filter(
    (d) => d && d.completed
  ).length;
  if (doneCount >= 3) unlockBadge(profile, "triple_test");

  // Placement tests count toward daily / weekly / monthly goals
  recordDailyActivity(profile, "exam");
  if (typeof bumpWeekMonth === "function") bumpWeekMonth(profile);

  buildCourse(profile, subject);

  try {
    logProgress(profile, {
      subject,
      kind: "diagnostic",
      score: result.score,
    });
    for (const [skillId, sc] of Object.entries(result.skillScores || {})) {
      logProgress(profile, {
        subject,
        skillId,
        kind: "diagnostic",
        score: sc,
      });
    }
  } catch (_) {
    /* ignore */
  }

  // GCSE pathway badge
  const avg =
    Object.values(result.skillScores).reduce((a, b) => a + b, 0) /
    Math.max(1, Object.keys(result.skillScores).length);
  if (avg >= 80) unlockBadge(profile, "gcse_ready");
}

function recordLesson(profile, subject, skillId, scorePct, stageNum) {
  if (!profile.courses[subject]) buildCourse(profile, subject, 1);
  let course = migrateCourseEntry(profile.courses[subject]);
  profile.courses[subject] = course;
  const stage = Number(stageNum) || course.activeStage || 1;
  if (!course.stages[stage]) {
    buildCourse(profile, subject, stage);
    course = profile.courses[subject];
  }
  const st = course.stages[stage];
  if (!st.completed || typeof st.completed !== "object" || Array.isArray(st.completed)) {
    st.completed = {};
  }
  st.completed[skillId] = {
    score: scorePct,
    date: todayKey(),
    stage,
  };
  // Update skill estimate so bars move after each lesson
  if (!profile.diagnostics) profile.diagnostics = {};
  if (!profile.diagnostics[subject]) {
    profile.diagnostics[subject] = {
      completed: true,
      score: scorePct,
      skillScores: {},
      date: todayKey(),
    };
  }
  if (
    !profile.diagnostics[subject].skillScores ||
    typeof profile.diagnostics[subject].skillScores !== "object" ||
    Array.isArray(profile.diagnostics[subject].skillScores)
  ) {
    profile.diagnostics[subject].skillScores = {};
  }
  const prevSkill = profile.diagnostics[subject].skillScores[skillId];
  if (typeof prevSkill === "number") {
    profile.diagnostics[subject].skillScores[skillId] = Math.round(
      prevSkill * 0.35 + scorePct * 0.65
    );
  } else {
    profile.diagnostics[subject].skillScores[skillId] = scorePct;
  }
  const skillVals = Object.values(profile.diagnostics[subject].skillScores).filter(
    (v) => typeof v === "number"
  );
  if (skillVals.length) {
    profile.diagnostics[subject].score = Math.round(
      skillVals.reduce((a, b) => a + b, 0) / skillVals.length
    );
  }
  profile.lessonHistory.push({
    subject,
    skillId,
    score: scorePct,
    date: todayKey(),
    stage,
  });
  try {
    logProgress(profile, {
      subject,
      skillId,
      kind: "lesson",
      score: scorePct,
    });
  } catch (_) {
    /* ignore */
  }
  updateStreak(profile);
  awardXp(profile, stageXpBase(stage) + Math.round(scorePct / 10), {
    subject,
    perfect: scorePct >= 100,
  });
  unlockBadge(profile, "lesson_1");
  const lessonCount = profile.lessonHistory.length;
  if (lessonCount >= 5) unlockBadge(profile, "lesson_5");
  if (lessonCount >= 25) unlockBadge(profile, "lesson_25");
  if (lessonCount >= 50) unlockBadge(profile, "lesson_50");

  const ranked = rankedSkillsByWeakness(profile, subject);
  st.focusMessage =
    stage <= 1
      ? makeFocusMessage(subject, ranked, profile.diagnostics[subject])
      : makeStageFocusMessage(subject, ranked, profile.diagnostics[subject], stage);

  // Re-order remaining lessons by weakness log (struggle first, then ease up)
  retailorRemainingPath(profile, subject, stage);

  if (isStageComplete(profile, subject, stage)) {
    unlockBadge(profile, `stage_${stage}_done`);
    if (stage === 1) {
      unlockBadge(profile, "foundation_done");
      unlockBadge(profile, `foundation_${subject}`);
    }
    if (stage === 2) unlockBadge(profile, "intermediate_done");
    if (stage === 4) unlockBadge(profile, "gcse_core_done");
    if (stage === 5) unlockBadge(profile, "gcse_higher_done");
    if (stage === 6) {
      unlockBadge(profile, "astar_done");
      unlockBadge(profile, `astar_complete_${subject}`);
    }
    // All 3 subjects at stage 6
    const allAstar = CORE_SUBJECTS.every((sub) =>
      isStageComplete(profile, sub, 6)
    );
    if (allAstar) unlockBadge(profile, "triple_astar");
  }
  recordDailyActivity(profile, "lesson");
}

/**
 * After each lesson: keep completed skills, re-sort remaining weakest-first
 * using the progress log (struggles / don't-knows pull a topic forward).
 * If a skill scored very low, schedule one remediation revisit later in path.
 */
function retailorRemainingPath(profile, subject, stageNum) {
  try {
    if (!profile.courses?.[subject]) return;
    const course = migrateCourseEntry(profile.courses[subject]);
    profile.courses[subject] = course;
    const stage = Number(stageNum) || course.activeStage || 1;
    const st = course.stages[stage];
    if (!st || !Array.isArray(st.path)) return;
    if (!st.completed || typeof st.completed !== "object" || Array.isArray(st.completed)) {
      st.completed = {};
    }
    const done = [];
    const remaining = [];
    for (const id of st.path) {
      if (st.completed[id]) done.push(id);
      else remaining.push(id);
    }
    remaining.sort(
      (a, b) =>
        skillWeaknessScore(profile, subject, a) -
        skillWeaknessScore(profile, subject, b)
    );

    // Remediation: very weak completed skill → one extra practice slot if not already queued
    const remediate = [];
    for (const id of done) {
      const sc = profile.diagnostics?.[subject]?.skillScores?.[id];
      const last = recentSkillEvents(profile, subject, id, 3);
      const poorLesson = last.some(
        (e) => e.kind === "lesson" && typeof e.score === "number" && e.score < 55
      );
      const manyIdk =
        last.filter((e) => e.kind === "dontKnow").length >= 2;
      if (
        ((typeof sc === "number" && sc < 55) || poorLesson || manyIdk) &&
        !remaining.includes(id) &&
        !(st.remediated && st.remediated[id])
      ) {
        remediate.push(id);
        if (!st.remediated) st.remediated = {};
        st.remediated[id] = true;
        // Keep completed tick so bar doesn't drop; remediation is an extra pass
      }
    }
    // Put one remediation skill near the front of remaining (after the weakest new ones)
    if (remediate.length) {
      remaining.splice(Math.min(1, remaining.length), 0, remediate[0]);
    }

    st.path = [...done, ...remaining];
    const ranked = rankedSkillsByWeakness(profile, subject);
    st.focusMessage =
      stage <= 1
        ? makeFocusMessage(subject, ranked, profile.diagnostics?.[subject])
        : makeStageFocusMessage(
            subject,
            ranked,
            profile.diagnostics?.[subject],
            stage
          );
    if (remaining.length) {
      const weakest = remaining[0];
      const wName = SKILLS[subject]?.[weakest]?.name || weakest;
      const lv =
        typeof getAdaptLevel === "function" ? getAdaptLevel(profile, subject) : 0;
      const lvLabel =
        typeof adaptLevelLabel === "function" ? adaptLevelLabel(lv) : "";
      st.adaptNote = `AI pathway updated: training ${wName} next (${lvLabel}). Gets harder as you improve.`;
    } else {
      st.adaptNote = `Stage complete — every skill practiced.`;
    }
  } catch (e) {
    console.warn("retailorRemainingPath", e);
  }
}

/**
 * Honest subject progress for parents / scoreboards.
 * Never treats a high placement test as “nearly finished the course”.
 * Overall % is the climb from First steps through the six levels, not quiz scores.
 */
function subjectProgressSummary(profile, subject) {
  const empty = {
    started: false,
    placementScore: null,
    stageNum: 0,
    stageName: "Not started",
    stageEmoji: "○",
    stageLessonDone: 0,
    stageLessonTotal: 0,
    stagePct: 0,
    pathwayPct: 0,
    overall: null,
    statusLabel: "Not started",
  };
  if (!profile || !SUBJECTS[subject]) return empty;

  const diag = profile.diagnostics && profile.diagnostics[subject];
  const placementDone = !!(diag && diag.completed);
  let placementScore = null;
  if (placementDone && diag.score != null && !Number.isNaN(Number(diag.score))) {
    placementScore = Math.max(0, Math.min(100, Math.round(Number(diag.score))));
  }

  let stageNum = 0;
  let stageName = "Not started";
  let stageEmoji = "○";
  let stageLessonDone = 0;
  let stageLessonTotal = 0;
  let stagePct = 0;
  let pathwayPct = 0;
  let doneCount = 0;

  if (placementDone) {
    try {
      ensureCourseReady(profile, subject);
    } catch (_) {
      /* ignore */
    }
    const active = getActiveStage(profile, subject) || 1;
    stageNum = active;
    const meta =
      typeof courseStageMeta === "function"
        ? courseStageMeta(subject, active)
        : COURSE_STAGES[active] || COURSE_STAGES[1];
    stageName = meta.name;
    stageEmoji = meta.emoji || "📘";
    const st = getCourseStageData(profile, subject, active);
    const path = (st && Array.isArray(st.path) && st.path) || [];
    const completed =
      st && st.completed && typeof st.completed === "object" && !Array.isArray(st.completed)
        ? st.completed
        : {};
    stageLessonTotal = path.length;
    stageLessonDone = path.filter((id) => !!completed[id]).length;
    stagePct = stageLessonTotal
      ? Math.round((stageLessonDone / stageLessonTotal) * 100)
      : 0;
    pathwayPct = pathwayProgressPct(profile, subject);

    const c = profile.courses && profile.courses[subject];
    if (c) {
      try {
        const migrated = migrateCourseEntry(c);
        for (const stage of Object.values(migrated.stages || {})) {
          if (!stage || !stage.completed || typeof stage.completed !== "object") continue;
          if (Array.isArray(stage.completed)) continue;
          doneCount += Object.keys(stage.completed).filter((k) => stage.completed[k]).length;
        }
      } catch (_) {
        /* ignore */
      }
    }
  }

  let overall = null;
  if (!placementDone && doneCount === 0) {
    overall = null;
  } else if (placementDone && doneCount === 0) {
    overall = Math.min(8, Math.max(2, Math.round((placementScore || 0) / 20)));
  } else {
    overall = pathwayPct;
  }

  const funCourse = subjectIsFunCourse(subject);
  let statusLabel = "Not started";
  if (!placementDone) statusLabel = "Needs placement test";
  else if (
    stagePct >= 100 &&
    stageNum >=
      (typeof maxStageWithContent === "function"
        ? maxStageWithContent(subject)
        : MAX_COURSE_STAGE)
  )
    statusLabel = funCourse ? `${stageName} complete` : "Pathway complete — keep practising";
  else if (stagePct >= 100) {
    const wait =
      typeof stageUnlockBlock === "function" ? stageUnlockBlock(profile, subject, stageNum) : "";
    statusLabel = wait
      ? `${stageName} finished — next level waits a few days`
      : `${stageName} complete — unlock next`;
  }
  else
    statusLabel = funCourse
      ? `${stageEmoji} ${stageName} · ${stageLessonDone}/${stageLessonTotal || "?"} lessons`
      : `${stageEmoji} ${stageName} · ${stageLessonDone}/${
          stageLessonTotal || "?"
        } lessons · ${pathwayPct}% of the pathway`;

  return {
    started: placementDone || doneCount > 0,
    placementScore,
    stageNum,
    stageName,
    stageEmoji,
    stageLessonDone,
    stageLessonTotal,
    stagePct,
    pathwayPct,
    overall,
    statusLabel,
  };
}

function subjectWorkStats(profile, subject) {
  const s = subjectProgressSummary(profile, subject);
  if (!s.started) {
    return { done: 0, total: 0, pct: 0, label: "No lessons yet" };
  }
  return {
    done: s.stageLessonDone,
    total: s.stageLessonTotal,
    pct: s.stagePct,
    label: `${s.stageLessonDone} of ${s.stageLessonTotal || "?"} on ${s.stageName}`,
  };
}

function subjectOverall(profile, subject) {
  const s = subjectProgressSummary(profile, subject);
  return s.overall;
}

/** Lessons already saved on this level. Shown inside a lesson so a new page does not look empty. */
function savedStageProgress(profile, subject, stageNum) {
  const stage = Number(stageNum) || 1;
  const meta =
    typeof courseStageMeta === "function"
      ? courseStageMeta(subject, stage)
      : COURSE_STAGES[stage] || COURSE_STAGES[1];
  let done = 0;
  let total = 0;
  try {
    const st = getCourseStageData(profile, subject, stage);
    const path = (st && Array.isArray(st.path) && st.path) || [];
    total = path.length;
    done = path.filter((id) => st.completed && st.completed[id]).length;
  } catch (_) {
    /* ignore */
  }
  const name = (meta && meta.name) || "";
  return {
    done,
    total,
    name,
    emoji: (meta && meta.emoji) || "",
    label: total ? `${done} of ${total} ${name} lessons done` : "",
  };
}

/** Why a locked stage chip is locked (empty string if it is open). */
function stageLockReason(profile, subject, stageNum) {
  const stage = Number(stageNum) || 1;
  if (!profile?.diagnostics?.[subject]?.completed) return "Take the placement test first";
  if (stage <= 1) return "";
  if (!subjectHasStageContent(subject, stage)) return "This level has no lessons yet";
  if (canAccessStage(profile, subject, stage)) return "";
  const block = stageUnlockBlock(profile, subject, stage - 1);
  if (block) return block;
  const prevMeta =
    typeof courseStageMeta === "function"
      ? courseStageMeta(subject, stage - 1)
      : COURSE_STAGES[stage - 1] || COURSE_STAGES[1];
  const prevName = (prevMeta && prevMeta.name) || "the previous level";
  return `Finish every ${prevName} lesson first`;
}

/** Lesson 1 on this stage’s teach-bank path. Unlock must open this, not the hub. */
function firstLessonOfStage(profile, subject, stageNum) {
  const stage = Number(stageNum) || 1;
  if (!profile || !subject) return null;
  if (!profile.courses || !profile.courses[subject]) {
    buildCourse(profile, subject, stage);
  } else {
    profile.courses[subject] = migrateCourseEntry(profile.courses[subject]);
  }
  const course = profile.courses[subject];
  course.activeStage = stage;
  let st = course.stages[stage];
  if (!st || !Array.isArray(st.path) || !st.path.length) {
    buildCourse(profile, subject, stage);
    st = course.stages[stage];
  }
  if (st) sanitiseStageCompletions(st, stage);
  if (!st || !Array.isArray(st.path) || !st.path.length) return null;
  return st.path[0];
}

/** Next incomplete skill on the active stage (null if stage path finished) */
function nextLesson(profile, subject, stageNum, skipSkillId) {
  recoverCompletionsFromHistory(profile, subject);
  if (!profile.courses || !profile.courses[subject]) {
    buildCourse(profile, subject, 1);
  }
  const course = migrateCourseEntry(profile.courses[subject]);
  profile.courses[subject] = course;
  const stage = Number(stageNum) || course.activeStage || 1;
  let st = course.stages[stage];
  if (!st || !Array.isArray(st.path) || !st.path.length) {
    buildCourse(profile, subject, stage);
    st = course.stages[stage];
  }
  if (!st || !Array.isArray(st.path)) return null;
  sanitiseStageCompletions(st, stage);
  if (!st.completed || typeof st.completed !== "object" || Array.isArray(st.completed)) {
    st.completed = {};
  }
  const skip = skipSkillId || null;
  // Prefer the next item AFTER the one just finished so we never rewind
  const startAt = skip && st.path.includes(skip) ? st.path.indexOf(skip) + 1 : 0;
  for (let i = startAt; i < st.path.length; i++) {
    const skillId = st.path[i];
    if (skillId === skip) continue;
    if (!st.completed[skillId]) return skillId;
  }
  for (let i = 0; i < startAt; i++) {
    const skillId = st.path[i];
    if (skillId === skip) continue;
    if (!st.completed[skillId]) return skillId;
  }
  return null; // this stage complete
}

/** Highest stage the learner can open (1 or 2 for now) */
function maxUnlockedStage(profile, subject) {
  let max = 0;
  for (let s = 1; s <= MAX_COURSE_STAGE; s++) {
    if (canAccessStage(profile, subject, s) || (s === 1 && profile.diagnostics?.[subject]?.completed)) {
      // Stage 1 accessible after diagnostic; stage 2 after foundation complete
      if (s === 1 && profile.diagnostics?.[subject]?.completed) max = 1;
      if (s > 1 && isStageComplete(profile, subject, s - 1)) max = s;
    }
  }
  if (profile.diagnostics?.[subject]?.completed && max < 1) max = 1;
  // If they're mid-stage-2
  const active = getActiveStage(profile, subject);
  if (active > max && canAccessStage(profile, subject, active)) max = active;
  return max || (profile.diagnostics?.[subject]?.completed ? 1 : 0);
}

function randomEncouragement() {
  return ENCOURAGEMENT[Math.floor(Math.random() * ENCOURAGEMENT.length)];
}

/** Daily goal tracker (lessons + exams count toward goal) */
function ensureDaily(profile) {
  const d = todayKey();
  if (!profile.daily || profile.daily.date !== d) {
    profile.daily = {
      date: d,
      lessons: 0,
      exams: 0,
      goal: 2,
    };
  }
  if (typeof profile.daily.goal !== "number" || profile.daily.goal < 1) {
    profile.daily.goal = 2;
  }
  return profile.daily;
}

function dailyProgress(profile) {
  const d = ensureDaily(profile);
  const done = (d.lessons || 0) + (d.exams || 0);
  const goal = d.goal || 2;
  return {
    done,
    goal,
    remaining: Math.max(0, goal - done),
    pct: Math.min(100, Math.round((done / Math.max(1, goal)) * 100)),
    met: done >= goal,
    date: d.date,
  };
}

/**
 * Weekly + monthly activity goals (from coach memory).
 * Week/month counters roll in ensureTutorMemory.
 */
function weekMonthProgress(profile) {
  const m =
    typeof ensureTutorMemory === "function"
      ? ensureTutorMemory(profile)
      : profile.tutorMemory || { weekDone: 0, weeklyGoal: 8, monthDone: 0, monthlyGoal: 30 };
  const weekDone = m.weekDone || 0;
  const weeklyGoal = m.weeklyGoal || 8;
  const monthDone = m.monthDone || 0;
  const monthlyGoal = m.monthlyGoal || 30;
  return {
    weekDone,
    weeklyGoal,
    weekRemaining: Math.max(0, weeklyGoal - weekDone),
    weekPct: Math.min(100, Math.round((weekDone / Math.max(1, weeklyGoal)) * 100)),
    weekMet: weekDone >= weeklyGoal,
    monthDone,
    monthlyGoal,
    monthRemaining: Math.max(0, monthlyGoal - monthDone),
    monthPct: Math.min(100, Math.round((monthDone / Math.max(1, monthlyGoal)) * 100)),
    monthMet: monthDone >= monthlyGoal,
  };
}

/** Snapshot of all three goals for UI */
function allGoalsProgress(profile) {
  const daily = dailyProgress(profile);
  const wm = weekMonthProgress(profile);
  return {
    daily,
    week: {
      done: wm.weekDone,
      goal: wm.weeklyGoal,
      remaining: wm.weekRemaining,
      pct: wm.weekPct,
      met: wm.weekMet,
    },
    month: {
      done: wm.monthDone,
      goal: wm.monthlyGoal,
      remaining: wm.monthRemaining,
      pct: wm.monthPct,
      met: wm.monthMet,
    },
    allMet: daily.met && wm.weekMet && wm.monthMet,
  };
}

/** Prevent double confetti/toast when daily + week award in the same tick */
let _goalCelebrateTimer = null;
let _goalCelebrateQueue = [];

function celebrateGoalHits(newly) {
  if (!newly || !newly.length) return;
  _goalCelebrateQueue.push(...newly);
  clearTimeout(_goalCelebrateTimer);
  _goalCelebrateTimer = setTimeout(() => {
    const hits = [...new Set(_goalCelebrateQueue)];
    _goalCelebrateQueue = [];
    if (!hits.length) return;
    if (typeof fireConfetti === "function") {
      try {
        fireConfetti();
      } catch (_) {
        /* ignore */
      }
    }
    if (typeof showSavedToast === "function") {
      const labels = {
        daily_goal: "☀️ Daily goal hit!",
        weekly_goal: "📅 Weekly goal hit!",
        monthly_goal: "🌙 Monthly goal hit!",
        goal_triple: "🎯 Triple goal — legend!",
      };
      // Prefer the biggest milestone in the toast
      const order = ["goal_triple", "monthly_goal", "weekly_goal", "daily_goal"];
      const best = order.find((id) => hits.includes(id)) || hits[hits.length - 1];
      showSavedToast(labels[best] || "Goal hit! 🏅");
    }
  }, 80);
}

/**
 * Unlock goal badges whenever a goal is newly met.
 * @returns {{ goals: object, newly: string[] }}
 */
function awardGoalBadges(profile) {
  const g = allGoalsProgress(profile);
  const newly = [];
  if (g.daily.met && unlockBadge(profile, "daily_goal")) newly.push("daily_goal");
  if (g.week.met && unlockBadge(profile, "weekly_goal")) newly.push("weekly_goal");
  if (g.month.met && unlockBadge(profile, "monthly_goal")) newly.push("monthly_goal");
  if (g.allMet && unlockBadge(profile, "goal_triple")) newly.push("goal_triple");
  celebrateGoalHits(newly);
  return { goals: g, newly };
}

/**
 * Count an activity toward week + month goals (lessons, exams, Power 5).
 * Call after daily is updated when appropriate.
 */
function bumpWeekMonth(profile) {
  if (typeof ensureTutorMemory !== "function") return;
  const m = ensureTutorMemory(profile);
  m.weekDone = (m.weekDone || 0) + 1;
  m.monthDone = (m.monthDone || 0) + 1;
  awardGoalBadges(profile);
  return m;
}

function recordDailyActivity(profile, kind) {
  const d = ensureDaily(profile);
  if (kind === "lesson") d.lessons = (d.lessons || 0) + 1;
  if (kind === "exam") d.exams = (d.exams || 0) + 1;
  // Exams/Power 5 also feed week+month; lessons get week/month via recordTutorWin
  // but award daily badge immediately either way
  awardGoalBadges(profile);
  return d;
}

/**
 * Best next action for the hub "Continue" button.
 * Order: resume last subject → any open lesson → unlock → missing placement → exams
 * @returns {{ type: string, subject?: string, skillId?: string, stage?: number, label: string } | null}
 */
function findNextAction(profile) {
  if (!profile) return null;
  const subjects =
    typeof subjectsForLearner === "function"
      ? subjectsForLearner(profile.id)
      : CORE_SUBJECTS;
  const mem =
    typeof ensureTutorMemory === "function" ? ensureTutorMemory(profile) : null;

  function tryLesson(sub) {
    const diag = profile.diagnostics?.[sub];
    if (!diag?.completed) return null;
    try {
      ensureCourseReady(profile, sub);
    } catch (_) {
      if (!profile.courses?.[sub]) buildCourse(profile, sub, 1);
    }
    const stage = getActiveStage(profile, sub);
    const next = nextLesson(profile, sub, stage);
    if (next) {
      const meta = getLessonMeta(sub, next, stage);
      const stageMeta =
        typeof courseStageMeta === "function"
          ? courseStageMeta(sub, stage)
          : COURSE_STAGES[stage] || {};
      const stName = stageMeta.name || `Stage ${stage}`;
      return {
        type: "lesson",
        subject: sub,
        skillId: next,
        stage,
        label: `Continue ${SUBJECTS[sub].name}: ${meta.title} (${stName})`,
      };
    }
    const maxS =
      typeof maxStageWithContent === "function"
        ? maxStageWithContent(sub)
        : MAX_COURSE_STAGE;
    if (stage < maxS && isStageComplete(profile, sub, stage)) {
      const ns = stage + 1;
      const nm =
        typeof courseStageMeta === "function"
          ? courseStageMeta(sub, ns)
          : COURSE_STAGES[ns];
      if (typeof canAccessStage === "function" && !canAccessStage(profile, sub, ns)) {
        const why =
          typeof stageUnlockBlock === "function" ? stageUnlockBlock(profile, sub, stage) : "";
        return {
          type: "subject",
          subject: sub,
          label: why || `${SUBJECTS[sub].name}: next level waits`,
        };
      }
      return {
        type: "unlock",
        subject: sub,
        stage: ns,
        label: `Unlock ${nm.emoji} ${nm.name} ${SUBJECTS[sub].name}`,
      };
    }
    return null;
  }

  // 1) Resume where they left off
  if (mem?.lastSubject && SUBJECTS[mem.lastSubject]) {
    const r = tryLesson(mem.lastSubject);
    if (r) return r;
  }

  // 2) Any subject with open work
  for (const sub of subjects) {
    const r = tryLesson(sub);
    if (r) return r;
  }

  // 3) Missing placement (weakest first: none done → start maths)
  for (const sub of subjects) {
    if (!profile.diagnostics?.[sub]?.completed) {
      return {
        type: "diagnostic",
        subject: sub,
        label: `Start ${SUBJECTS[sub].name} placement test`,
      };
    }
  }

  // 4) Exam / power practice
  for (const sub of subjects) {
    const stage = getActiveStage(profile, sub) || 1;
    if (stage >= 4 && typeof EXAM_PACKS !== "undefined" && EXAM_PACKS[sub]) {
      const packStage = stage >= 6 ? 6 : stage >= 5 ? 5 : 4;
      if (EXAM_PACKS[sub][packStage]) {
        return {
          type: "exam",
          subject: sub,
          stage: packStage,
          label: `Exam workout: ${EXAM_PACKS[sub][packStage].title}`,
        };
      }
    }
  }

  return {
    type: "power5",
    subject: mem?.lastSubject || "maths",
    label: "Power 5 — 5 quick questions (keep sharp!)",
  };
}

/**
 * Build an ultra-fast 5-question drill from weak skills / completed content.
 * Always returns up to 5 questions when any curriculum content exists.
 */
function buildPower5Questions(profile, subject) {
  subject = subject || "maths";
  if (
    (subject === "karting" || subject === "investing") &&
    typeof buildJourneyDrill === "function"
  ) {
    return buildJourneyDrill(profile, subject, 5);
  }
  const bank = [];
  const seen = new Set();

  function pushQ(q, skillId, stage) {
    if (!q || !q.q) return;
    const key = String(q.q).slice(0, 80);
    if (seen.has(key)) return;
    seen.add(key);
    bank.push({ ...q, _skillId: skillId || null, _stage: stage || 1 });
  }

  // 1) Prefer diagnostic weak skills (lowest scores first)
  const scores = profile.diagnostics?.[subject]?.skillScores || {};
  const weak = Object.keys(SKILLS[subject] || {}).sort(
    (a, b) => (scores[a] ?? 50) - (scores[b] ?? 50)
  );
  const activeStage =
    typeof getActiveStage === "function" ? getActiveStage(profile, subject) || 1 : 1;
  const adaptLvEarly =
    typeof effectiveAdaptLevel === "function"
      ? effectiveAdaptLevel(profile, subject, activeStage)
      : 0;
  // Stay on stages the child has reached. Do not pull locked GCSE questions into a drill.
  const stagesToTry = [];
  if (adaptLvEarly <= -1) {
    for (let s = 1; s <= activeStage; s++) stagesToTry.push(s);
  } else {
    for (let s = activeStage; s >= 1; s--) stagesToTry.push(s);
  }
  for (const skillId of weak) {
    for (const st of stagesToTry) {
      if (typeof getTeachModule !== "function") continue;
      const mod = getTeachModule(subject, skillId, st, profile.id);
      if (!mod?.practice?.length) continue;
      for (const q of mod.practice) pushQ(q, skillId, st);
      if (bank.length >= 24) break;
    }
  }

  // 2) Completed-lesson revision bank
  if (bank.length < 5 && typeof buildRevisionQuestions === "function") {
    const rev = buildRevisionQuestions(profile, subject, 12) || [];
    for (const q of rev) pushQ(q, q._skillId, q._stage);
  }

  // 3) Diagnostic placement bank (always available)
  if (bank.length < 5 && typeof DIAGNOSTICS !== "undefined" && DIAGNOSTICS[subject]) {
    const stage = profile.id && LEARNERS[profile.id] ? LEARNERS[profile.id].stage : "both";
    for (const q of DIAGNOSTICS[subject]) {
      if (q.stage === "both" || q.stage === stage || !q.stage) {
        pushQ(q, q.skill || q.skillId || null, 1);
      }
    }
  }

  // Adaptive difficulty: easier → prefer struggle-style / earlier items
  const adaptLv = getAdaptLevel(profile, subject);
  if (adaptLv <= -1) {
    // Pull in struggle questions from weak skills
    for (const skillId of weak.slice(0, 3)) {
      if (typeof getTeachModule !== "function") break;
      const mod = getTeachModule(subject, skillId, 1, profile.id);
      if (mod?.struggle?.practice) {
        for (const q of mod.struggle.practice) pushQ(q, skillId, 1);
      }
    }
  }

  // Prefer not-recently-asked, then shuffle
  let pool = preferFreshQuestions(bank, profile, subject);
  pool = shuffleArray(pool);
  if (adaptLv >= 2 && pool.length > 5) {
    return pool.slice(0, 5);
  }
  return pool.slice(0, 5);
}

/** Estimate seconds remaining for a snappy Power 5 (for UI only) */
function power5TargetSeconds() {
  return 90;
}

/** Simple confetti burst for wins (DOM-based, no deps) */
function fireConfetti() {
  try {
    const layer = document.createElement("div");
    layer.className = "confetti-layer";
    layer.setAttribute("aria-hidden", "true");
    const colors = ["#e8c547", "#81c784", "#6b9fd4", "#e891a8", "#f3e6c8"];
    for (let i = 0; i < 36; i++) {
      const p = document.createElement("i");
      p.style.left = Math.random() * 100 + "%";
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = Math.random() * 0.4 + "s";
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      layer.appendChild(p);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 2200);
  } catch (_) {
    /* ignore */
  }
}

/**
 * Build a mixed revision set from completed stage content.
 * @returns {Array|null}
 */
function buildRevisionQuestions(profile, subject, count) {
  count = count || 10;
  if (
    (subject === "karting" || subject === "investing") &&
    typeof buildJourneyDrill === "function"
  ) {
    try {
      if (typeof sessionStorage !== "undefined") sessionStorage.setItem("journey-drill", "retry");
    } catch (_) {
      /* ignore */
    }
    const misses = buildJourneyDrill(profile, subject, count);
    return misses && misses.length ? misses : null;
  }
  const bank = [];
  if (!profile.courses?.[subject]) return null;
  const c = migrateCourseEntry(profile.courses[subject]);
  for (const [stageKey, st] of Object.entries(c.stages || {})) {
    const stageNum = Number(stageKey);
    if (!st?.completed) continue;
    for (const skillId of Object.keys(st.completed)) {
      if (typeof getTeachModule !== "function") continue;
      const mod = getTeachModule(subject, skillId, stageNum, profile.id);
      if (!mod?.practice) continue;
      for (const q of mod.practice) {
        bank.push({ ...q, _skillId: skillId, _stage: stageNum });
      }
    }
  }
  if (!bank.length) return null;
  // Shuffle
  for (let i = bank.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bank[i], bank[j]] = [bank[j], bank[i]];
  }
  return bank.slice(0, Math.min(count, bank.length));
}
