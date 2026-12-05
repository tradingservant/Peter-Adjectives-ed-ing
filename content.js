// Pupil-facing copy and the teacher answer key.
// Follow the EdK content specification. Do not replace answers.
// Teach examples 2 and 3, the reviews line "Complete their writing",
// and the bank word "amazed" are the spec's reconstructions from a
// cropped page. This file keeps those reconstructions as written.

export const MODEL_LABEL = "範例／教師用";
export const RETRY_TEXT = "再試一次";

export const SITE = {
  title: "Peter · -ed and -ing adjectives",
  subtitle: "How we feel, and what gives us these feelings",
  motto: "Choose carefully. Use each word once!",
  overview: "三關：認識形容詞、圈出正確形容詞、影評填空",
  publicName: "Peter",
};

export const STATIONS = [
  {
    id: "teach",
    step: "第一關",
    zh: "認識形容詞",
    en: "-ed and -ing adjectives",
    blurb: "分清感覺，以及引起感覺的人或事物",
    help: "先讀規則和例子，再看詞表。本關不用作答。",
    color: "#0b5cab",
    scored: false,
  },
  {
    id: "circle",
    step: "第二關",
    zh: "圈出正確形容詞",
    en: "Circle the correct adjectives",
    blurb: "每句選正確的 -ed 或 -ing 形容詞",
    help: "想想：這是「感覺」，還是「引起感覺的人或事物」？",
    color: "#0e8f7a",
    scored: true,
    total: 14,
    eyebrow: "A25 Practice A",
  },
  {
    id: "reviews",
    step: "第三關",
    zh: "影評填空",
    en: "Film review gaps",
    blurb: "電影俱樂部網站留言；每個詞只用一次",
    help: "先看詞庫。-ed 形容感覺，-ing 形容電影或情節。每個詞只能用一次。",
    color: "#6c4ed4",
    scored: true,
    total: 10,
    eyebrow: "Members’ Corner",
  },
];

export const TEACH = {
  rules: [
    [
      { text: "我們用 " },
      { text: "-ed adjectives", strong: true },
      { text: " 形容自己或別人的" },
      { text: "感覺", strong: true },
      { text: "（how we feel）。" },
    ],
    [
      { text: "我們用 " },
      { text: "-ing adjectives", strong: true },
      { text: " 形容" },
      { text: "引起這些感覺的人或事物", strong: true },
      { text: "（someone or something that gives us these feelings）。" },
    ],
  ],
  examples: [
    {
      speak: "The book is interesting. The children are interested.",
      note: "（書是引起感覺的事物 → -ing；孩子的感覺 → -ed）",
      parts: [
        { text: "The book is " },
        { text: "interesting", mark: "ing" },
        { text: ". The children are " },
        { text: "interested", mark: "ed" },
        { text: "." },
      ],
    },
    {
      speak: "I was amazed because the fight scenes looked very real.",
      note: "（我的感覺 → -ed）",
      parts: [
        { text: "I was " },
        { text: "amazed", mark: "ed" },
        { text: " because the fight scenes looked very real." },
      ],
    },
    {
      speak: "The film was really amusing.",
      note: "（電影引起感覺 → -ing）",
      parts: [
        { text: "The film was really " },
        { text: "amusing", mark: "ing" },
        { text: "." },
      ],
    },
  ],
  table: [
    ["amazed", "amazing"],
    ["amused", "amusing"],
    ["bored", "boring"],
    ["disappointed", "disappointing"],
    ["excited", "exciting"],
    ["frightened", "frightening"],
    ["interested", "interesting"],
    ["moved", "moving"],
    ["surprised", "surprising"],
    ["touched", "touching"],
  ],
};

