import fs from "node:fs";
import {
  CIRCLE,
  CIRCLE_GROUPS,
  MODEL_LABEL,
  RETRY_TEXT,
  REVIEW_PASSAGES,
  REVIEW_PROMPT,
  REVIEWS,
  SITE,
  STATIONS,
  TEACH,
  WORD_BANK,
  reviewPlainText,
} from "./content.js";
import {
  chooseCircle,
  createState,
  feedbackFor,
  placeReview,
  remainingWords,
  scoreOf,
  setTeacherMode,
  submitStation,
  validateContent,
} from "./logic.js";

let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`ok  ${message}`);
    return;
  }
  failed += 1;
  console.error(`FAIL  ${message}`);
}

const circleKey = {
  "1a": "amusing",
  "1b": "amused",
  "2a": "exciting",
  "2b": "excited",
  "3a": "frightening",
  "3b": "frightened",
  "4a": "disappointed",
  "4b": "disappointing",
  "5a": "boring",
  "5b": "bored",
  "6a": "surprising",
  "6b": "surprised",
  "7a": "amazing",
  "7b": "amazed",
};

const circleOptions = {
  "1a": ["amusing", "amused"],
  "1b": ["amused", "amusing"],
  "2a": ["exciting", "excited"],
  "2b": ["excited", "exciting"],
  "3a": ["frightening", "frightened"],
  "3b": ["frightened", "frightening"],
  "4a": ["disappointing", "disappointed"],
  "4b": ["disappointing", "disappointed"],
  "5a": ["boring", "bored"],
  "5b": ["boring", "bored"],
  "6a": ["surprised", "surprising"],
  "6b": ["surprised", "surprising"],
  "7a": ["amazed", "amazing"],
  "7b": ["amazed", "amazing"],
};

const circleHints = {
  "1a": "卡通片是引起感覺的事物，用 -ing。",
  "1b": "「我們」是感覺，用 -ed。",
  "2a": "遊戲是引起感覺的事物，用 -ing。",
  "2b": "Jack 的感覺，用 -ed。",
  "3a": "狗令別人害怕，用 -ing。",
  "3b": "Sally 的感覺，用 -ed。",
  "4a": "Ann 的感覺，用 -ed。",
  "4b": "成績引起感覺，用 -ing。",
  "5a": "故事引起感覺，用 -ing。",
  "5b": "「我們」的感覺，用 -ed。",
  "6a": "「這件事」引起感覺，用 -ing。",
  "6b": "「我」的感覺，用 -ed。",
  "7a": "特效引起感覺，用 -ing。",
  "7b": "「我們」的感覺，用 -ed。",
};

const reviewKey = {
  "1": "amusing",
  "2": "moving",
  "3": "boring",
  "4": "disappointed",
  "5": "amused",
  "6": "moved",
  "7": "surprised",
  "8": "amazing",
  "9": "amazed",
  "10": "disappointing",
};

const reviewHints = {
  "1": "看到 Buzz 講西班牙語就大笑，電影很有趣，用 -ing。",
  "2": "後文說看到 Woody 跟 Andy 道別時大哭，所以也令人感動，用 -ing。",
  "3": "幾乎睡着，電影沉悶，用 -ing。",
  "4": "「我」是忠實影迷卻對這套失望，感覺用 -ed。詞庫沒有 bored。",
  "5": "對白好笑，「我」的感覺，用 -ed。",
  "6": "看到角色捨命幫忙，令人感動，「我」的感覺，用 -ed。",
  "7": "猜不到下文、看得合不攏嘴，「我」的感覺，用 -ed。",
  "8": "特效引起感覺，用 -ing。詞庫的 amazing 用在這裏，所以第 1 題不能再用 amazing。",
  "9": "打鬥場面很逼真，「我」的感覺，用 -ed。（教學例子也有相似句子。）",
  "10": "情節不如第一集，引起失望的是情節，用 -ing。",
};

const bankWords = [
  "amazed",
  "amused",
  "disappointed",
  "moved",
  "surprised",
  "amazing",
  "amusing",
  "boring",
  "disappointing",
  "moving",
];

const paragraphs = {
  Candy:
    "I watched Toy Story 3 yesterday on DVD. It was really amusing. I burst into laughter when I heard Buzz speak Spanish! It was moving too. When I watched Woody wave goodbye to Andy at the end, I cried and cried!",
  Ron: "This film was boring. I almost fell asleep. I am a great fan of Marvel films but I was disappointed with this one.",
  Grace:
    "This film is all about emotions. I was amused because the dialogue was funny but I was also moved when I saw Bing Bong give up his life to help Joy. A wonderful film!",
  Sally:
    "The plot was so good! I couldn’t guess what was going to happen next — I was surprised and I watched open-mouthed. Also, the special effects were amazing.",
  Paul: "I was amazed because the fight scenes looked very real, but the plot was disappointing. It wasn’t as good as the first film.",
};

