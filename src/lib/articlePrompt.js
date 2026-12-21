// 產生「請 AI 寫一篇英文跟讀文章」的指令，讓使用者貼到 ChatGPT、Claude 等工具。
// 介面是英文就產生英文指令、中文就產生中文指令（文章本身一律是英文）。
// 輸出格式要和 articleText.js 的 parseArticle() 對得上（Title: 開頭）。

// CEFR 官方只描述能力，沒有規定單字量；這裡的單字數是常見的概略估計，只用來讓 AI 抓難度
export const LEVELS = [
  {
    level: 'A1',
    band: { zh: '入門', en: 'Beginner' },
    desc: {
      zh: '自我介紹、家人、購物、點餐等最基本的場景；約 500 個基本單字；以簡單句為主（現在式、can、there is/are、and／but）。',
      en: 'The most basic situations: introducing yourself, family, shopping, ordering food; about 500 basic words; simple sentences (present tense, can, there is/are, and/but).',
    },
  },
  {
    level: 'A2',
    band: { zh: '初級', en: 'Elementary' },
    desc: {
      zh: '日常例行事務、過去的經驗、簡單的計畫；約 1,000 個單字；可用過去式、be going to、比較級，以 because、so、when 連接，句子仍要短。',
      en: 'Daily routines, past experiences and simple plans; about 1,000 words; past simple, be going to and comparatives, linked with because, so and when; sentences still short.',
    },
  },
  {
    level: 'B1',
    band: { zh: '中級', en: 'Intermediate' },
    desc: {
      zh: '工作、學校、旅行中常見的情況，能說明意見和原因；約 2,000 個單字；可用現在完成式、關係子句、第一類條件句和常見的片語動詞。',
      en: 'Familiar situations at work, at school and while traveling; gives opinions and reasons; about 2,000 words; present perfect, relative clauses, first conditional and common phrasal verbs.',
    },
  },
  {
    level: 'B2',
    band: { zh: '中高級', en: 'Upper intermediate' },
    desc: {
      zh: '能討論時事與較抽象的主題，比較不同觀點；約 4,000 個單字；可用被動語態、假設語氣、間接引述和常見慣用語。',
      en: 'Discusses current topics and more abstract ideas, comparing viewpoints; about 4,000 words; passives, hypothetical conditionals, reported speech and common idioms.',
    },
  },
  {
    level: 'C1',
    band: { zh: '高級', en: 'Advanced' },
    desc: {
      zh: '能處理專業、學術與社會議題，依場合調整語氣；約 8,000 個單字；句型多樣，自然使用慣用語與搭配詞。',
      en: 'Handles professional, academic and social topics, adjusting tone to the situation; about 8,000 words; varied sentence structure, natural idioms and collocations.',
    },
  },
  {
    level: 'C2',
    band: { zh: '精通', en: 'Proficient' },
    desc: {
      zh: '幾乎什麼主題都能精準表達，包含細微的語氣與言外之意；單字量不設限，但仍要像真人會說的話，不要堆砌艱深的字。',
      en: 'Expresses almost anything precisely, including subtle shades of meaning; no vocabulary limit, but it should still sound like a real person, not a string of rare words.',
    },
  },
];