export const CIRCLE_GROUPS = [
  {
    id: "1",
    layout: "stack",
    items: [
      {
        id: "1a",
        lead: "The cartoon is",
        trail: ".",
        options: ["amusing", "amused"],
        answer: "amusing",
        hint: "卡通片是引起感覺的事物，用 -ing。",
      },
      {
        id: "1b",
        lead: "My brother and I are",
        trail: ".",
        options: ["amused", "amusing"],
        answer: "amused",
        hint: "「我們」是感覺，用 -ed。",
      },
    ],
  },
  {
    id: "2",
    layout: "stack",
    items: [
      {
        id: "2a",
        lead: "The computer game is",
        trail: ".",
        options: ["exciting", "excited"],
        answer: "exciting",
        hint: "遊戲是引起感覺的事物，用 -ing。",
      },
      {
        id: "2b",
        lead: "Jack is",
        trail: ".",
        options: ["excited", "exciting"],
        answer: "excited",
        hint: "Jack 的感覺，用 -ed。",
      },
    ],
  },
  {
    id: "3",
    layout: "stack",
    items: [
      {
        id: "3a",
        lead: "The dog is",
        trail: ".",
        options: ["frightening", "frightened"],
        answer: "frightening",
        hint: "狗令別人害怕，用 -ing。",
      },
      {
        id: "3b",
        lead: "Sally is",
        trail: ".",
        options: ["frightened", "frightening"],
        answer: "frightened",
        hint: "Sally 的感覺，用 -ed。",
      },
    ],
  },
  {
    id: "4",
    layout: "flow",
    items: [
      {
        id: "4a",
        lead: "Ann is",
        trail: "because her exam results are",
        options: ["disappointing", "disappointed"],
        answer: "disappointed",
        hint: "Ann 的感覺，用 -ed。",
      },
      {
        id: "4b",
        lead: "",
        trail: ".",
        options: ["disappointing", "disappointed"],
        answer: "disappointing",
        hint: "成績引起感覺，用 -ing。",
      },
    ],
  },
  {
    id: "5",
    layout: "stack",
    items: [
      {
        id: "5a",
        lead: "The story was very",
        trail: ".",
        options: ["boring", "bored"],
        answer: "boring",
        hint: "故事引起感覺，用 -ing。",
      },
      {
        id: "5b",
        lead: "We were",
        trail: "and almost fell asleep.",
        options: ["boring", "bored"],
        answer: "bored",
        hint: "「我們」的感覺，用 -ed。",
      },
    ],
  },
  {
    id: "6",
    layout: "stack",
    items: [
      {
        id: "6a",
        lead: "It was",
        trail: "that so many friends came to watch my show.",
        options: ["surprised", "surprising"],
        answer: "surprising",
        hint: "「這件事」引起感覺，用 -ing。",
      },
      {
        id: "6b",
        lead: "I was really",
        trail: ".",
        options: ["surprised", "surprising"],
        answer: "surprised",
        hint: "「我」的感覺，用 -ed。",
      },
    ],
  },
  {
    id: "7",
    layout: "stack",
    items: [
      {
        id: "7a",
        lead: "The special effects are",
        trail: ".",
        options: ["amazed", "amazing"],
        answer: "amazing",
        hint: "特效引起感覺，用 -ing。",
      },
      {
        id: "7b",
        lead: "We are",
        trail: ".",
        options: ["amazed", "amazing"],
        answer: "amazed",
        hint: "「我們」的感覺，用 -ed。",
      },
    ],
  },
];

export const CIRCLE = CIRCLE_GROUPS.flatMap((group) =>
  group.items.map((item) => ({ ...item, groupId: group.id })),
);

export const WORD_BANK = [
  { word: "amazed", form: "ed" },
  { word: "amused", form: "ed" },
  { word: "disappointed", form: "ed" },
  { word: "moved", form: "ed" },
  { word: "surprised", form: "ed" },
  { word: "amazing", form: "ing" },
  { word: "amusing", form: "ing" },
  { word: "boring", form: "ing" },
  { word: "disappointing", form: "ing" },
  { word: "moving", form: "ing" },
];

export const BANK_GROUPS = [
  { form: "ed", label: "-ed adjectives（感覺）" },
  { form: "ing", label: "-ing adjectives（引起感覺的人或事物）" },
];

