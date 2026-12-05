import {
  CIRCLE,
  MODEL_LABEL,
  RETRY_TEXT,
  REVIEWS,
  WORD_BANK,
} from "./content.js";

const circleById = new Map(CIRCLE.map((item) => [item.id, item]));
const reviewById = new Map(REVIEWS.map((item) => [item.id, item]));

function blankItem() {
  return {
    wrongs: 0,
    correct: false,
    scored: false,
    revealed: false,
    blocked: false,
    placed: null,
  };
}

function stationItems(list) {
  const items = {};
  for (const spec of list) items[spec.id] = blankItem();
  return items;
}

export function createState() {
  return {
    teacherMode: false,
    teachSeen: false,
    ui: { pickedWord: null, selectedGap: null, notice: "" },
    circle: { submitted: false, items: stationItems(CIRCLE) },
    reviews: { submitted: false, items: stationItems(REVIEWS) },
  };
}

function canScore(state, station, item) {
  return !state.teacherMode && !station.submitted && !item.revealed && !item.blocked;
}

export function answerVisible(state, stationId, itemId) {
  const station = state[stationId];
  const item = station.items[itemId];
  return Boolean(state.teacherMode || station.submitted || item.revealed);
}

export function feedbackFor(state, stationId, itemId) {
  const station = state[stationId];
  const item = station.items[itemId];
  const spec = stationId === "circle" ? circleById.get(itemId) : reviewById.get(itemId);
  const messages = [];
  if (item.correct && item.scored) messages.push({ kind: "correct", text: "答對了" });
  else if (item.correct) messages.push({ kind: "unscored", text: "已填上（本題不計分）" });

  const showModel = answerVisible(state, stationId, itemId);
  if (!item.correct && item.wrongs === 1 && !showModel) {
    messages.push({ kind: "retry", text: RETRY_TEXT });
  }
  if (!item.scored && item.wrongs >= 2) {
    messages.push({ kind: "hint", text: spec.hint });
  }
  if (showModel) {
    messages.push({ kind: "model", label: MODEL_LABEL, text: spec.answer });
  }
  return messages;
}

export function chooseCircle(state, id, option) {
  const station = state.circle;
  if (station.submitted) return { ok: false, reason: "submitted" };
  const item = station.items[id];
  const spec = circleById.get(id);
  if (!item || !spec) return { ok: false, reason: "missing" };
  if (item.correct) return { ok: false, reason: "locked" };
  if (!spec.options.includes(option)) return { ok: false, reason: "invalid" };
  if (option === spec.answer) {
    item.correct = true;
    item.placed = option;
    item.scored = canScore(state, station, item);
    return { ok: true, correct: true, scored: item.scored };
  }
  item.wrongs += 1;
  item.placed = null;
  if (item.wrongs >= 3) item.revealed = true;
  return { ok: true, correct: false, wrongs: item.wrongs };
}

function wordInUse(state, word) {
  return Object.values(state.reviews.items).some((item) => item.placed === word);
}

export function placeReview(state, id, word) {
  const station = state.reviews;
  if (station.submitted) return { ok: false, reason: "submitted" };
  const item = station.items[id];
  const spec = reviewById.get(id);
  if (!item || !spec) return { ok: false, reason: "missing" };
  if (item.correct) return { ok: false, reason: "locked" };
  if (!WORD_BANK.some((entry) => entry.word === word)) return { ok: false, reason: "invalid" };
  if (wordInUse(state, word)) return { ok: false, reason: "duplicate" };
  if (word === spec.answer) {
    item.correct = true;
    item.placed = word;
    item.scored = canScore(state, station, item);
    return { ok: true, correct: true, scored: item.scored };
  }
  item.wrongs += 1;
  item.placed = null;
  if (item.wrongs >= 3) item.revealed = true;
  return { ok: true, correct: false, wrongs: item.wrongs };
}

export function remainingWords(state) {
  const used = new Set(
    Object.values(state.reviews.items)
      .map((item) => item.placed)
      .filter(Boolean),
  );
  return WORD_BANK.filter((entry) => !used.has(entry.word));
}

export function submitStation(state, stationId) {
  if (stationId !== "circle" && stationId !== "reviews") return;
  state[stationId].submitted = true;
  if (stationId === "reviews") {
    state.ui.pickedWord = null;
    state.ui.selectedGap = null;
  }
}

export function resetStation(state, stationId) {
  if (stationId !== "circle" && stationId !== "reviews") return;
  const fresh = createState();
  state[stationId] = fresh[stationId];
  if (state.teacherMode) {
    for (const item of Object.values(state[stationId].items)) item.blocked = true;
  }
  if (stationId === "reviews") {
    state.ui.pickedWord = null;
    state.ui.selectedGap = null;
    state.ui.notice = "";
  }
}

export function setTeacherMode(state, on) {
  state.teacherMode = Boolean(on);
  if (!state.teacherMode) return;
  for (const station of [state.circle, state.reviews]) {
    for (const item of Object.values(station.items)) {
      if (!item.scored) item.blocked = true;
    }
  }
}

export function markTeachSeen(state) {
  state.teachSeen = true;
}

export function scoreOf(state) {
  const count = (items) => Object.values(items).filter((item) => item.scored).length;
  const circle = count(state.circle.items);
  const reviews = count(state.reviews.items);
  return {
    circle,
    reviews,
    total: circle + reviews,
    circleMax: CIRCLE.length,
    reviewsMax: REVIEWS.length,
    totalMax: CIRCLE.length + REVIEWS.length,
  };
}

export function validateContent() {
  const errors = [];
  if (CIRCLE.length !== 14) errors.push("circle-count");
  if (REVIEWS.length !== 10) errors.push("review-count");
  const ids = CIRCLE.map((item) => item.id);
  if (new Set(ids).size !== ids.length) errors.push("circle-duplicate-id");
  for (const item of CIRCLE) {
    if (item.options.length !== 2) errors.push(`options-${item.id}`);
    if (!item.options.includes(item.answer)) errors.push(`answer-not-option-${item.id}`);
    if (!item.hint) errors.push(`hint-${item.id}`);
  }
  const answers = REVIEWS.map((item) => item.answer);
  if (new Set(answers).size !== answers.length) errors.push("review-duplicate-answer");
  const bank = WORD_BANK.map((entry) => entry.word);
  if (new Set(bank).size !== bank.length) errors.push("bank-duplicate");
  const sorted = (list) => list.slice().sort().join("|");
  if (sorted(bank) !== sorted(answers)) errors.push("bank-answer-mismatch");
  if (bank.includes("bored") || bank.includes("excited")) errors.push("bank-has-teaching-only-word");
  return errors;
}
