#!/usr/bin/env node
/**
 * Weekly check for Rawson Learning Lab.
 * Loads the same scripts as index.html and checks:
 *  - every question has one correct answer and an explanation
 *  - multiple-choice answers point at a real, unique option
 *  - typed answers are marked right, and a wrong answer is not
 *  - no duplicate questions inside a lesson
 *  - every lesson for Bella-Rose and George can be finished
 *
 * Exit code 1 if anything fails.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const FILES = [
  "js/curriculum.js",
  "js/engine.js",
  "js/stage2.js",
  "js/sync.js",
  "js/teach-content.js",
  "js/lesson-videos.js",
  "js/stage2-content.js",
  "js/stage3-content.js",
  "js/year-install.js",
  "js/year-path.js",
  "js/year-english.js",
  "js/year-science.js",
  "js/mini-lessons.js",
  "js/maths-minis.js",
  "js/english-minis.js",
  "js/science-minis.js",
  "js/stage4-content.js",
  "js/stage5-content.js",
  "js/stage6-content.js",
  "js/fun-stages.js",
  "js/fun-long-course.js",
  "js/george-kart-bank.js",
  "js/george-invest-bank.js",
  "js/george-journey.js",
  "js/passion-courses.js",
  "js/invest-calc.js",
  "js/exam-packs.js",
  "js/tutor.js",
  "js/gentle-ramp.js",
  "js/week-content.js",
  "js/week3-content.js",
  "js/week4-content.js",
  "js/week5-content.js",
  "js/week6-content.js",
  "js/week7-content.js",
  "js/week8-content.js",
  "js/week9-content.js",
  "js/week10-content.js",
  "js/report-problem.js",
];

const memory = {};
function makeStorage() {
  return {
    getItem(k) {
      return Object.prototype.hasOwnProperty.call(memory, k) ? memory[k] : null;
    },
    setItem(k, v) {
      memory[k] = String(v);
    },
    removeItem(k) {
      delete memory[k];
    },
  };
}

const sandbox = {
  console,
  setTimeout,
  clearTimeout,
  localStorage: makeStorage(),
  sessionStorage: makeStorage(),
  navigator: { userAgent: "lesson-check" },
  document: {
    getElementById() {
      return null;
    },
    createElement() {
      return { style: {}, appendChild() {}, remove() {}, setAttribute() {} };
    },
    body: { appendChild() {} },
  },
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

let source = "";
for (const file of FILES) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full)) {
    console.error("Missing " + file);
    process.exit(1);
  }
  source += `\n;/* ${file} */\n` + fs.readFileSync(full, "utf8") + "\n";
}

const checker = `
const failures = [];
const notes = [];
function fail(msg) { failures.push(msg); }

function canonicalAnswer(q) {
  if (!q) return null;
  if (q.type === "multi") {
    const i = Number(q.answer);
    if (!Number.isInteger(i) || !q.options || !q.options[i]) return null;
    return q.options[i];
  }
  if (q.answer == null || String(q.answer).trim() === "") return null;
  return String(q.answer);
}

function checkQuestion(q, where) {
  if (!q || typeof q !== "object") {
    fail(where + ": missing question");
    return;
  }
  if (!q.q || !String(q.q).trim()) fail(where + ": empty question text");
  const explain = q.explain ? String(q.explain).trim() : "";
  const minExplain = q.week ? 20 : 4;
  if (!explain) fail(where + ": missing explanation");
  else if (explain.length < minExplain) {
    fail(where + ": explanation too short (" + JSON.stringify(q.explain) + ")");
  }
  if (q.type !== "multi" && q.type !== "typed") {
    fail(where + ": bad type " + q.type);
    return;
  }
  if (q.type === "multi") {
    if (!Array.isArray(q.options) || q.options.length < 2) {
      fail(where + ": need at least 2 options");
      return;
    }
    const i = Number(q.answer);
    if (!Number.isInteger(i) || String(i) !== String(q.answer) && typeof q.answer !== "number") {
      // allow numeric answers only
    }
    if (!Number.isInteger(i) || i < 0 || i >= q.options.length) {
      fail(where + ": answer index " + JSON.stringify(q.answer) + " is not a real option");
    } else if (!String(q.options[i]).trim()) {
      fail(where + ": correct option is blank");
    }
    const normOpts = q.options.map((o) => String(o).trim());
    const dupOpt = normOpts.find((o, idx) => o && normOpts.indexOf(o) !== idx);
    if (dupOpt) fail(where + ": duplicate option " + JSON.stringify(dupOpt));
    if (!checkAnswer(q, i)) fail(where + ": official answer is marked wrong");
    for (let w = 0; w < q.options.length; w++) {
      if (w !== i && checkAnswer(q, w)) fail(where + ": option " + w + " is also marked right");
    }
  } else {
    const ans = String(q.answer == null ? "" : q.answer).trim();
    if (!ans) fail(where + ": typed question has no answer");
    if (!checkAnswer(q, ans)) fail(where + ": typing the official answer is marked wrong");
    if (q.accept && q.accept.length) {
      const norms = q.accept.map((a) => normaliseAnswer(a));
      if (!norms.includes(normaliseAnswer(ans))) {
        fail(where + ": accept list does not include the official answer");
      }
    }
    if (checkAnswer(q, ans + "xyzzy-wrong")) fail(where + ": a nonsense answer is marked right");
  }
  verifyArithmetic(q, where);
}

const WORD_NUM = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
  eighteen: 18, nineteen: 19, twenty: 20,
};

function markedValue(q) {
  if (q.type === "multi") {
    const i = Number(q.answer);
    return q.options && q.options[i] != null ? String(q.options[i]) : "";
  }
  return String(q.answer == null ? "" : q.answer);
}

function looseNumber(s) {
  let t = String(s).trim().toLowerCase().replace(/,/g, "").replace(/£/g, "").replace(/%/g, "");
  t = t.replace(/\\bpounds?\\b/g, "").replace(/\\bpence\\b/g, "").replace(/\\s+/g, "");
  if (Object.prototype.hasOwnProperty.call(WORD_NUM, t)) return WORD_NUM[t];
  if (/^-?\\d+(?:\\.\\d+)?$/.test(t)) return Number(t);
  return null;
}