export const REVIEW_PROMPT = [
  { text: "Film Club members have posted their opinions of some films on the club’s website. Complete their writing. Use each word " },
  { text: "once", strong: true },
  { text: " only." },
];

export const REVIEW_PASSAGES = [
  {
    speaker: "Candy",
    film: "Toy Story 3",
    segments: [
      { type: "text", text: "I watched " },
      { type: "film", text: "Toy Story 3" },
      { type: "text", text: " yesterday on DVD. It was really " },
      { type: "gap", id: "1" },
      { type: "text", text: ". I burst into laughter when I heard Buzz speak Spanish! It was " },
      { type: "gap", id: "2" },
      { type: "text", text: " too. When I watched Woody wave goodbye to Andy at the end, I cried and cried!" },
    ],
  },
  {
    speaker: "Ron",
    film: "Fantastic Four",
    segments: [
      { type: "text", text: "This film was " },
      { type: "gap", id: "3" },
      { type: "text", text: ". I almost fell asleep. I am a great fan of Marvel films but I was " },
      { type: "gap", id: "4" },
      { type: "text", text: " with this one." },
    ],
  },
  {
    speaker: "Grace",
    film: "Inside Out",
    segments: [
      { type: "text", text: "This film is all about emotions. I was " },
      { type: "gap", id: "5" },
      { type: "text", text: " because the dialogue was funny but I was also " },
      { type: "gap", id: "6" },
      { type: "text", text: " when I saw Bing Bong give up his life to help Joy. A wonderful film!" },
    ],
  },
  {
    speaker: "Sally",
    film: "Iron Man 3",
    segments: [
      { type: "text", text: "The plot was so good! I couldn’t guess what was going to happen next — I was " },
      { type: "gap", id: "7" },
      { type: "text", text: " and I watched open-mouthed. Also, the special effects were " },
      { type: "gap", id: "8" },
      { type: "text", text: "." },
    ],
  },
  {
    speaker: "Paul",
    film: "The Amazing Spider-Man 2",
    segments: [
      { type: "text", text: "I was " },
      { type: "gap", id: "9" },
      { type: "text", text: " because the fight scenes looked very real, but the plot was " },
      { type: "gap", id: "10" },
      { type: "text", text: ". It wasn’t as good as the first film." },
    ],
  },
];

export const REVIEWS = [
  { id: "1", answer: "amusing", hint: "看到 Buzz 講西班牙語就大笑，電影很有趣，用 -ing。" },
  { id: "2", answer: "moving", hint: "後文說看到 Woody 跟 Andy 道別時大哭，所以也令人感動，用 -ing。" },
  { id: "3", answer: "boring", hint: "幾乎睡着，電影沉悶，用 -ing。" },
  { id: "4", answer: "disappointed", hint: "「我」是忠實影迷卻對這套失望，感覺用 -ed。詞庫沒有 bored。" },
  { id: "5", answer: "amused", hint: "對白好笑，「我」的感覺，用 -ed。" },
  { id: "6", answer: "moved", hint: "看到角色捨命幫忙，令人感動，「我」的感覺，用 -ed。" },
  { id: "7", answer: "surprised", hint: "猜不到下文、看得合不攏嘴，「我」的感覺，用 -ed。" },
  { id: "8", answer: "amazing", hint: "特效引起感覺，用 -ing。詞庫的 amazing 用在這裏，所以第 1 題不能再用 amazing。" },
  { id: "9", answer: "amazed", hint: "打鬥場面很逼真，「我」的感覺，用 -ed。（教學例子也有相似句子。）" },
  { id: "10", answer: "disappointing", hint: "情節不如第一集，引起失望的是情節，用 -ing。" },
];

export function reviewPlainText(passage, answerFor) {
  return passage.segments
    .map((segment) => (segment.type === "gap" ? answerFor(segment.id) : segment.text))
    .join("");
}