assert(SITE.title === "Peter · -ed and -ing adjectives", "site title");
assert(SITE.subtitle === "How we feel, and what gives us these feelings", "subtitle");
assert(SITE.motto === "Choose carefully. Use each word once!", "motto");
assert(SITE.overview === "三關：認識形容詞、圈出正確形容詞、影評填空", "overview");
assert(SITE.publicName === "Peter", "public name is Peter");
assert(STATIONS.map((station) => station.id).join() === "teach,circle,reviews", "station ids");
assert(STATIONS.map((station) => station.color).join() === "#0b5cab,#0e8f7a,#6c4ed4", "station colours");
assert(MODEL_LABEL === "範例／教師用", "model label");
assert(RETRY_TEXT === "再試一次", "retry text");
assert(validateContent().length === 0, `content validation: ${validateContent().join(",") || "clean"}`);

assert(CIRCLE.length === 14, "14 circle items");
for (const item of CIRCLE) {
  assert(item.answer === circleKey[item.id], `circle ${item.id} ${item.answer}`);
  assert(item.options.join("/") === circleOptions[item.id].join("/"), `circle ${item.id} option order`);
  assert(item.hint === circleHints[item.id], `circle ${item.id} hint`);
}

assert(REVIEWS.length === 10, "10 review gaps");
for (const item of REVIEWS) {
  assert(item.answer === reviewKey[item.id], `review ${item.id} ${item.answer}`);
  assert(item.hint === reviewHints[item.id], `review ${item.id} hint`);
}

assert(WORD_BANK.map((entry) => entry.word).join(",") === bankWords.join(","), "word bank order and membership");
const answerWords = REVIEWS.map((item) => item.answer);
assert(new Set(answerWords).size === 10, "review answers are unique");
assert(answerWords.slice().sort().join("|") === bankWords.slice().sort().join("|"), "answers use each bank word once");
assert(!bankWords.includes("bored"), "bored stays out of the bank");
assert(!bankWords.includes("excited"), "excited stays out of the bank");
assert(TEACH.table.length === 10, "teach table has 10 pairs");
assert(TEACH.examples.length === 3, "three teach examples");
assert(TEACH.examples[1].speak === "I was amazed because the fight scenes looked very real.", "teach example 2");
assert(TEACH.examples[2].speak === "The film was really amusing.", "teach example 3");

const prompt = REVIEW_PROMPT.map((part) => part.text).join("");
assert(
  prompt === "Film Club members have posted their opinions of some films on the club’s website. Complete their writing. Use each word once only.",
  "review prompt",
);

for (const passage of REVIEW_PASSAGES) {
  const text = reviewPlainText(passage, (id) => reviewKey[id]);
  assert(text === paragraphs[passage.speaker], `${passage.speaker} paragraph`);
}

const scored = createState();
for (const item of CIRCLE) {
  const result = chooseCircle(scored, item.id, item.answer);
  assert(result.scored === true, `score circle ${item.id}`);
}
for (const item of REVIEWS) {
  const result = placeReview(scored, item.id, item.answer);
  assert(result.scored === true, `score review ${item.id}`);
}
const score = scoreOf(scored);
assert(score.circle === 14 && score.reviews === 10 && score.total === 24, "simulation scores 24/24");
assert(remainingWords(scored).length === 0, "bank empty after the 10 answers");
assert(placeReview(scored, "1", "amusing").reason === "locked", "correct gap stays locked");

const reuse = createState();
assert(placeReview(reuse, "1", "amusing").scored === true, "gap 1 accepts amusing");
assert(placeReview(reuse, "3", "amusing").reason === "duplicate", "amusing cannot fill a second gap");
assert(reuse.reviews.items["3"].wrongs === 0 && reuse.reviews.items["3"].placed === null, "duplicate does not count as a wrong try");
assert(!remainingWords(reuse).some((entry) => entry.word === "amusing"), "used amusing leaves the bank");
assert(remainingWords(reuse).some((entry) => entry.word === "boring"), "unused boring stays in the bank");

const wrongWord = createState();
placeReview(wrongWord, "1", "boring");
assert(wrongWord.reviews.items["1"].wrongs === 1 && wrongWord.reviews.items["1"].placed === null, "wrong word does not stay in the gap");
assert(remainingWords(wrongWord).length === 10, "wrong word returns to the bank");