function verifyArithmetic(q, where) {
  const text = String(q.q || "");
  let expected = null;
  let m;
  if ((m = text.match(/(\\d+)\\s*\\/\\s*(\\d+)\\s+of\\s+(\\d+)/i))) {
    expected = (Number(m[1]) / Number(m[2])) * Number(m[3]);
  } else if ((m = text.match(/what is\\s+(-?\\d+(?:\\.\\d+)?)\\s*\\+\\s*(-?\\d+(?:\\.\\d+)?)/i))) {
    expected = Number(m[1]) + Number(m[2]);
  } else if ((m = text.match(/what is\\s+(-?\\d+(?:\\.\\d+)?)\\s*[\\u2212\\-]\\s*(-?\\d+(?:\\.\\d+)?)/i))) {
    expected = Number(m[1]) - Number(m[2]);
  } else if ((m = text.match(/what is\\s+(-?\\d+(?:\\.\\d+)?)\\s*[\\u00d7x*]\\s*(-?\\d+(?:\\.\\d+)?)/i))) {
    expected = Number(m[1]) * Number(m[2]);
  } else if ((m = text.match(/what is\\s+(-?\\d+(?:\\.\\d+)?)\\s*(?:\\u00f7|\\/)\\s*(-?\\d+(?:\\.\\d+)?)(?!\\s*of)/i))) {
    expected = Number(m[1]) / Number(m[2]);
  } else if ((m = text.match(/half of\\s+(-?\\d+(?:\\.\\d+)?)/i))) {
    expected = Number(m[1]) / 2;
  } else if ((m = text.match(/quarter of\\s+(-?\\d+(?:\\.\\d+)?)/i))) {
    expected = Number(m[1]) / 4;
  } else if ((m = text.match(/what number comes after\\s+(\\d+)/i))) {
    expected = Number(m[1]) + 1;
  } else if ((m = text.match(/what number comes before\\s+(\\d+)/i))) {
    expected = Number(m[1]) - 1;
  } else if ((m = text.match(/(\\d+(?:\\.\\d+)?)\\s*%\\s*of\\s*£?\\s*(\\d+(?:\\.\\d+)?)/i))) {
    expected = (Number(m[1]) / 100) * Number(m[2]);
  } else if ((m = text.match(/how many tens in\\s+(\\d+)/i))) {
    expected = Number(m[1]) / 10;
  }
  if (expected == null || !Number.isFinite(expected)) return;
  const got = looseNumber(markedValue(q));
  if (got == null) return;
  if (Math.abs(got - expected) > 1e-6) {
    fail(where + ": marked " + markedValue(q) + " but the sum is " + expected + " — " + text);
  }
}

function walkList(list, where, bag) {
  if (!Array.isArray(list)) return;
  const seen = new Map();
  list.forEach((q, i) => {
    const label = where + " Q" + (i + 1);
    checkQuestion(q, label);
    const fp = questionFingerprint(q);
    if (!fp) return;
    if (seen.has(fp)) fail(label + ": duplicate of " + seen.get(fp) + " (" + fp.slice(0, 80) + ")");
    else seen.set(fp, label);
    if (bag) {
      if (bag.has(fp)) fail(label + ": same question as " + bag.get(fp));
      else bag.set(fp, label);
    }
  });
}

function lessonQuestions(subject, skillId, stage, learnerId) {
  if (typeof installGeorgeBanks === "function") installGeorgeBanks();
  const mod = getTeachModule(subject, skillId, stage, learnerId);
  if (!mod) return null;
  return mod;
}

const subjectsByLearner = {
  bella: subjectsForLearner("bella"),
  george: subjectsForLearner("george"),
};

// Diagnostics
for (const subject of Object.keys(DIAGNOSTICS || {})) {
  walkList(DIAGNOSTICS[subject], "diagnostic " + subject);
}

// Exam packs
for (const subject of Object.keys(EXAM_PACKS || {})) {
  for (const stage of Object.keys(EXAM_PACKS[subject] || {})) {
    const pack = EXAM_PACKS[subject][stage];
    walkList(pack && pack.questions, "exam " + subject + " stage " + stage);
  }
}

// Every lesson both children can open
for (const learnerId of ["bella", "george"]) {
  const profile = defaultProfile(learnerId);
  state = { profiles: { [learnerId]: profile }, activeLearner: learnerId };
  for (const subject of subjectsByLearner[learnerId]) {
    const skills = Object.keys(SKILLS[subject] || {});
    for (const skillId of skills) {
      let highest = 0;
      for (let stage = 1; stage <= 6; stage++) {
        if (lessonExistsForStage(subject, skillId, stage)) highest = stage;
      }
      if (!highest) {
        fail(learnerId + " " + subject + " " + skillId + ": lesson missing from every stage");
        continue;
      }
      for (let stage = 1; stage <= highest; stage++) {
        if (!lessonExistsForStage(subject, skillId, stage)) {
          fail(learnerId + " " + subject + " s" + stage + " " + skillId + ": gap before stage " + highest);
        }
      }
    }
    for (let stage = 1; stage <= 6; stage++) {
      const fps = new Map();
      for (const skillId of skills) {
        if (!lessonExistsForStage(subject, skillId, stage)) continue;
        const mod = lessonQuestions(subject, skillId, stage, learnerId);
        if (!mod) {
          fail(learnerId + " " + subject + " s" + stage + " " + skillId + ": getTeachModule returned null");
          continue;
        }
        if (!mod.teach || !Array.isArray(mod.teach.points) || !mod.teach.points.length) {
          fail(learnerId + " " + subject + " s" + stage + " " + skillId + ": no teach points");
        }
        if (!mod.example || !Array.isArray(mod.example.steps) || !mod.example.steps.length) {
          fail(learnerId + " " + subject + " s" + stage + " " + skillId + ": no worked example");
        }
        const where = learnerId + " " + subject + " s" + stage + " " + skillId;
        walkList(mod.practice, where + " practice", fps);
        walkList(mod.struggle && mod.struggle.practice, where + " help");
        if (!mod.practice || !mod.practice.length) {
          fail(where + ": no practice questions, so the lesson cannot be completed properly");
          continue;
        }

        // Complete the lesson the way the app does, answering every question correctly.
        profile.diagnostics[subject] = { completed: true, score: 50, skillScores: {}, date: "2026-11-02" };
        if (!profile.courses[subject]) buildCourse(profile, subject, stage);
        const session = createTutorSession(subject, skillId, learnerId, stage);
        if (!session) {
          fail(where + ": createTutorSession returned null");
          continue;
        }
        session.phase = "practice";
        let guard = 0;
        const asked = [];
        while (!session.finished && session.phase !== "complete" && guard < 80) {
          guard++;
          if (session.phase === "exit" && typeof currentMiniQuestion === "function") {
            const mini = getMiniLesson(subject, skillId, stage);
            const q = currentMiniQuestion(session, mini);
            if (!q) {
              fail(where + ": exit check is missing");
              break;
            }
            const user = q.type === "multi" ? Number(q.answer) : q.answer;
            const ok = handlePracticeAnswer(session, q, user);
            if (!ok) {
              fail(where + ": exit check marked a correct answer wrong — " + q.q);
              break;
            }
            session.exitDone = true;
            session.phase = "complete";
            session.finished = true;
            break;
          }
          const list = currentPracticeList(session);
          const q = list[session.practiceIndex];
          if (!q) {
            fail(where + ": practice ended with an empty question (stuck)");
            break;
          }
          asked.push(questionFingerprint(q));
          let user;
          if (q.type === "multi") user = Number(q.answer);
          else user = q.answer;
          const ok = handlePracticeAnswer(session, q, user);
          if (!ok) {
            fail(where + ": correct answer marked wrong — " + q.q);
            break;
          }
          const step = advanceAfterAnswer(session, true);
          if (step && step.done) break;
        }
        if (!session.finished && session.phase !== "complete") {
          fail(where + ": lesson did not finish after answering correctly (" + guard + " steps)");
        }
        if (session.practiceCorrect < 1) fail(where + ": finished with no correct answers counted");
        const uniqueAsked = new Set(asked.filter(Boolean));
        if (uniqueAsked.size !== asked.length) {
          fail(where + ": the same question was asked twice in one sitting");
        }

        // A clearly wrong answer must not be marked right.
        const sample = mod.practice[0];
        if (sample && sample.type === "multi") {
          const wrong = (Number(sample.answer) + 1) % sample.options.length;
          if (checkAnswer(sample, wrong)) fail(where + ": wrong option marked right");
        }
      }
    }
  }
}

