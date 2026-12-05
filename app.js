import {
  BANK_GROUPS,
  CIRCLE_GROUPS,
  MODEL_LABEL,
  REVIEW_PASSAGES,
  REVIEW_PROMPT,
  SITE,
  STATIONS,
  TEACH,
} from "./content.js";
import {
  answerVisible,
  chooseCircle,
  createState,
  feedbackFor,
  markTeachSeen,
  placeReview,
  remainingWords,
  resetStation,
  scoreOf,
  setTeacherMode,
  submitStation,
  validateContent,
} from "./logic.js";

const state = createState();
let lastRoute = "";
let booted = false;

function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

function currentRoute() {
  const name = location.hash.replace(/^#\/?/, "");
  if (name === "teach" || name === "circle" || name === "reviews") return name;
  return "home";
}

function stationMeta(id) {
  return STATIONS.find((station) => station.id === id);
}

function announce(text) {
  const live = document.getElementById("live");
  if (!live) return;
  live.textContent = "";
  window.setTimeout(() => {
    live.textContent = text;
  }, 30);
}

function feedbackPlain(messages) {
  return messages
    .map((message) => {
      if (message.kind === "model") return `${message.label} ${message.text}`;
      if (message.kind === "hint") return `提示 ${message.text}`;
      return message.text;
    })
    .join("。");
}

function confirmAction(text) {
  const dialog = document.getElementById("confirm");
  dialog.querySelector("#confirm-text").textContent = text;
  if (!dialog.open) dialog.showModal();
  const cancel = dialog.querySelector("[value='cancel']");
  cancel.focus();
  return new Promise((resolve) => {
    dialog.addEventListener(
      "close",
      () => resolve(dialog.returnValue === "ok"),
      { once: true },
    );
  });
}

function renderParts(parts) {
  return parts
    .map((part) => {
      const className = part.strong ? " class=\"em\"" : "";
      return `<span${className}>${esc(part.text)}</span>`;
    })
    .join("");
}

function renderFeedback(id, messages, prefix) {
  if (!messages.length) return `<p class="feedback" id="fb-${esc(id)}"></p>`;
  const body = messages
    .map((message) => {
      if (message.kind === "model") {
        return `<span class="msg msg-model"><span class="tag">${esc(message.label)}</span> <span lang="en">${esc(message.text)}</span></span>`;
      }
      if (message.kind === "hint") {
        return `<span class="msg msg-hint"><span class="tag">提示</span> ${esc(message.text)}</span>`;
      }
      if (message.kind === "retry") return `<span class="msg msg-retry">${esc(message.text)}</span>`;
      if (message.kind === "correct") return `<span class="msg msg-correct">${esc(message.text)}</span>`;
      return `<span class="msg msg-unscored">${esc(message.text)}</span>`;
    })
    .join("");
  return `<p class="feedback" id="fb-${esc(id)}"><span class="fb-id">${esc(prefix)}</span>${body}</p>`;
}

function renderChoice(item) {
  const record = state.circle.items[item.id];
  const showAnswer = answerVisible(state, "circle", item.id);
  const locked = record.correct || state.circle.submitted;
  const buttons = item.options
    .map((option) => {
      const classes = ["option"];
      if (record.correct && record.placed === option) classes.push(record.scored ? "is-correct" : "is-unscored");
      else if (record.correct || state.circle.submitted) classes.push("is-idle");
      if (showAnswer && option === item.answer) classes.push("is-key");
      const disabled = locked ? " disabled" : "";
      return `<button type="button" class="${classes.join(" ")}" data-action="choose" data-id="${esc(item.id)}" data-option="${esc(option)}" aria-describedby="fb-${esc(item.id)}"${disabled}>${esc(option)}</button>`;
    })
    .join("<span class=\"slash\" aria-hidden=\"true\">/</span>");
  return `<span class="choice" role="group" aria-label="題目 ${esc(item.id)}"><span class="qid">${esc(item.id)}</span><span class="paren" aria-hidden="true">(</span>${buttons}<span class="paren" aria-hidden="true">)</span></span>`;
}

function sentenceBits(item) {
  let html = "";
  if (item.lead) html += `<span>${esc(item.lead)}</span> `;
  html += renderChoice(item);
  if (item.trail) {
    const glue = /^[,.!?]/.test(item.trail) ? "" : " ";
    html += `${glue}<span>${esc(item.trail)}</span>`;
  }
  return html;
}

function renderCircleGroup(group) {
  let body;
  if (group.layout === "flow") {
    const feedback = group.items
      .map((item) => renderFeedback(item.id, feedbackFor(state, "circle", item.id), item.id))
      .join("");
    body = `<p class="sentence" lang="en">${group.items.map((item) => sentenceBits(item)).join(" ")}</p>${feedback}`;
  } else {
    body = group.items
      .map(
        (item) =>
          `<p class="sentence" lang="en">${sentenceBits(item)}</p>${renderFeedback(item.id, feedbackFor(state, "circle", item.id), item.id)}`,
      )
      .join("");
  }
  return `<article class="q-card">${body}</article>`;
}

function renderGap(id) {
  const record = state.reviews.items[id];
  if (record.correct) {
    const kind = record.scored ? "is-correct" : "is-unscored";
    return `<span class="gap is-filled ${kind}" lang="en">${esc(record.placed)}</span>`;
  }
  const selected = state.ui.selectedGap === id ? " is-selected" : "";
  const disabled = state.reviews.submitted ? " disabled" : "";
  return `<button type="button" class="gap${selected}" data-action="select-gap" data-id="${esc(id)}" aria-pressed="${state.ui.selectedGap === id ? "true" : "false"}" aria-describedby="fb-${esc(id)}" aria-label="第 ${esc(id)} 空"${disabled}>${esc(id)}</button>`;
}

function renderSegments(segments) {
  const pieces = segments.map((segment) => ({ ...segment }));
  let html = "";
  for (let index = 0; index < pieces.length; index += 1) {
    const segment = pieces[index];
    if (segment.type === "gap") {
      const next = pieces[index + 1];
      const match = next && next.type === "text" ? /^[,.!?]+/.exec(next.text) : null;
      if (match) {
        next.text = next.text.slice(match[0].length);
        html += `<span class="keep">${renderGap(segment.id)}${esc(match[0])}</span>`;
      } else {
        html += renderGap(segment.id);
      }
      continue;
    }
    if (!segment.text) continue;
    if (segment.type === "film") html += `<span class="film">${esc(segment.text)}</span>`;
    else html += esc(segment.text);
  }
  return html;
}

function renderPassage(passage) {
  const sentence = renderSegments(passage.segments);
  const spoken = passage.segments
    .map((segment) => (segment.type === "gap" ? state.reviews.items[segment.id].placed || "blank" : segment.text))
    .join("");
  const feedback = passage.segments
    .filter((segment) => segment.type === "gap")
    .map((segment) => renderFeedback(segment.id, feedbackFor(state, "reviews", segment.id), `第 ${segment.id} 空`))
    .join("");
  return `<article class="passage">
    <div class="passage-head">
      <h3 lang="en">${esc(passage.speaker)} says: ${esc(passage.film)}</h3>
      <button type="button" class="quiet" data-action="speak" data-lang="en-GB" data-speak="${esc(spoken)}">朗讀英文</button>
    </div>
    <p class="sentence" lang="en">${sentence}</p>
    ${feedback}
  </article>`;
}

function renderWordBank() {
  const left = remainingWords(state);
  const status = bankStatusText(left.length);
  const groups = BANK_GROUPS.map((group) => {
    const words = left.filter((entry) => entry.form === group.form);
    const chips = words.length
      ? words
          .map((entry) => {
            const picked = state.ui.pickedWord === entry.word;
            return `<button type="button" class="chip${picked ? " is-picked" : ""}" data-action="pick-word" data-word="${esc(entry.word)}" aria-pressed="${picked ? "true" : "false"}" lang="en"${state.reviews.submitted ? " disabled" : ""}>${esc(entry.word)}</button>`;
          })
          .join("")
      : `<p class="bank-empty">已用完</p>`;
    return `<div class="bank-group"><p class="bank-label">${esc(group.label)}</p><div class="chips">${chips}</div></div>`;
  }).join("");
  return `<aside class="word-bank" id="word-bank">
    <h3>詞庫</h3>
    <p class="bank-status">${esc(status)}</p>
    ${groups}
  </aside>`;
}

function bankStatusText(left) {
  if (state.ui.notice) return state.ui.notice;
  if (state.reviews.submitted) return "已提交。詞庫不能再改。";
  if (state.ui.pickedWord) return `已選 ${state.ui.pickedWord}。再點一個空格。`;
  if (state.ui.selectedGap) return `已選第 ${state.ui.selectedGap} 空。再點一個詞。`;
  if (left === 0) return "詞庫已用完。";
  return `先點詞語，再點空格。剩餘 ${left} 個，每個只用一次。`;
}

function ladderNote() {
  return `<p class="ladder">答錯時：第 1 次只顯示「再試一次」，第 2 次顯示提示，第 3 次才顯示答案。自己選對才計分。</p>`;
}

function blockedNote(stationId) {
  if (state.teacherMode) return "";
  const paused = Object.values(state[stationId].items).some((item) => item.blocked && !item.scored);
  if (!paused) return "";
  return `<p class="ladder">這次開過教師模式，尚未計分的題目再答也不計分。按「再練本關」可以重新計分。</p>`;
}

function actionBar(stationId, label) {
  const submitted = state[stationId].submitted;
  return `<div class="action-bar">
    <p class="tally">${label}</p>
    <button type="button" class="primary" data-action="submit" data-station="${esc(stationId)}"${submitted ? " disabled" : ""}>${submitted ? "已提交" : "提交本關"}</button>
    <button type="button" data-action="reset" data-station="${esc(stationId)}">再練本關</button>
  </div>`;
}

function backLink() {
  return `<p class="back"><a href="#/">返回三關</a></p>`;
}

function stationHead(station) {
  const extra = station.eyebrow ? ` · ${station.eyebrow}` : "";
  const scoring = station.scored ? `${extra} · ${station.total} 題` : " · 不計分";
  return `${backLink()}
    <header class="station-head station-${esc(station.id)}">
      <p class="eyebrow">${esc(station.step)}${esc(scoring)}</p>
      <h2>${esc(station.zh)}</h2>
      <p class="station-en" lang="en">${esc(station.en)}</p>
      <p class="blurb">${esc(station.blurb)}</p>
      <p class="help">${esc(station.help)}</p>
    </header>`;
}

function renderHome() {
  const score = scoreOf(state);
  const cards = STATIONS.map((station, index) => {
    let status;
    if (station.id === "teach") status = state.teachSeen ? "不計分 · 已讀完" : "不計分 · 尚未讀完";
    else if (station.id === "circle") {
      status = `${state.circle.submitted ? "已提交 · " : ""}計分 ${score.circle} / ${score.circleMax}`;
    } else {
      status = `${state.reviews.submitted ? "已提交 · " : ""}計分 ${score.reviews} / ${score.reviewsMax}`;
    }
    return `<a class="card station-${esc(station.id)}" href="#/${esc(station.id)}">
      <span class="step">${index + 1}</span>
      <span class="card-body">
        <span class="card-zh">${esc(station.zh)}</span>
        <span class="card-en" lang="en">${esc(station.en)}</span>
        <span class="card-blurb">${esc(station.blurb)}</span>
        <span class="card-status">${esc(status)}</span>
      </span>
    </a>`;
  }).join("");
  return `<section class="home">
    <p class="overview">${esc(SITE.overview)}</p>
    <div class="cards">${cards}</div>
  </section>`;
}

function renderTeach() {
  const station = stationMeta("teach");
  const rules = TEACH.rules
    .map((parts) => `<li>${renderParts(parts)}</li>`)
    .join("");
  const ruleSpeech = TEACH.rules
    .map((parts) => parts.map((part) => part.text).join(""))
    .join("");
  const examples = TEACH.examples
    .map((example, index) => {
      const sentence = example.parts
        .map((part) => {
          if (!part.mark) return esc(part.text);
          return `<strong class="mark-${esc(part.mark)}" lang="en">${esc(part.text)}</strong>`;
        })
        .join("");
      return `<li>
        <p class="sentence" lang="en">${sentence}</p>
        <p class="example-note">${esc(example.note)}</p>
        <button type="button" class="quiet" data-action="speak" data-lang="en-GB" data-speak="${esc(example.speak)}">朗讀例子 ${index + 1}</button>
      </li>`;
    })
    .join("");
  const rows = TEACH.table
    .map(
      ([ed, ing]) =>
        `<tr><td lang="en">${esc(ed)}</td><td lang="en">${esc(ing)}</td></tr>`,
    )
    .join("");
  const tableSpeech = TEACH.table.map(([ed, ing]) => `${ed}, ${ing}`).join(". ");
  const seen = state.teachSeen
    ? `<p class="seen">已讀完。可以進入下一關。</p><p class="back"><a class="button-link" href="#/circle">去圈出正確形容詞</a></p>`
    : `<button type="button" class="primary" data-action="seen-teach">我讀完了</button>`;
  return `<article class="station station-teach reading">
    ${stationHead(station)}
    <section>
      <div class="section-head">
        <h3>規則</h3>
        <button type="button" class="quiet" data-action="speak" data-lang="zh-HK" data-speak="${esc(ruleSpeech)}">朗讀規則</button>
      </div>
      <ul class="rules">${rules}</ul>
    </section>
    <section>
      <h3>例子</h3>
      <ol class="examples">${examples}</ol>
    </section>
    <section>
      <div class="section-head">
        <h3>詞表</h3>
        <button type="button" class="quiet" data-action="speak" data-lang="en-GB" data-speak="${esc(tableSpeech)}">朗讀詞表</button>
      </div>
      <table class="word-table">
        <caption>詞表供對照。第三關的詞庫只用其中 10 個詞。</caption>
        <thead>
          <tr>
            <th scope="col">-ed adjectives（感覺）</th>
            <th scope="col">-ing adjectives（引起感覺的人或事物）</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </section>
    <div class="action-bar">${seen}</div>
  </article>`;
}

function renderCircle() {
  const station = stationMeta("circle");
  const score = scoreOf(state);
  const tally = `計分 ${score.circle} / ${score.circleMax}`;
  return `<article class="station station-circle reading">
    ${stationHead(station)}
    <p class="ui-note">點選括號裏的一個詞，不用畫圈。</p>
    ${ladderNote()}
    ${blockedNote("circle")}
    ${actionBar("circle", tally)}
    ${CIRCLE_GROUPS.map((group) => renderCircleGroup(group)).join("")}
    ${actionBar("circle", tally)}
  </article>`;
}

function renderReviews() {
  const station = stationMeta("reviews");
  const score = scoreOf(state);
  const tally = `計分 ${score.reviews} / ${score.reviewsMax}`;
  const prompt = renderParts(REVIEW_PROMPT);
  return `<article class="station station-reviews">
    ${stationHead(station)}
    <blockquote class="prompt" lang="en">${prompt}</blockquote>
    ${ladderNote()}
    ${blockedNote("reviews")}
    <div class="reviews-layout">
      ${renderWordBank()}
      <div class="passages">
        ${actionBar("reviews", tally)}
        ${REVIEW_PASSAGES.map((passage) => renderPassage(passage)).join("")}
        <p class="back"><a href="#word-bank">回到詞庫</a></p>
        ${actionBar("reviews", tally)}
      </div>
    </div>
  </article>`;
}

function paintChrome() {
  const score = scoreOf(state);
  const routeName = currentRoute();
  document.body.dataset.view = routeName;
  document.getElementById("score").textContent = `計分 ${score.total} / ${score.totalMax}`;
  const toggle = document.getElementById("teacher-toggle");
  toggle.textContent = state.teacherMode ? "關閉教師模式" : "教師模式";
  toggle.setAttribute("aria-pressed", state.teacherMode ? "true" : "false");
  document.getElementById("teacher-banner").hidden = !state.teacherMode;
  const station = stationMeta(routeName);
  document.title = station ? `${station.zh} · ${SITE.title}` : SITE.title;
}

function render() {
  try {
    renderView();
  } catch (error) {
    console.error(error);
    document.getElementById("app").textContent = "這一關暫時顯示不到。請返回三關再試。";
  }
}

function renderView() {
  const routeName = currentRoute();
  const routeChanged = routeName !== lastRoute;
  lastRoute = routeName;
  const root = document.getElementById("app");
  if (routeName === "teach") root.innerHTML = renderTeach();
  else if (routeName === "circle") root.innerHTML = renderCircle();
  else if (routeName === "reviews") root.innerHTML = renderReviews();
  else root.innerHTML = renderHome();
  paintChrome();
  if (state.ui.scrollTo) {
    document.getElementById(state.ui.scrollTo)?.scrollIntoView({ block: "nearest" });
    state.ui.scrollTo = "";
  }
  if (booted && routeChanged) {
    const heading = root.querySelector("h2") || root.querySelector(".overview");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus();
    }
  }
  booted = true;
}