export const TYPES = [
  {
    id: 'daily',
    register: 'neutral',
    label: { zh: '日常生活', en: 'Daily life' },
    guide: {
      zh: '描寫一天的生活或一件日常小事（購物、搭地鐵、和朋友見面、做家事等），用第一人稱。',
      en: 'Describe a day or a small everyday event (shopping, taking the subway, meeting a friend, doing chores), in the first person.',
    },
  },
  {
    id: 'story',
    register: 'neutral',
    label: { zh: '故事', en: 'Story' },
    guide: {
      zh: '一篇有開頭、經過、結尾的短篇故事；人物的行為和反應要合理，結尾自然，不要突兀的反轉。',
      en: 'A short story with a beginning, middle and end; characters act and react believably, and the ending is natural with no abrupt twist.',
    },
  },
  {
    id: 'dialogue',
    register: 'casual',
    label: { zh: '對話', en: 'Dialogue' },
    guide: {
      zh: '兩個人之間自然的對話，場景具體（例如在咖啡廳、公司、店裡）。每句台詞獨立一行，以「說話者名字: 」開頭。',
      en: 'A natural conversation between two people in a concrete setting (a café, an office, a shop). Put each line on its own line, starting with "Speaker name: ".',
    },
  },
  {
    id: 'tech',
    register: 'formal',
    label: { zh: '科技', en: 'Technology' },
    guide: {
      zh: '介紹一項大眾常用的科技或相關現象（手機 App、AI、網路購物、電動車等）的用途與影響；客觀說明，不誇大、不做沒有根據的預測。',
      en: 'Explain the uses and effects of a widely used technology or trend (phone apps, AI, online shopping, electric cars); objective, no hype or unfounded predictions.',
    },
  },
  {
    id: 'news',
    register: 'formal',
    label: { zh: '新聞', en: 'News' },
    guide: {
      zh: '仿照英文新聞報導的寫法，報導一則常見類型、合理可信的社會或生活新聞（天氣、交通、地方活動、消費趨勢等）。',
      en: 'Written like an English-language news report, covering a common, plausible kind of local or lifestyle story (weather, traffic, local events, consumer trends).',
    },
  },
  {
    id: 'culture',
    register: 'neutral',
    label: { zh: '文化', en: 'Culture' },
    guide: {
      zh: '介紹某個英語系國家的節日、習俗、飲食或流行文化，寫明是哪個國家，內容要符合實際。',
      en: 'Introduce a holiday, custom, food or pop-culture topic from an English-speaking country, naming the country and keeping it accurate.',
    },
  },
  {
    id: 'travel',
    register: 'neutral',
    label: { zh: '旅行', en: 'Travel' },
    guide: {
      zh: '在某個真實地點旅行的經驗或介紹（不限國家）；地名、交通方式、當地食物要符合實際。',
      en: 'A trip to, or an introduction of, a real place in any country; place names, transport and local food must be accurate.',
    },
  },
  {
    id: 'work',
    register: 'neutral',
    label: { zh: '職場', en: 'Work' },
    guide: {
      zh: '公司生活：開會、和同事或主管溝通、遠距工作、和同事吃午餐等，描寫要符合真實的職場情況。',
      en: 'Office life: meetings, talking with coworkers or a manager, working from home, lunch with the team — true to real workplaces.',
    },
  },
  {
    id: 'health',
    register: 'neutral',
    label: { zh: '健康', en: 'Health' },
    guide: {
      zh: '運動、飲食、睡眠等生活習慣；建議要合乎一般常識，不要提出醫療診斷或誇大的效果。',
      en: 'Exercise, diet, sleep and other habits; advice must be common sense, with no medical diagnoses or exaggerated claims.',
    },
  },
  {
    id: 'school',
    register: 'neutral',
    label: { zh: '校園', en: 'School' },
    guide: {
      zh: '學校生活：上課、社團、考試、宿舍、和同學相處等。',
      en: 'School life: classes, clubs, exams, dorms, getting along with classmates.',
    },
  },
  {
    id: 'diary',
    register: 'casual',
    label: { zh: '日記', en: 'Diary' },
    guide: {
      zh: '一篇日記，寫當天發生的事和自己的感受。',
      en: 'A diary entry about what happened that day and how the writer felt.',
    },
  },
  {
    id: 'custom',
    register: 'neutral',
    label: { zh: '自訂', en: 'Custom' },
    guide: { zh: '', en: '' },
  },
];

export const LENGTHS = [
  {
    id: 'short',
    label: { zh: '短', en: 'Short' },
    sentences: { zh: '5–8 句', en: '5–8 sentences' },
  },
  {
    id: 'medium',
    label: { zh: '中', en: 'Medium' },
    sentences: { zh: '10–15 句', en: '10–15 sentences' },
  },
  {
    id: 'long',
    label: { zh: '長', en: 'Long' },
    sentences: { zh: '20–30 句', en: '20–30 sentences' },
  },
];

export const REGISTERS = [
  { id: 'auto', label: { zh: '依文章類型自動', en: 'Auto (by article type)' } },
  {
    id: 'casual',
    label: { zh: '口語（朋友聊天）', en: 'Casual (between friends)' },
    rule: {
      zh: "用輕鬆的口語，多用縮讀（I'm、don't、it's）和日常說法，像朋友之間說話；不要用粗俗或太冷門的俚語。",
      en: "Relaxed spoken English with contractions (I'm, don't, it's) and everyday expressions, as between friends; no crude or obscure slang.",
    },
  },
  {
    id: 'neutral',
    label: { zh: '一般（日常敘述）', en: 'Neutral (everyday)' },
    rule: {
      zh: "用自然的日常英文，像平常跟人說一件事；一般的縮讀（I'm、didn't）可以用。",
      en: "Natural everyday English, as when telling someone about something; ordinary contractions (I'm, didn't) are fine.",
    },
  },
  {
    id: 'formal',
    label: { zh: '正式（書面、報導）', en: 'Formal (written, reports)' },
    rule: {
      zh: '用正式的書面英文，語氣客觀，不用縮讀和俚語。',
      en: 'Formal written English with an objective tone; no contractions or slang.',
    },
  },
];

export const DEFAULT_PROMPT_OPTIONS = {
  level: 'A2',
  type: 'daily',
  customType: '',
  topic: '',
  length: 'medium',
  register: 'auto',
};

const find = (list, key, value, fallback) => list.find((x) => x[key] === value) ?? fallback;