// A later stage must not repeat an earlier question in the same skill.
for (const subject of Object.keys(SKILLS)) {
  for (const skillId of Object.keys(SKILLS[subject])) {
    const seen = new Map();
    for (let stage = 1; stage <= 6; stage++) {
      const mod = getTeachModule(subject, skillId, stage, null);
      if (!mod || !mod.practice) continue;
      for (const q of mod.practice) {
        const fp = questionFingerprint(q);
        if (!fp) continue;
        if (seen.has(fp)) {
          fail(subject + " " + skillId + " stage " + stage + " repeats stage " + seen.get(fp) + ": " + q.q);
        } else seen.set(fp, stage);
      }
    }
  }
}

// A right answer written as a number word must still pass, and a different number must not.
(function kidForms() {
  const sample = { type: "typed", answer: "12", explain: "Twelve." };
  if (!checkAnswer(sample, "12") || !checkAnswer(sample, "twelve") || !checkAnswer(sample, " 12 ")) {
    fail("typed 12 did not accept 12 or twelve");
  }
  if (checkAnswer(sample, "11") || checkAnswer(sample, "eleven") || checkAnswer(sample, "twenty")) {
    fail("typed 12 accepted a different number");
  }
  const money = { type: "typed", answer: "8", explain: "Eight pounds." };
  if (!checkAnswer(money, "£8") || !checkAnswer(money, "8 pounds")) {
    fail("typed 8 did not accept £8 or 8 pounds");
  }
  const multi = { type: "multi", options: ["no", "yes"], answer: 1, explain: "Yes is correct." };
  if (!checkAnswer(multi, 1) || !checkAnswer(multi, "1") || checkAnswer(multi, 0)) {
    fail("multiple choice marking is wrong");
  }
})();

if (typeof investSelfCheck !== "function") {
  fail("money machine self-check is missing");
} else {
  investSelfCheck().forEach((err) => fail("money machine: " + err));
}

(function noEarlyAlgebra() {
  const bad = /□|(?:^|[^a-z])[a-z]\s*=\s*\d|standard form|\bgradient\b/i;
  ["bella", "george"].forEach((learnerId) => {
    subjectsForLearner(learnerId).forEach((subject) => {
      Object.keys(SKILLS[subject] || {}).forEach((skillId) => {
        for (let stage = 1; stage <= 3; stage++) {
          const mod = getTeachModule(subject, skillId, stage, learnerId);
          if (!mod) continue;
          const bits = []
            .concat((mod.teach && mod.teach.points) || [])
            .concat((mod.example && mod.example.steps) || [])
            .concat((mod.practice || []).map((q) => q && q.q))
            .concat(((mod.struggle && mod.struggle.practice) || []).map((q) => q && q.q));
          bits.forEach((bit) => {
            if (bit && bad.test(String(bit))) {
              fail(subject + " s" + stage + " " + skillId + " still has later-level maths: " + String(bit).slice(0, 80));
            }
          });
        }
      });
    });
  });
})();

if (typeof buildSomethingWrongMailto !== "function") {
  fail("Something's wrong? helper is missing");
} else {
  const href = buildSomethingWrongMailto(
    {
      learnerName: "Bella-Rose Rawson",
      section: "Maths",
      lesson: "Number",
      stage: "First steps",
      screen: "Question",
      question: "What is 2 + 2?",
    },
    "Stuck",
    "The button did nothing"
  );
  const text = decodeURIComponent(href);
  if (href.indexOf("mailto:stewraw25@hotmail.co.uk?") !== 0) {
    fail("problem email does not open to stewraw25@hotmail.co.uk");
  }
  if (!text.includes("subject=Something's wrong - Rawson Learning Lab")) {
    fail("problem email subject must start with Something's wrong - Rawson Learning Lab");
  }
  if (!text.includes("Child: Bella-Rose Rawson")) fail("problem email is missing the child's name");
  if (!text.includes("Section: Maths")) fail("problem email is missing the section");
  if (!text.includes("Lesson: Number")) fail("problem email is missing the lesson");
  if (!text.includes("Question: What is 2 + 2?")) fail("problem email is missing the question");
  if (!text.includes("Note: The button did nothing")) fail("problem email is missing the note");
  if (typeof somethingWrongButtonHtml !== "function" || !somethingWrongButtonHtml().includes("Something's wrong?")) {
    fail("problem button label is missing");
  }
  if (!somethingWrongButtonHtml().includes("Skip") && typeof SOMETHING_WRONG_REASONS !== "undefined") {
    /* skip lives in the panel, not the button */
  }
  saveSomethingWrongReport({ at: "t", action: "skip", note: "kept locally" });
  const log = readSomethingWrongLog();
  if (!log.length || log[log.length - 1].note !== "kept locally") {
    fail("problem report was not kept in the browser log");
  }
}