const ladder = createState();
chooseCircle(ladder, "1a", "amused");
assert(
  JSON.stringify(feedbackFor(ladder, "circle", "1a")) === JSON.stringify([{ kind: "retry", text: "再試一次" }]),
  "first wrong shows only 再試一次",
);
chooseCircle(ladder, "1a", "amused");
const second = feedbackFor(ladder, "circle", "1a");
assert(second.length === 1 && second[0].kind === "hint" && second[0].text === circleHints["1a"], "second wrong shows the hint");
assert(!JSON.stringify(second).includes(MODEL_LABEL), "second wrong hides the model answer");
chooseCircle(ladder, "1a", "amused");
const third = feedbackFor(ladder, "circle", "1a");
assert(
  third.some((message) => message.kind === "model" && message.label === MODEL_LABEL && message.text === "amusing"),
  "third wrong shows 範例／教師用 amusing",
);
chooseCircle(ladder, "1a", "amusing");
assert(ladder.circle.items["1a"].correct === true && ladder.circle.items["1a"].scored === false, "answer after reveal does not score");

const stillScores = createState();
chooseCircle(stillScores, "2a", "excited");
chooseCircle(stillScores, "2a", "excited");
chooseCircle(stillScores, "2a", "exciting");
assert(stillScores.circle.items["2a"].scored === true, "correct on the third try still scores");

const teacher = createState();
chooseCircle(teacher, "1a", "amusing");
setTeacherMode(teacher, true);
assert(
  feedbackFor(teacher, "circle", "3a").some((message) => message.kind === "model" && message.text === "frightening"),
  "teacher mode shows an untouched answer",
);
chooseCircle(teacher, "1b", "amused");
setTeacherMode(teacher, false);
chooseCircle(teacher, "2a", "exciting");
assert(scoreOf(teacher).circle === 1, "teacher mode blocks later scores and keeps earlier ones");
assert(
  !feedbackFor(teacher, "circle", "3a").some((message) => message.kind === "model"),
  "closing teacher mode hides answers that were not submitted",
);

const submitted = createState();
submitStation(submitted, "reviews");
assert(placeReview(submitted, "1", "amusing").reason === "submitted", "submit locks the station");
assert(
  feedbackFor(submitted, "reviews", "4").some((message) => message.kind === "model" && message.text === "disappointed"),
  "submit reveals review answers",
);

const html = fs.readFileSync(new URL("./index.html", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("./styles.css", import.meta.url), "utf8");
const readme = fs.readFileSync(new URL("./README.md", import.meta.url), "utf8");
assert(html.includes("<title>Peter · -ed and -ing adjectives</title>"), "document title");
assert(html.includes("Peter · -ed and -ing adjectives"), "visible title");
assert(!/\s(?:src|href)="\//.test(html), "index uses relative paths");
assert(css.includes("#0b5cab") && css.includes("#0e8f7a") && css.includes("#6c4ed4"), "css station colours");
assert(readme.includes("https://tradingservant.github.io/Peter-Adjectives-ed-ing/"), "readme pages url");
assert(readme.includes("尚未開啟"), "readme says Pages is not enabled yet");

const siteFiles = ["index.html", "app.js", "content.js", "logic.js", "styles.css", "sw.js", "manifest.webmanifest"];
for (const file of siteFiles) {
  const text = fs.readFileSync(new URL(`./${file}`, import.meta.url), "utf8");
  assert(!/localStorage|sessionStorage|indexedDB/.test(text), `${file} does not store pupil data`);
  assert(!/https?:\/\//.test(text), `${file} has no external url`);
  assert(!text.includes("學號"), `${file} has no student-number label`);
}

const specPath = process.env.SPEC_PATH;
if (specPath && fs.existsSync(specPath)) {
  const spec = fs.readFileSync(specPath, "utf8");
  for (const item of CIRCLE) {
    assert(spec.includes(item.hint), `spec contains circle hint ${item.id}`);
    assert(spec.includes(item.answer), `spec contains circle answer ${item.id}`);
  }
  for (const item of REVIEWS) {
    assert(spec.includes(item.hint), `spec contains review hint ${item.id}`);
  }
  assert(spec.includes("Complete their writing"), "spec reconstruction of Complete is followed");
  assert(spec.includes("fight scenes looked very real"), "spec example 2 is followed");
  assert(spec.includes("The film was really **amusing**."), "spec example 3 is followed");
}

const flow = CIRCLE_GROUPS.find((group) => group.id === "4");
const flowText = flow.items
  .map((item) => `${item.lead ? `${item.lead} ` : ""}${item.answer}${/^[,.!?]/.test(item.trail) ? "" : " "}${item.trail}`)
  .join(" ");
assert(flowText === "Ann is disappointed because her exam results are disappointing.", "items 4a and 4b read as one sentence");

console.log("");
console.log("Checklist: 14 circle + 10 review = 24");
for (const item of CIRCLE) console.log(`circle ${item.id}  ${item.answer}`);
for (const item of REVIEWS) console.log(`review ${item.id}  ${item.answer}`);
console.log(`bank once each: ${bankWords.join(", ")}`);
console.log(failed === 0 ? "ALL CHECKS PASSED" : `${failed} CHECKS FAILED`);
process.exit(failed === 0 ? 0 : 1);