const TEXT = {
  zh: {
    intro: '請用英文寫一篇給英語學習者做「跟讀練習」的文章。',
    level: (lv, band) => `【學習者程度】CEFR ${lv}（${band}）`,
    levelRule: '- 單字和文法不要超出這個程度太多；必須用到較難的詞時，讓前後文能推測出意思。',
    type: (t) => `【文章類型】${t}`,
    anyType: '不限（請自選一個適合跟讀練習的類型）',
    typeWithGuide: (label, guide) => `${label}：${guide}`,
    topic: (t) => `【主題】${t || '請自選一個符合類型、貼近實際生活的主題'}`,
    length: (n) => `【長度】約 ${n}。每句不要太長，方便一句一句跟讀。`,
    register: (r, dialogue) =>
      `【文體】${r}${dialogue ? '（對話中角色的語氣要符合彼此的關係，例如對客人或主管會比較客氣）' : ''}`,
    content: '【內容要求】',
    rules: (facts) => [
      '1. 內容要真實、合乎常理，像英語母語者真的會寫、會說的內容；情節、對話和人物反應都要自然，不要荒謬、奇怪或不合邏輯的設定。',
      '2. 使用母語者自然的說法，不要翻譯腔，也不要像教科書例句那樣生硬。',
      `3. ${facts}`,
      '4. 地名、食物、價格、習慣等文化細節要符合故事所在國家的現況；拼字和用詞統一用美式或英式其中一種，不要混用。',
      '5. 每句話都要完整，以句號、問號或驚嘆號結尾；引用的話用 " " 括起來。數字和縮寫盡量寫成唸得出來的形式。',
    ],
    factsNews:
      '不要捏造具體的真實人物、引述、統計數字、日期或機構名稱；需要時用一般性的描述（例如「recently」「many people」），也不要用「according to a survey」這類說法包裝編造的數字。',
    facts: '不要捏造具體的真實人物、統計數字或新聞事件。',
    output:
      '【輸出格式】只輸出下面的內容，不要附中文翻譯、音標、單字表、解說，也不要用 Markdown 符號（# 或 ** 等）：',
    titleLine: 'Title: （英文標題）',
    bodyLine: '（英文本文，段落之間空一行）',
  },
  en: {
    intro:
      'Please write an article in English for an English learner to use for shadowing practice.',
    level: (lv, band) => `[Learner level] CEFR ${lv} (${band})`,
    levelRule:
      '- Do not go much beyond this level in vocabulary and grammar; if a harder word is necessary, make its meaning guessable from context.',
    type: (t) => `[Article type] ${t}`,
    anyType: 'Any (choose a type that works well for shadowing practice)',
    typeWithGuide: (label, guide) => `${label}: ${guide}`,
    topic: (t) => `[Topic] ${t || 'Choose a topic that fits the type and reflects real life'}`,
    length: (n) =>
      `[Length] About ${n}. Keep each sentence reasonably short so it can be shadowed one at a time.`,
    register: (r, dialogue) =>
      `[Style] ${r}${dialogue ? ' (In a dialogue, each character’s tone should fit the relationship — more polite with a customer or a manager, for example.)' : ''}`,
    content: '[Content requirements]',
    rules: (facts) => [
      '1. The content must be realistic and make sense — something a native English speaker would actually write or say. Plot, dialogue and reactions should feel natural; no absurd, strange or illogical setups.',
      '2. Use natural native phrasing — no translationese, and not stiff like textbook example sentences.',
      `3. ${facts}`,
      '4. Cultural details (places, food, prices, customs) must match the present-day country where it is set. Use either American or British spelling and vocabulary consistently, not a mix.',
      '5. Every sentence must be complete and end with a period, question mark or exclamation mark; put quoted speech in " ". Write numbers and abbreviations in a form that is easy to read aloud.',
    ],
    factsNews:
      'Do not invent specific real people, quotes, statistics, dates or organization names; use general wording when needed (e.g. "recently", "many people"), and do not dress up made-up numbers with phrases like "according to a survey".',
    facts: 'Do not invent specific real people, statistics or news events.',
    output:
      '[Output format] Output only the following — no translation, phonetic symbols, vocabulary list, explanations or Markdown symbols (# or ** etc.):',
    titleLine: 'Title: (English title)',
    bodyLine: '(English body text, with a blank line between paragraphs)',
  },
};

/** @param {'en'|'zh'} lang 指令用的語言 */
export function buildPrompt(options, lang = 'en') {
  const L = lang === 'zh' ? 'zh' : 'en';
  const T = TEXT[L];
  const o = { ...DEFAULT_PROMPT_OPTIONS, ...options };
  const lv = find(LEVELS, 'level', o.level, LEVELS[1]);
  const type = find(TYPES, 'id', o.type, TYPES[0]);
  const len = find(LENGTHS, 'id', o.length, LENGTHS[1]);
  const regId = o.register === 'auto' ? type.register : o.register;
  const reg = find(REGISTERS, 'id', regId, REGISTERS[2]);

  const custom = o.customType.trim();
  const typeLine =
    type.id === 'custom' ? custom || T.anyType : T.typeWithGuide(type.label[L], type.guide[L]);
  const facts = type.id === 'news' || type.id === 'tech' ? T.factsNews : T.facts;

  return [
    T.intro,
    '',
    T.level(lv.level, lv.band[L]),
    `- ${lv.desc[L]}`,
    T.levelRule,
    '',
    T.type(typeLine),
    T.topic(o.topic.trim()),
    T.length(len.sentences[L]),
    T.register(reg.rule[L], type.id === 'dialogue'),
    '',
    T.content,
    ...T.rules(facts),
    '',
    T.output,
    T.titleLine,
    '',
    T.bodyLine,
  ].join('\n');
}