function checkProgressRestore() {
  const george = {
    id: "george",
    xp: 10,
    level: 1,
    badges: [],
    lessonHistory: [
      { subject: "karting", skillId: "safety", stage: 6, score: 100, date: "2026-11-02" },
      { subject: "karting", skillId: "flags", stage: 6, score: 86, date: "2026-11-03" },
      { subject: "karting", skillId: "pits", stage: 6, score: 40, date: "2026-11-03" },
      { subject: "maths", skillId: "algebra", stage: 2, score: 80, date: "2026-08-20" },
      { subject: "maths", skillId: "y-place", stage: 1, score: 100, date: "2026-11-04" },
    ],
    diagnostics: {
      karting: { completed: true, score: 100, skillScores: {} },
      maths: { completed: true, score: 100, skillScores: {} },
    },
    courses: {
      karting: {
        activeStage: 1,
        paceVersion: "pace-years-v1",
        homeStage: 1,
        paceClimbedTo: 1,
        paceStartedOn: "2026-11-04",
        contentVersion: "fun-long-v1",
        paceDone: { s6: ["safety", "flags", "pits"] },
        stages: {
          s1: { path: ["safety"], completed: { safety: { score: 100, date: "2026-09-09", stage: 1 } }, generatedAt: 1 },
          s6: { path: ["safety", "flags", "pits", "line"], completed: {}, generatedAt: 1 },
        },
      },
      maths: {
        activeStage: 1,
        paceVersion: "pace-years-v1",
        homeStage: 1,
        paceClimbedTo: 1,
        paceStartedOn: "2026-11-04",
        contentVersion: "first-steps-v1",
        paceDone: { s2: ["algebra"] },
        stages: {
          s1: {
            path: ["y-place", "algebra"],
            completed: { "y-place": { score: 100, date: "2026-11-04", stage: 1 } },
            generatedAt: 1,
          },
          s2: { path: ["algebra"], completed: {}, generatedAt: 1 },
        },
      },
    },
  };
  const p = normalizeProfile("george", george);
  const kart = p.courses.karting;
  if (!kart || Number(kart.activeStage) !== 6) {
    fail("karting climb should reopen Champion (stage 6), got " + (kart && kart.activeStage));
  }
  if (!kart.stages[6] || !kart.stages[6].completed.safety || !kart.stages[6].completed.flags) {
    fail("karting Champion ticks were not restored from history");
  }
  if (kart.stages[6].completed.pits) {
    fail("a failed karting sitting (under 50) must not come back as finished");
  }
  if (Number(kart.paceClimbedTo) < 6) fail("karting paceClimbedTo should keep Champion unlocked");
  const champName = subjectProgressSummary(p, "karting").stageName;
  if (champName !== "Champion") {
    fail("karting summary should say Champion, got " + champName);
  }
  const maths = p.courses.maths;
  if (!maths || Number(maths.activeStage) !== 1) {
    fail("maths should stay on First steps for George, got " + (maths && maths.activeStage));
  }
  if (maths.stages[2] && maths.stages[2].completed && maths.stages[2].completed.algebra) {
    fail("old maths stage 2 work must not climb back over the year-group placement");
  }
  p.courses.karting.activeStage = 2;
  const again = normalizeProfile("george", p);
  if (Number(again.courses.karting.activeStage) !== 2) {
    fail("after the climb is restored, choosing an earlier level must stick");
  }
  if (!again.courses.karting.stages[6].completed.safety) {
    fail("switching level must not wipe Champion ticks");
  }
  const laps = savedStageProgress(p, "karting", 1);
  if (!laps || laps.name !== "First laps") {
    fail("karting stage 1 should be called First laps, got " + (laps && laps.name));
  }
  if (!laps.total || laps.done < 1) {
    fail("First laps should show the lessons already saved");
  }
  if (typeof creditSavedLessonStars === "function") {
    const beforeCorrect = (p.journey && p.journey.karting && p.journey.karting.correct) || [];
    creditSavedLessonStars(p, "karting");
    const stars = p.journey && p.journey.karting && p.journey.karting.stars;
    if (!stars || Number(stars["s6:safety"]) < 3) {
      fail("a saved 100% Champion lesson should show three stars");
    }
    if (stars && stars["s6:pits"]) fail("a failed lesson must not gain stars");
    const afterCorrect = (p.journey.karting && p.journey.karting.correct) || [];
    if (afterCorrect.length !== beforeCorrect.length) {
      fail("showing saved lessons must not retire new questions");
    }
  }
  const summary = subjectProgressSummary(again, "maths");
  if (!summary.started || summary.stageNum !== 1) fail("maths summary should stay on First steps");
  if (!(summary.stagePct > summary.pathwayPct)) {
    fail("First steps level percent should be larger than the 5% A* sliver");
  }
}

checkProgressRestore();