function applyPlace(gapId, word) {
  const result = placeReview(state, gapId, word);
  if (!result.ok && result.reason === "duplicate") {
    state.ui.notice = "這個詞已經用過，每個詞只能用一次。";
    announce(state.ui.notice);
    render();
    return;
  }
  if (!result.ok) return;
  state.ui.notice = "";
  state.ui.pickedWord = null;
  if (result.correct) state.ui.selectedGap = null;
  announce(feedbackPlain(feedbackFor(state, "reviews", gapId)));
  state.ui.scrollTo = `fb-${gapId}`;
  render();
}

function speak(text, lang) {
  if (!("speechSynthesis" in window)) {
    announce("這部裝置未能朗讀。請自己讀出來。");
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  const voices = window.speechSynthesis.getVoices();
  const match =
    voices.find((voice) => voice.lang === lang) ||
    voices.find((voice) => voice.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
  if (match) utterance.voice = match;
  window.speechSynthesis.speak(utterance);
}

async function onClick(event) {
  const el = event.target.closest("[data-action]");
  if (!el || el.disabled) return;
  if (document.getElementById("confirm").open) return;
  const action = el.dataset.action;
  if (action === "choose") {
    const result = chooseCircle(state, el.dataset.id, el.dataset.option);
    if (!result.ok) return;
    announce(feedbackPlain(feedbackFor(state, "circle", el.dataset.id)));
    state.ui.scrollTo = `fb-${el.dataset.id}`;
    render();
    return;
  }
  if (action === "pick-word") {
    const word = el.dataset.word;
    if (state.reviews.submitted) return;
    if (!remainingWords(state).some((entry) => entry.word === word)) {
      state.ui.notice = "這個詞已經用過，每個詞只能用一次。";
      announce(state.ui.notice);
      render();
      return;
    }
    if (state.ui.selectedGap) {
      applyPlace(state.ui.selectedGap, word);
      return;
    }
    state.ui.pickedWord = state.ui.pickedWord === word ? null : word;
    state.ui.notice = "";
    announce(state.ui.pickedWord ? `已選 ${word}。再點一個空格。` : "已取消選詞。");
    render();
    return;
  }
  if (action === "select-gap") {
    const id = el.dataset.id;
    if (state.reviews.submitted || state.reviews.items[id].correct) return;
    if (state.ui.pickedWord) {
      applyPlace(id, state.ui.pickedWord);
      return;
    }
    state.ui.selectedGap = state.ui.selectedGap === id ? null : id;
    state.ui.notice = "";
    announce(state.ui.selectedGap ? `已選第 ${id} 空。再點一個詞。` : "已取消選空。");
    render();
    return;
  }
  if (action === "speak") {
    speak(el.dataset.speak, el.dataset.lang || "en-GB");
    return;
  }
  if (action === "seen-teach") {
    markTeachSeen(state);
    announce("已讀完認識形容詞。");
    render();
    return;
  }
  if (action === "submit") {
    const stationId = el.dataset.station;
    const score = scoreOf(state);
    const done = stationId === "circle" ? score.circle : score.reviews;
    const max = stationId === "circle" ? score.circleMax : score.reviewsMax;
    const ok = await confirmAction(
      `現在計分 ${done} / ${max}。提交後會顯示全部${MODEL_LABEL}答案，不能再改。確定提交？`,
    );
    if (!ok) return;
    submitStation(state, stationId);
    announce(`已提交。計分 ${stationId === "circle" ? scoreOf(state).circle : scoreOf(state).reviews}。${MODEL_LABEL}答案已顯示。`);
    render();
    return;
  }
  if (action === "reset") {
    const ok = await confirmAction("再練會清掉本關現在的分數和作答。確定再練？");
    if (!ok) return;
    resetStation(state, el.dataset.station);
    announce("已重設本關。");
    render();
    return;
  }
  if (action === "teacher") {
    if (state.teacherMode) {
      setTeacherMode(state, false);
      announce("已關閉教師模式。");
      render();
      return;
    }
    const ok = await confirmAction(
      `開啟教師模式會顯示全部${MODEL_LABEL}答案。尚未計分的題目，之後再答也不計分。已得到的分數會保留。確定開啟？`,
    );
    if (!ok) return;
    setTeacherMode(state, true);
    announce(`教師模式已開啟。${MODEL_LABEL}答案已顯示。`);
    render();
  }
}

function boot() {
  const problems = validateContent();
  if (problems.length) {
    console.error(problems);
    document.getElementById("app").textContent = "這個練習暫時開不起來。請重新整理。";
    return;
  }
  document.body.addEventListener("click", (event) => {
    onClick(event);
  });
  window.addEventListener("hashchange", () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    render();
  });
  if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
  render();
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
}

boot();