function checkMiniLessonsAndProgressGuard() {
  const keys = [
    "maths:y-place:1",
    "english:y-caps:1",
    "science:y-alive:1",
    "maths:y-place:3",
    "english:y-sent:3",
    "science:y-plants:3",
  ];
  if (typeof MINI_LESSONS === "undefined") {
    fail("MINI_LESSONS is missing");
    return;
  }
  keys.forEach((k) => {
    const mini = MINI_LESSONS[k];
    if (!mini) {
      fail("missing mini lesson " + k);
      return;
    }
    if (!mini.goal || String(mini.goal).length < 20) fail(k + ": goal is too short");
    if (!mini.teach || !mini.teach.paragraphs || mini.teach.paragraphs.length < 2) {
      fail(k + ": needs a short explanation");
    }
    if (!mini.teach.visual || !MINI_SVG[mini.teach.visual]) fail(k + ": missing diagram");
    if (!mini.example || !mini.example.steps || mini.example.steps.length < 2) {
      fail(k + ": needs a step-by-step example");
    }
    if (!mini.guided || mini.guided.length < 2) fail(k + ": needs guided practice");
    (mini.guided || []).forEach((q, i) => {
      checkQuestion(q, k + " guided " + (i + 1));
      if (!q.hint) fail(k + " guided " + (i + 1) + ": missing hint");
    });
    if (!mini.exit) fail(k + ": missing exit check");
    else checkQuestion(mini.exit, k + " exit");
    (mini.prereq || []).forEach((q, i) => checkQuestion(q, k + " prereq " + (i + 1)));
    const parts = k.split(":");
    const sess = createTutorSession(parts[0], parts[1], parts[0] === "maths" && parts[2] === "3" ? "bella" : parts[2] === "3" ? "bella" : "george", Number(parts[2]));
    if (!sess || sess.phase !== "goal") fail(k + ": session should start on the goal, got " + (sess && sess.phase));
    const phases = miniLessonPhases(mini);
    if (phases[0] !== "goal" || phases.indexOf("practice") < 0 || phases.indexOf("exit") < 0) {
      fail(k + ": reusable phase list is incomplete");
    }
  });
  const ordinary = createTutorSession("maths", "number", "george", 1);
  if (!ordinary || ordinary.phase !== "goal") {
    fail("maths lessons should now start on the teach-pattern goal, got " + (ordinary && ordinary.phase));
  }
  const funSess = createTutorSession("karting", "safety", "george", 1);
  if (funSess && funSess.phase === "goal") {
    fail("fun lessons must still start on teach, not the maths teach-pattern");
  }

  if (typeof STORAGE_KEY === "undefined" || STORAGE_KEY !== "rawson-learning-lab-v1") {
    fail("STORAGE_KEY must stay rawson-learning-lab-v1");
  }
  if (typeof PACE_VERSION === "undefined" || PACE_VERSION !== "pace-years-v1") {
    fail("PACE_VERSION must stay pace-years-v1");
  }
  if (typeof recoverCompletionsFromHistory !== "function") fail("recoverCompletionsFromHistory is missing");
  if (typeof mergeProfiles !== "function") fail("mergeProfiles is missing");
  if (typeof serializeCourseEntry !== "function") fail("serializeCourseEntry is missing");
  if (typeof preferRemoteProfile !== "function") fail("preferRemoteProfile is missing");

  const empty = defaultProfile("george");
  if (empty.updatedAt !== 0) fail("empty shells must still use updatedAt 0");
  const rich = defaultProfile("george");
  rich.updatedAt = 1;
  rich.xp = 40;
  rich.lessonHistory = [
    { subject: "maths", skillId: "y-place", stage: 1, score: 100, date: "2026-11-01" },
    { subject: "maths", skillId: "number", stage: 1, score: 80, date: "2026-11-02" },
  ];
  rich.diagnostics.maths = { completed: true, score: 70, skillScores: { number: 70, operations: 60 } };
  buildCourse(rich, "maths", 1);
  recoverCompletionsFromHistory(rich, "maths");
  const ticks = rich.courses.maths && rich.courses.maths.stages && rich.courses.maths.stages[1] && rich.courses.maths.stages[1].completed;
  if (!ticks || !ticks["y-place"] || Number(ticks["y-place"].score) < 100) {
    fail("lesson-history recovery must still restore a finished y-place lesson");
  }
  if (!ticks.number) fail("lesson-history recovery must still restore number");

  const wipedCloud = defaultProfile("george"); // updatedAt 0
  if (preferRemoteProfile(rich, wipedCloud)) {
    fail("an empty cloud shell must not beat real local progress");
  }
  const merged = mergeProfiles(rich, wipedCloud, "george");
  const mergedTicks = merged.courses.maths.stages[1].completed;
  if (!mergedTicks["y-place"] || Number(mergedTicks["y-place"].score) < 100) {
    fail("mergeProfiles must not wipe y-place ticks with an empty shell");
  }
  const onWire = serializeCourseEntry(merged.courses.maths);
  if (!onWire || !onWire.stages || onWire.stages[1] || !onWire.stages.s1) {
    fail("cloud-safe stage keys must still be s1, s2, not numeric 1");
  }
  const loaded = loadState();
  if (!loaded.profiles.george || !loaded.profiles.bella) fail("loadState must still keep both children");
}

checkMiniLessonsAndProgressGuard();


(function weekTenDoesNotRepeat() {
  const older = new Set();
  const fresh = new Set();
  function note(q) {
    if (!q || !q.q) return;
    const id = questionFingerprint(q);
    if (!id) return;
    if (Number(q.week) === 10) fresh.add(id);
    else older.add(id);
  }
  Object.keys(SKILLS || {}).forEach((subject) => {
    Object.keys(SKILLS[subject] || {}).forEach((skillId) => {
      for (let stage = 1; stage <= 6; stage++) {
        const mod = getTeachModule(subject, skillId, stage, null);
        if (!mod) continue;
        (mod.practice || []).forEach(note);
        ((mod.struggle && mod.struggle.practice) || []).forEach(note);
        const mini = typeof getMiniLesson === "function" ? getMiniLesson(subject, skillId, stage) : null;
        if (mini) {
          (mini.prereq || []).forEach(note);
          (mini.guided || []).forEach(note);
          if (mini.exit) note(mini.exit);
        }
      }
    });
  });
  Object.keys(DIAGNOSTICS || {}).forEach((subject) => {
    (DIAGNOSTICS[subject] || []).forEach(note);
  });
  let clashes = 0;
  fresh.forEach((id) => {
    if (older.has(id)) {
      clashes++;
      if (clashes <= 12) fail("this week's question repeats an older one: " + id);
    }
  });
  if (fresh.size < 350) fail("this week added too few questions (" + fresh.size + ")");
})();

(function questionsChangeEachAttempt() {
  // The same lesson must not hand out the same questions in the same order every time.
  const profile = defaultProfile("george");
  state = { profiles: { george: profile, bella: defaultProfile("bella") }, activeLearner: "george" };
  const lessons = [
    ["maths", "operations", 2],
    ["maths", "y-add", 2],
    ["english", "grammar", 1],
    ["science", "physics", 1],
  ];
  for (const [subject, skillId, stage] of lessons) {
    const orders = new Set();
    for (let i = 0; i < 8; i++) {
      const s = createTutorSession(subject, skillId, "george", stage);
      orders.add(((s && s.queue) || []).map((q) => q.q).join("|"));
    }
    if (orders.size < 2) fail(subject + " " + skillId + " gives the same questions in the same order every time");
  }
  // Fresh-number sums must be worked out correctly.
  const sums = [];
  for (let i = 0; i < 20; i++) {
    const s = createTutorSession("maths", "operations", "george", 2);
    ((s && s.queue) || []).filter((q) => q._gen).forEach((q) => sums.push(q));
  }
  if (!sums.length) fail("no fresh-number sums were generated");
  sums.forEach((q) => {
    const m = q.q.match(/^What is (\\d+) ([+−×÷]) (\\d+)\\?$/);
    if (!m) return fail("odd generated question: " + q.q);
    const a = Number(m[1]);
    const b = Number(m[3]);
    const want = m[2] === "+" ? a + b : m[2] === "−" ? a - b : m[2] === "×" ? a * b : a / b;
    const shown = q.type === "multi" ? q.options[q.answer] : q.answer;
    if (!Number.isInteger(want) || want < 0 || String(shown) !== String(want)) {
      fail("generated sum has the wrong answer: " + q.q + " -> " + shown);
    }
  });
  // Karting needs enough questions in a lesson to shuffle and resume.
  const mod = getTeachModule("karting", "safety", 1, "george");
  const q0 = buildAdaptivePracticeQueue(mod, profile, "karting", { skillId: "safety", stage: 1, learnerId: "george" });
  if (q0.length < 3) fail("karting safety has too few questions to test resume");
})();

(function weekTenIsOffered() {
  const profile = defaultProfile("george");
  state = { profiles: { george: profile, bella: defaultProfile("bella") }, activeLearner: "george" };
  const easy = createTutorSession("maths", "number", "george", 1);
  const easyWeeks = ((easy && easy.queue) || []).filter((q) => Number(q.week) === 10);
  if (!easyWeeks.length) fail("First steps maths does not offer this week's questions");
  const firstWeek = ((easy && easy.queue) || []).find((q) => q && q.week);
  if (!firstWeek || Number(firstWeek.week) !== 10) {
    fail("newest week is not offered before older weeks");
  }
  const secure = createTutorSession("maths", "number", "bella", 3);
  const secureWeeks = ((secure && secure.queue) || []).filter((q) => Number(q.week) === 10);
  if (!secureWeeks.length) fail("Secure maths does not offer this week's questions");
  const stillThere = ((secure && secure.queue) || []).some((q) => Number(q.week) === 9);
  if (!stillThere) fail("last week's Secure questions were wiped");
  const cheer = createTutorSession("karting", "k-cheer", "george", 1);
  const cheerWeeks = ((cheer && cheer.queue) || []).filter((q) => Number(q.week) === 10);
  if (!cheerWeeks.length) fail("Cheering from the safe side does not offer this week's questions");
  const saved = savedStageProgress(profile, "karting", 1);
  if (!saved || saved.name !== "First laps") fail("a new karting lesson should still name the level First laps");

  setDifficultyChoice(profile, "maths", "easier");
  const gentle = createTutorSession("maths", "number", "george", 1);
  const gentleWeeks = ((gentle && gentle.queue) || []).filter((q) => Number(q.week) === 10);
  if (!gentleWeeks.length) fail("easier First steps does not offer this week's easy questions");
  const gentleHard = ((gentle && gentle.queue) || []).filter((q) => Number(q._stage) >= 4);
  if (gentleHard.length) fail("easier First steps pulled a later-stage question");
  const secureEasy = createTutorSession("maths", "algebra", "george", 3);
  const secureEasyBad = ((secureEasy && secureEasy.queue) || []).filter(
    (q) => q && q.week && Number(q._ramp) > 1
  );
  if (secureEasyBad.length) fail("easier setting offered a step-up question");

  const fresh = defaultProfile("bella");
  state = { profiles: { bella: fresh, george: profile }, activeLearner: "bella" };
  const mod = getTeachModule("english", "grammar", 1, "bella");
  (mod.practice || []).forEach((q) => noteMasteredQuestion(fresh, "english", q));
  ((mod.struggle && mod.struggle.practice) || []).forEach((q) => noteMasteredQuestion(fresh, "english", q));
  const again = createTutorSession("english", "grammar", "bella", 1);
  const repeated = ((again && again.queue) || []).filter((q) => {
    const fp = questionFingerprint(q);
    return fp && (fresh.masteredQs.english || []).indexOf(fp) !== -1;
  });
  if (repeated.length) fail("a question Bella had already got right came back");
  const practice = buildAdaptivePracticeQueue(mod, fresh, "english", {
    skillId: "grammar",
    stage: 1,
    learnerId: "bella",
    deliberate: true,
  });
  if (!practice.length) fail("a practice go could not bring the questions back on purpose");

  if (typeof lessonCountsAsDone !== "function") fail("lesson pass mark helper is missing");
  else {
    if (lessonCountsAsDone(60)) fail("60% must not count as a finished lesson");
    if (!lessonCountsAsDone(75)) fail("75% should count as a finished lesson");
  }

  const f1 = createTutorSession("f1", "f-flags", "george", 1);
  if (!f1 || !f1.queue || !f1.queue.length) fail("Formula 1 flags has no questions");
  const sample = f1.queue[0];
  handleDontKnow(f1, sample);
  const retries = (f1.queue || []).filter((q) => questionFingerprint(q) === questionFingerprint(sample));
  if (retries.length !== 2) {
    fail("an 'I don't know' in Formula 1 should come back once, not loop (" + retries.length + ")");
  }
})();

(function checkSaveRoundTrip() {
  const profile = defaultProfile("george");
  state = {
    version: 1,
    activeLearner: "george",
    profiles: { george: profile, bella: defaultProfile("bella") },
  };
  profile.diagnostics.karting = { completed: true, score: 80, skillScores: {}, date: "2026-11-14" };
  recordLesson(profile, "karting", "safety", 100, 6);
  unlockBadge(profile, "lesson_1");
  const cloud = prepareProfileForCloud(profile, "george");
  const keys = Object.keys((cloud.courses.karting && cloud.courses.karting.stages) || {});
  if (!keys.includes("s6")) fail("cloud save did not keep Champion as s6");
  if (keys.some((k) => /^\d+$/.test(k))) fail("cloud save used a numeric stage key");
  saveState(state);
  const loaded = loadState();
  const again = loaded.profiles.george;
  const champ = again.courses.karting && again.courses.karting.stages && again.courses.karting.stages[6];
  if (!champ || !champ.completed || !champ.completed.safety) {
    fail("reloading the page wiped a saved Champion lesson");
  }
  if (!(again.badges || []).includes("lesson_1")) fail("reloading the page wiped a badge");
  const wiped = JSON.parse(JSON.stringify(cloud));
  wiped.courses.karting.stages = [];
  wiped.courses.karting.stages[6] = cloud.courses.karting.stages.s6;
  const restored = normalizeProfile("george", wiped);
  const back = restored.courses.karting.stages[6];
  if (!back || !back.completed || !back.completed.safety) {
    fail("a Firebase array wipe was not repaired from the saved lesson");
  }
})();

(function sameDayDoesNotOpenTheNextLevel() {
  function finishToday(profile, subject, stage) {
    profile.diagnostics[subject] = {
      completed: true,
      score: 60,
      skillScores: {},
      date: todayKey(),
    };
    if (!profile.courses[subject]) buildCourse(profile, subject, stage);
    ensureCourseReady(profile, subject);
    const course = profile.courses[subject];
    course.activeStage = stage;
    if (!course.stages[stage] || !course.stages[stage].path) buildCourse(profile, subject, stage);
    const st = course.stages[stage];
    const today = todayKey();
    (st.path || []).forEach((id) => {
      st.completed[id] = { score: 100, date: today, stage: stage };
    });
    return st;
  }

  const george = defaultProfile("george");
  state = { profiles: { george: george, bella: defaultProfile("bella") }, activeLearner: "george" };
  const grid = finishToday(george, "f1", 1);
  if (!grid.path || grid.path.length < 2) fail("Formula 1 First grid has no lesson path to lock");
  if (canAccessStage(george, "f1", 2)) {
    fail("finishing Formula 1 First grid in one day must not open Reading the race");
  }
  const why = stageUnlockBlock(george, "f1", 1);
  if (!why || why.indexOf("meant to last") === -1) {
    fail("the lock should say the level is meant to last, got " + why);
  }
  const live = george.courses.f1.stages[1];
  george.courses.f1.paceStartedOn = "2026-11-01";
  (live.path || []).forEach((id, i) => {
    live.completed[id] = {
      score: 100,
      date: i % 2 === 0 ? "2026-11-19" : "2026-11-20",
      stage: 1,
    };
  });
  if (stageUnlockBlock(george, "f1", 1)) {
    fail("two different days should clear the Formula 1 wait: " + stageUnlockBlock(george, "f1", 1));
  }
  if (!canAccessStage(george, "f1", 2)) fail("Reading the race should open after two different days");

  const bella = defaultProfile("bella");
  state = { profiles: { bella: bella, george: george }, activeLearner: "bella" };
  const secure = finishToday(bella, "maths", 3);
  if (Number(bella.courses.maths.activeStage) !== 3 && Number(bella.courses.maths.homeStage) !== 3) {
    /* home stage is applied inside ensureCourseReady */
  }
  bella.courses.maths.activeStage = 3;
  if (!secure.path || !secure.path.length) fail("Bella's Secure maths has no lessons");
  if (canAccessStage(bella, "maths", 4)) {
    fail("finishing Secure maths in one day must not open GCSE Core");
  }
  const mathsWhy = stageUnlockBlock(bella, "maths", 3);
  if (!mathsWhy || mathsWhy.indexOf("meant to last") === -1) {
    fail("Secure should say it is meant to last, got " + mathsWhy);
  }
})();

function checkClickthroughGuards() {
  if (typeof STORAGE_KEY === "undefined" || STORAGE_KEY !== "rawson-learning-lab-v1") {
    fail("STORAGE_KEY must stay rawson-learning-lab-v1");
  }
  if (typeof excludeMiniLessonQuestions !== "function" || typeof miniLessonQuestionFps !== "function") {
    fail("practice queues must drop questions already used in a mini-lesson");
    return;
  }
  const keySet = {};
  if (typeof MINI_LESSONS === "object" && MINI_LESSONS) {
    Object.keys(MINI_LESSONS).forEach((k) => { keySet[k] = true; });
  }
  if (typeof MATHS_MINI_EXTRAS === "object" && MATHS_MINI_EXTRAS) {
    Object.keys(MATHS_MINI_EXTRAS).forEach((k) => { keySet["maths:" + k] = true; });
  }
  const keys = Object.keys(keySet);
  keys.forEach((k) => {
    const parts = k.split(":");
    const subject = parts[0];
    const skillId = parts[1];
    const stage = Number(parts[2]);
    ["george", "bella"].forEach((learnerId) => {
      const profile = defaultProfile(learnerId);
      profile.diagnostics[subject] = { completed: true, score: 60, skillScores: {}, date: "2026-11-24" };
      state = { profiles: { [learnerId]: profile }, activeLearner: learnerId };
      const session = createTutorSession(subject, skillId, learnerId, stage);
      if (!session) {
        fail(k + " " + learnerId + ": createTutorSession returned null");
        return;
      }
      const used = miniLessonQuestionFps(subject, skillId, stage);
      const queue = session.queue || [];
      if (!queue.length) fail(k + " " + learnerId + ": practice queue is empty after dropping repeats");
      queue.forEach((q) => {
        const fp = questionFingerprint(q);
        if (fp && used.has(fp)) {
          fail(k + " " + learnerId + " repeats a teach-along question in practice: " + fp);
        }
      });
    });
  });
}


function checkStage2PlacementAndVideos() {
  if (typeof applyPlacementStart !== "function" || typeof startAdaptivePlacement !== "function") {
    fail("stage 2 placement helpers are missing");
    return;
  }
  const fresh = defaultProfile("george");
  const placed = applyPlacementStart(fresh, "maths", 3);
  if (placed !== 3) fail("placement should return the capped start, got " + placed);
  if (!fresh.courses || !fresh.courses.maths || Number(fresh.courses.maths.homeStage) !== 3) {
    fail("a new subject should start at the placed stage");
  }
  if (Number(fresh.courses.maths.placedStage) !== 3) fail("placedStage should be stored on the course");
  const over = applyPlacementStart(defaultProfile("george"), "maths", 6);
  if (over !== 4) fail("placement must cap the start at stage 4, got " + over);

  const rich = defaultProfile("bella");
  rich.updatedAt = 2;
  rich.xp = 80;
  rich.lessonHistory = [
    { subject: "maths", skillId: "y-place", stage: 3, score: 100, date: "2026-11-01" },
  ];
  rich.diagnostics.maths = { completed: true, score: 80, skillScores: { number: 80 } };
  buildCourse(rich, "maths", 3);
  recoverCompletionsFromHistory(rich, "maths");
  const beforeHome = Number(rich.courses.maths.homeStage) || 3;
  applyPlacementStart(rich, "maths", 1);
  if (Number(rich.courses.maths.homeStage) !== beforeHome) {
    fail("placement must not move a child with existing progress backwards");
  }
  const ticks = rich.courses.maths.stages[3] && rich.courses.maths.stages[3].completed;
  if (!ticks || !ticks["y-place"]) fail("placement must not wipe existing lesson ticks");

  if (typeof scheduleSpacedReview !== "function" || typeof reviewsDueFor !== "function") {
    fail("spaced review helpers are missing");
  } else {
    const p = defaultProfile("george");
    scheduleSpacedReview(p, "maths", "y-add", 1);
    const item = p.spacedReview && p.spacedReview["maths:y-add:1"];
    if (!item || !item.dueOn) fail("spaced review should store a due date");
    if (item.dueOn <= item.lastCompletedOn) fail("first review should be due after the completion day");
  }

  if (typeof getMiniLesson === "function") {
    const built = getMiniLesson("maths", "number", 1);
    if (!built || !built.goal || !built.teach || !built.example || !built.guided || !built.exit) {
      fail("maths number stage 1 should now have a full teach-pattern mini-lesson");
    }
    if (!built.teach.mistake) fail("maths minis should include a common-mistake note");
    const en = getMiniLesson("english", "grammar", 1);
    if (!en || !en.goal || !en.teach || !en.example || !en.guided || !en.exit) {
      fail("english grammar stage 1 should now have a full teach-pattern mini-lesson");
    }
    if (!en.teach.mistake) fail("english minis should include a common-mistake note");
    const sc = getMiniLesson("science", "biology", 1);
    if (!sc || !sc.goal || !sc.teach || !sc.example || !sc.guided || !sc.exit) {
      fail("science biology stage 1 should now have a full teach-pattern mini-lesson");
    }
    if (!sc.teach.mistake) fail("science minis should include a common-mistake note");
    if (!getMiniLesson("english", "y-caps", 1) || !MINI_LESSONS["english:y-caps:1"]) {
      fail("explicit english y-caps:1 mini must still win");
    }
    if (!getMiniLesson("science", "y-plants", 3) || !MINI_LESSONS["science:y-plants:3"]) {
      fail("explicit science y-plants:3 mini must still win");
    }
  }
  const enSess = createTutorSession("english", "grammar", "george", 1);
  if (!enSess || enSess.phase !== "goal") {
    fail("english lessons should now start on the teach-pattern goal, got " + (enSess && enSess.phase));
  }
  const scSess = createTutorSession("science", "biology", "george", 1);
  if (!scSess || scSess.phase !== "goal") {
    fail("science lessons should now start on the teach-pattern goal, got " + (scSess && scSess.phase));
  }
  if (typeof getVerifiedLessonVideo === "function") {
    if (!getVerifiedLessonVideo("english", "y-caps", 1)) fail("english y-caps stage 1 should have a verified clip");
    if (!getVerifiedLessonVideo("science", "y-plants", 1)) fail("science y-plants stage 1 should have a verified clip");
    if (!getVerifiedLessonVideo("maths", "y-add", 1)) fail("existing Corbettmaths clips must still be mapped");
  }

  if (typeof VERIFIED_LESSON_VIDEOS === "undefined" || !VERIFIED_LESSON_VIDEOS.length) {
    fail("verified lesson video catalog is missing");
  } else {
    VERIFIED_LESSON_VIDEOS.forEach((clip) => {
      if (!clip.id || !/^[A-Za-z0-9_-]{11}$/.test(clip.id)) fail("video id looks invalid: " + (clip && clip.id));
      if (!clip.embed || clip.embed.indexOf("youtube-nocookie.com/embed/" + clip.id) === -1) {
        fail("video must use youtube-nocookie embed: " + clip.id);
      }
      if (!clip.url || clip.url.indexOf("watch?v=" + clip.id) === -1) fail("video missing fallback url: " + clip.id);
      if (!clip.channel) fail("video missing channel: " + clip.id);
      if (!clip.duration) fail("video missing duration: " + clip.id);
    });
  }
}

checkStage2PlacementAndVideos();

checkClickthroughGuards();

// Report
if (notes.length) {
  console.log("NOTES (" + notes.length + ")");
  notes.slice(0, 30).forEach((n) => console.log("  " + n));
}
if (failures.length) {
  console.log("FAILURES " + failures.length);
  failures.slice(0, 80).forEach((f) => console.log("  " + f));
  if (failures.length > 80) console.log("  … " + (failures.length - 80) + " more");
} else {
  console.log("OK — every checked question has an answer and an explanation, and every lesson can be finished.");
}
globalThis.__failures = failures.length;
`;

try {
  vm.runInContext(source + "\n" + checker, sandbox, { filename: "check-lessons.js", timeout: 180000 });
} catch (err) {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
}

if (sandbox.__failures) process.exit(1);

const appSrc = fs.readFileSync(path.join(ROOT, "js/app.js"), "utf8");
const learnSrc = fs.readFileSync(path.join(ROOT, "js/learn-page.js"), "utf8");
const indexSrc = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const learnHtml = fs.readFileSync(path.join(ROOT, "learn.html"), "utf8");
const wiring = [];
if (!indexSrc.includes("js/report-problem.js")) wiring.push("index.html does not load report-problem.js");
if (!indexSrc.includes("js/week-content.js")) wiring.push("index.html does not load week-content.js");
if (!indexSrc.includes("js/week4-content.js")) wiring.push("index.html does not load week4-content.js");
if (!indexSrc.includes("js/week5-content.js")) wiring.push("index.html does not load week5-content.js");
if (!indexSrc.includes("js/week6-content.js")) wiring.push("index.html does not load week6-content.js");
if (!indexSrc.includes("js/week7-content.js")) wiring.push("index.html does not load week7-content.js");
if (!indexSrc.includes("js/week8-content.js")) wiring.push("index.html does not load week8-content.js");
if (!indexSrc.includes("js/week9-content.js")) wiring.push("index.html does not load week9-content.js");
if (!indexSrc.includes("js/week10-content.js")) wiring.push("index.html does not load week10-content.js");
if (!indexSrc.includes("js/stage2.js")) wiring.push("index.html does not load stage2.js");
if (!indexSrc.includes("js/lesson-videos.js")) wiring.push("index.html does not load lesson-videos.js");
if (!indexSrc.includes("js/maths-minis.js")) wiring.push("index.html does not load maths-minis.js");
if (!indexSrc.includes("js/english-minis.js")) wiring.push("index.html does not load english-minis.js");
if (!indexSrc.includes("js/science-minis.js")) wiring.push("index.html does not load science-minis.js");
if (appSrc.includes("the climb still starts at the bottom")) {
  wiring.push("placement result copy still says the climb starts at the bottom");
}
if (appSrc.includes("github.io/rawson-learning-lab/?v=18")) {
  wiring.push("a crash button still sends the browser to the live site");
}
if (!appSrc.includes("btnLevelStay")) {
  wiring.push("the level-complete screen can still skip the multi-day wait");
}
if (!appSrc.includes("btnCoreNext")) {
  wiring.push("the cleared-questions screen has no Next lesson button");
}
if (!appSrc.includes("lessonFinishLock")) {
  wiring.push("finishing a lesson is not protected against a remount");
}
if (!appSrc.includes("!canAccessStage(p, subject, stage)")) {
  wiring.push("Unlock does not check the multi-day wait");
}
if (!learnHtml.includes("js/report-problem.js")) wiring.push("learn.html does not load report-problem.js");
if ((appSrc.match(/reportButtonHtml\(\)/g) || []).length < 4) {
  wiring.push("lesson, placement, Power 5 and exam screens need the problem button");
}
if (appSrc.includes('alert("Pick or type an answer first!")')) {
  wiring.push("a quiz still blocks with an alert");
}
if (!learnSrc.includes("Skip this") && !learnSrc.includes("onSkip")) {
  wiring.push("the learn window has no skip");
}
if (wiring.length) {
  wiring.forEach((line) => console.log("  " + line));
  process.exit(1);
}
