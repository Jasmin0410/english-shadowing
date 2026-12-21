// 介面語言：英文／繁體中文，預設跟著瀏覽器的語言。
// 語言狀態由 LangProvider.jsx 提供；元件用 useI18n() 取得 { lang, setLang, t }。
// t('key', { name: value }) 取字串，{name} 會換成值；值是 React 元素時回傳陣列，可以直接放進 JSX。

import { createContext, createElement, Fragment, useContext } from 'react';

export const LANGS = [
  ['en', 'EN'],
  ['zh', '中'],
];
export const LANG_KEY = 'en-reader:lang';

// 翻譯只有中文介面才有（翻成繁體中文）；英文介面沒有目標語言，翻譯功能會整個隱藏，
// 所以翻譯相關的文案只放在 zh。
export const TRANSLATE_TARGET = { zh: 'zh-TW' };

const en = {
  untitled: 'Untitled',
  articles: 'Articles',
  storageFail:
    'This browser can’t save data — new articles will be lost on reload. Use “Backup / restore” in the sidebar to copy a backup first.',
  langLabel: 'Language',
  themeToLight: 'Switch to light mode',
  themeToDark: 'Switch to dark mode',
  themeLight: 'Light mode',
  themeDark: 'Dark mode',

  // 文章列表
  articleList: 'Article list',
  newArticle: 'New article',
  sentencesCount: '{n} sent.',
  backup: 'Backup / restore',

  // 閱讀區
  emptyNoArticle:
    'No articles yet. Click “New article” and paste some English to start reading sentence by sentence.',
  emptyArticle: 'This article is empty. Click “Edit” to add English text.',
  meta: '{n} sentences · {w} words',
  sample: ' · sample',
  edit: 'Edit',
  delete: 'Delete',
  confirmDelete: 'Delete?',
  playOne: 'Play sentence {n} only',
  playThis: 'Play this sentence only',
  pause: 'Pause',
  yourTurn: 'Your turn',

  // 播放列
  playerLabel: 'Playback controls',
  prev: 'Previous sentence',
  prevTitle: 'Previous sentence (←)',
  next: 'Next sentence',
  nextTitle: 'Next sentence (→)',
  playAll: 'Play all',
  playAllTitle: 'Play all (Space)',
  pauseTitle: 'Pause (Space)',
  progress: 'Sentence {cur} / {total}',
  statusTurn: 'Your turn',
  statusPlaying: 'Reading',
  statusPaused: 'Paused',
  statusIdle: 'Ready',
  shadow: 'Shadow',
  shadowTitle:
    'Shadowing mode: after each sentence, pause for about as long as it took so you can repeat it',
  shadowPause: 'Time to repeat in shadowing mode',
  'shadowPause.short': 'Short (about {n}× the sentence)',
  'shadowPause.normal': 'Standard (about {n}×)',
  'shadowPause.long': 'Long (about {n}×)',
  'shadowPause.longer': 'Extra long (about {n}×)',
  speed: 'Speed',
  settings: 'Playback settings',
  repeat: 'Repeat sentence (keeps repeating a sentence you click)',
  listenMode: 'Listening mode (blur sentences you haven’t heard yet)',
  gap: 'Pause between sentences',
  gapAuto: ' (shadowing mode uses its own setting)',
  gap0: 'No pause',
  gapN: '{n} s',
  rate: 'Speed {r}×',
  accent: 'Accent',
  'accent.US': 'American',
  'accent.GB': 'British',
  'accent.AU': 'Australian',
  'accent.CA': 'Canadian',
  'accent.IN': 'Indian',
  accentOther: 'Other',
  voice: 'Voice',
  voiceAuto: 'Auto',
  voiceNone: ' (no English voice found)',
  voiceHQ: ' · high quality',
  voiceBasic:
    'Only basic voices were found, so speech will sound robotic — that’s the limit of this device’s voices. For more natural speech: on a computer, use Microsoft Edge (it usually has Microsoft’s “Online (Natural)” English voices); on iPhone or Mac, download an English “Enhanced” or “Premium” voice in the system’s Spoken Content settings. Reload the page afterwards and it will be used automatically.',
  shortcuts: 'Shortcuts: Space to play / pause, ← → for previous / next sentence.',
  noSpeech: 'This browser doesn’t support speech. Please use Chrome, Edge or Safari.',
  noEnglishVoice:
    'No English voice found — playback may be silent or read in the wrong language. Install an English voice in your system’s speech settings.',
  'speechError.not-allowed': 'The browser blocked playback. Press play again.',
  'speechError.language-unavailable':
    'This device has no English voice. Install one in your system settings.',
  'speechError.voice-unavailable':
    'The selected voice isn’t available. Please choose another voice.',
  'speechError.synthesis-unavailable': 'This device can’t synthesize speech right now.',
  'speechError.failed': 'Reading failed, please try again.',

  // 編輯器
  editArticle: 'Edit article',
  addMethod: 'How to add',
  tabPaste: 'Paste article',
  tabAi: 'Write with AI',
  title: 'Title',
  titlePlaceholder: 'e.g. My Day (leave empty to use the AI’s title)',
  body: 'English text',
  importTxt: 'Import .txt file',
  importImage: 'Read from images',
  imageLoading: 'Getting text recognition ready… (about 7 MB the first time)',
  imageReading: 'Reading image {cur} / {total}… {percent}%',
  imageStop: 'Stop',
  imageDone:
    'Text added from your images. Recognition can make mistakes, so please check it against the original.',
  imageEmpty: 'No English text found. Try a clearer, straight and well-lit picture.',
  imageFailed: 'Couldn’t read the image. Check your connection, or try a JPG or PNG file.',
  bodyPlaceholder:
    'Paste an English article, or the AI’s whole reply (“Title: …” becomes the title)',
  fileImported: 'Imported “{name}”.',
  fileTruncated: 'Imported “{name}”; text beyond {max} characters was left out.',
  fileFailed: 'Couldn’t read this file. Make sure it is a plain-text (.txt) file.',
  splitRules:
    'Splitting: periods, question marks, exclamation marks and line breaks end a sentence; short quotes, decimals (4.5), list numbers (1.) and abbreviations (Mr., a.m., U.S.) stay together. Lines broken mid-sentence are joined when you paste. To force a split, add a line break.',
  willSplit: 'Will be split into {n} sentences',
  firstSentence: '; first: {s}',
  cancel: 'Cancel',
  save: 'Save',

  // AI 指令
  copied:
    'Copied. Paste it into ChatGPT, Claude or another AI tool, then come back and paste the article.',
  copyFailed: 'Couldn’t copy automatically — all text is selected, please copy it manually.',
  cefrLevel: 'CEFR level',
  articleType: 'Article type',
  customType: 'Custom article type',
  customTypePlaceholder: 'e.g. a recipe, a movie review, an introduction to a sport',
  topic: 'Topic (optional, any language)',
  topicPlaceholder: 'e.g. seeing a doctor for the first time, a weekend picnic by the river',
  length: 'Length',
  register: 'Style',
  promptOut: 'Generated prompt (you can add your own requests in the AI tool)',
  aiDone: 'AI is done — paste the article →',
  copyPrompt: 'Copy prompt',

  // 備份
  copiedClipboard: 'Copied to clipboard.',
  importedN: 'Imported {n} articles.',
  badJson: 'Invalid format. Expected JSON like [{"title":"…","body":"…"}].',
  backupStorageFail:
    'This browser can’t save data — articles will be lost on reload. Copy the backup below first.',
  backupHint:
    'Articles are stored only in this browser. Copy the text below to keep it somewhere safe; to restore, paste a backup back here and click “Import” — it is added as new articles.',
  backupContent: 'Backup (JSON)',
  close: 'Close',
  import: 'Import',
  copy: 'Copy',
  madeBy: 'Made by {name}',

  // 加到主畫面
  installMobile: 'Add to Home Screen',
  installDesktop: 'Install app',
  installWhy:
    'Open English Shadowing from your home screen like an app — full screen, one tap away. On iPhone, your articles also won’t be cleared after 7 days without a visit.',
  installIos1: 'Tap the Share button {share}. In newer Safari it may be inside the “⋯” menu.',
  installIos2: 'Scroll down and tap “Add to Home Screen”.',
  installIos3: 'Tap “Add” in the top-right corner.',
  installAndroid1: 'Open the browser menu (⋮ in the top-right corner).',
  installAndroid2: 'Tap “Add to Home screen” or “Install app”.',
  installAndroid3: 'Confirm, and the icon appears on your home screen.',
  installInApp:
    'You’re in an app’s built-in browser (such as LINE or Instagram), which can’t add pages to the home screen. Open the menu, choose “Open in browser” (Safari or Chrome), then tap this button again.',

  // 說明
  help: 'Help',
  localNote: 'Your articles are saved only in this browser.',
  remindCount: 'You now have {n} articles, saved only in this browser.',
  remindTime: 'It’s been over 30 days since your last backup.',
  remindAction: 'Copy a backup so you don’t lose them.',
  remindLater: 'Later',
  remindNow: 'Back up now',
  helpMore: 'Learn more',
  helpSections: [
    {
      h: 'Where are my articles saved?',
      p: [
        'Only in this browser on this device (browser local storage). This site doesn’t upload or back up your articles (Translate and online voices do send text out — see Privacy), and there is no account — so articles won’t appear on your other devices or in other browsers.',
        'Clearing browsing data, using private/incognito mode, or the browser freeing up space can delete them. Safari may also clear a site’s data if you haven’t visited for about 7 days.',
        'On a phone, use the “Add to Home Screen” button at the top of the page (on iPhone/iPad: Share → “Add to Home Screen”) and open the site from there: it then runs like an app, and its data isn’t cleared after 7 days. The site also asks the browser not to clear its data automatically (the browser decides).',
        'To keep your articles safe, use “Backup / restore” in the sidebar and store the copied text somewhere else (notes app, email, cloud drive).',
      ],
    },
    {
      h: 'Translation',
      p: [
        'Translation is into Traditional Chinese, so the “Translate” button (翻譯) only appears when the site’s language is set to Chinese (中).',
        'When it is on, the article title, each sentence and any word you hover or tap are sent to Google Translate’s free web service. The setting is remembered, so it stays on until you turn it off.',
      ],
    },
    {
      h: 'Voices',
      p: [
        'Reading uses the speech voices built into your device and browser, so the voice differs between devices. The site picks the best English voice it finds; you can change the accent and voice in Playback settings. Only accents installed on your device are listed.',
        'For a more natural voice: on a computer, try Microsoft Edge; on iPhone or Mac, download an English “Enhanced” or “Premium” voice in Spoken Content settings.',
      ],
    },
    {
      h: 'Adding articles from images',
      p: [
        'In “New article”, choose “Read from images” to pick photos or screenshots (several at once is fine), or paste a screenshot into the text box. The text is recognized on your own device, and images are never uploaded or saved.',
        'It works best with clear printed text. Handwriting, tilted photos and text over pictures are often misread, so check the result before saving.',
      ],
    },
    {
      h: 'Write with AI',
      p: [
        'This site doesn’t connect to any AI. It only builds a prompt for you to copy into ChatGPT, Claude or another tool. AI-written articles can contain mistakes — check anything that matters.',
      ],
    },
    {
      h: 'Privacy',
      p: [
        'No sign-up and no ads, and the site’s creator can’t see your articles. Data goes to other companies in these cases:',
        'Translation: while “Translate” is on, article titles, sentences and the words you look up are sent to Google Translate.',
        'Online voices: some voices (such as Edge’s “Online” voices and Chrome’s “Google” voices) create speech over the internet, so the sentences being read are sent to the voice provider. The site picks these first when available; to avoid this, choose a voice built into your device in Playback settings.',
        'Visit statistics: Cloudflare Web Analytics is used to see how the site is used, such as pages viewed, referring site, browser type, country and loading speed. It doesn’t use cookies, and your article text and images aren’t included.',
        'Hosting: the site is hosted on GitHub Pages and delivered through Cloudflare, which process connection data such as your IP address.',
      ],
    },
  ],
};

const zh = {
  untitled: '未命名文章',
  articles: '文章',
  storageFail:
    '這個瀏覽器無法儲存資料，重新整理後新增的文章會消失。請先用左側的「備份／還原文章」複製一份備份。',
  langLabel: '語言',
  themeToLight: '切換成淺色模式',
  themeToDark: '切換成深色模式',
  themeLight: '淺色模式',
  themeDark: '深色模式',

  articleList: '文章列表',
  newArticle: '新增文章',
  sentencesCount: '{n} 句',
  backup: '備份／還原文章',

  emptyNoArticle: '還沒有文章。按左側的「新增文章」，貼上一段英文就能開始逐句朗讀。',
  emptyArticle: '這篇文章沒有內容，按「編輯」補上英文。',
  meta: '共 {n} 句・{w} 個單字',
  sample: '・範例文章',
  translate: '翻譯',
  translateMark: '中',
  translateTitle: '顯示中文翻譯（Google 翻譯）',
  edit: '編輯',
  delete: '刪除',
  confirmDelete: '確定刪除？',
  trFailed: '連不上 Google 翻譯（可能沒有網路，或請求太頻繁被暫時限制）。',
  retry: '重試',
  translating: '翻譯中…',
  openInGoogle: '在 Google 翻譯開啟',
  playOne: '只朗讀第 {n} 句',
  playThis: '只朗讀這一句',
  pause: '暫停',
  yourTurn: '換你跟讀',

  wordTrFailed: '翻譯失敗，請稍後再試',

  playerLabel: '播放控制',
  prev: '上一句',
  prevTitle: '上一句（←）',
  next: '下一句',
  nextTitle: '下一句（→）',
  playAll: '播放全部',
  playAllTitle: '播放全部（空白鍵）',
  pauseTitle: '暫停（空白鍵）',
  progress: '第 {cur} / {total} 句',
  statusTurn: '換你跟讀',
  statusPlaying: '朗讀中',
  statusPaused: '已暫停',
  statusIdle: '待播放',
  shadow: '跟讀',
  shadowTitle: '跟讀模式：每句唸完後，依句子長度停一段時間讓你跟著唸',
  shadowPause: '跟讀停留時間',
  'shadowPause.short': '較短（約原句的 {n} 倍）',
  'shadowPause.normal': '標準（約 {n} 倍）',
  'shadowPause.long': '較長（約 {n} 倍）',
  'shadowPause.longer': '很長（約 {n} 倍）',
  speed: '語速',
  settings: '播放設定',
  repeat: '單句重複（點句子播放時一直重複那句）',
  listenMode: '聽力模式（先遮住還沒聽到的句子）',
  gap: '句間停頓',
  gapAuto: '（跟讀模式改用「跟讀停留時間」）',
  gap0: '不停頓',
  gapN: '停 {n} 秒',
  rate: '語速 {r}×',
  accent: '口音',
  'accent.US': '美式',
  'accent.GB': '英式',
  'accent.AU': '澳洲',
  'accent.CA': '加拿大',
  'accent.IN': '印度',
  accentOther: '其他',
  voice: '語音',
  voiceAuto: '自動',
  voiceNone: '（找不到英文語音）',
  voiceHQ: '・高品質',
  voiceBasic:
    '目前只找到基本語音，聽起來會比較機械，這是裝置語音的上限。想更自然：電腦用 Edge 瀏覽器（通常有 Microsoft 的 Online (Natural) 英文語音）；iPhone、Mac 到系統的「朗讀內容」語音設定，下載英文的 Enhanced 或 Premium 語音。裝好後重新整理頁面，網站會自動改用。',
  shortcuts: '快速鍵：空白鍵播放／暫停，← → 切換上下一句。',
  noSpeech: '這個瀏覽器不支援語音朗讀，請改用 Chrome、Edge 或 Safari。',
  noEnglishVoice: '找不到英文語音，朗讀可能是無聲或用錯誤的語言唸。請在系統語音設定安裝英文語音。',
  'speechError.not-allowed': '瀏覽器擋住了播放，請再按一次播放鍵。',
  'speechError.language-unavailable': '這個裝置沒有英文語音，請到系統設定安裝英文語音。',
  'speechError.voice-unavailable': '選擇的語音無法使用，請改選其他語音。',
  'speechError.synthesis-unavailable': '這個裝置目前無法合成語音。',
  'speechError.failed': '朗讀失敗，請再試一次。',

  editArticle: '編輯文章',
  addMethod: '新增方式',
  tabPaste: '貼上文章',
  tabAi: '用 AI 寫文章',
  title: '標題',
  titlePlaceholder: '例如：My Day（留空會自動抓 AI 給的標題）',
  body: '英文內容',
  importTxt: '從 .txt 檔匯入',
  importImage: '從圖片匯入',
  imageLoading: '正在準備文字辨識…（第一次約需下載 7 MB）',
  imageReading: '正在辨識第 {cur} / {total} 張圖片… {percent}%',
  imageStop: '停止',
  imageDone: '已加入圖片裡的文字。辨識可能有錯，請對照原圖檢查一下。',
  imageEmpty: '圖片裡找不到英文字。請換一張清楚、端正、光線充足的圖片。',
  imageFailed: '讀不到這張圖片。請檢查網路連線，或改用 JPG、PNG 檔。',
  bodyPlaceholder: '貼上英文文章，或 AI 生成的整段結果（「Title: …」會自動變成標題）',
  fileImported: '已匯入「{name}」。',
  fileTruncated: '已匯入「{name}」，超過 {max} 字的部分沒有放進來。',
  fileFailed: '讀不到這個檔案，請確認是純文字（.txt）檔。',
  splitRules:
    '斷句規則：句號、問號、驚嘆號與換行都會斷句；短的引號、小數點（4.5）、清單編號（1.）、縮寫（Mr.、a.m.、U.S.）不會。貼上時，句子中間的折行會自動接起來。想強制拆開，直接換行。',
  willSplit: '目前會切成 {n} 句',
  firstSentence: '，第一句：{s}',
  cancel: '取消',
  save: '儲存',

  copied: '已複製提示詞。貼到 ChatGPT、Claude 等 AI 工具，拿到文章後再回來貼上。',
  copyFailed: '無法自動複製，已選取全部文字，請手動複製。',
  cefrLevel: 'CEFR 程度',
  articleType: '文章類型',
  customType: '自訂文章類型',
  customTypePlaceholder: '例如：料理食譜、電影心得、運動介紹',
  topic: '主題（選填，可寫中文或英文）',
  topicPlaceholder: '例如：第一次自己去看醫生、週末去河邊野餐',
  length: '長度',
  register: '文體',
  promptOut: '產生的提示詞（貼到 AI 工具後，也可以再自己補充要求）',
  aiDone: 'AI 寫好了，貼上文章 →',
  copyPrompt: '複製提示詞',

  copiedClipboard: '已複製到剪貼簿。',
  importedN: '已匯入 {n} 篇文章。',
  badJson: '格式不正確。需要像 [{"title":"…","body":"…"}] 這樣的 JSON。',
  backupStorageFail: '這個瀏覽器無法儲存資料，重新整理後文章會消失。請先複製下面的備份。',
  backupHint:
    '文章只存在這個瀏覽器裡。請複製下面的內容另外存起來；要還原時，把備份貼回來再按「匯入」，會新增成新的文章。',
  backupContent: '備份內容（JSON）',
  close: '關閉',
  import: '匯入',
  copy: '複製',
  madeBy: '由 {name} 製作',

  installMobile: '加到主畫面',
  installDesktop: '安裝 App',
  installWhy:
    '加到主畫面後，就能像 App 一樣從主畫面一鍵打開，而且是全螢幕。在 iPhone 上，文章也不會因為 7 天沒造訪而被清掉。',
  installIos1: '點「分享」按鈕 {share}。新版 Safari 可能要先點「⋯」才會看到。',
  installIos2: '往下滑，點「加入主畫面」。',
  installIos3: '點右上角的「新增」。',
  installAndroid1: '點瀏覽器右上角的選單（⋮）。',
  installAndroid2: '點「加到主畫面」或「安裝應用程式」。',
  installAndroid3: '確認後，主畫面就會出現圖示。',
  installInApp:
    '你現在是在 App 內建的瀏覽器（例如 LINE、Instagram），沒辦法加到主畫面。請先點選單，選「用瀏覽器開啟」（Safari 或 Chrome），再按一次這個按鈕。',

  help: '說明',
  localNote: '文章只會存在這個瀏覽器裡。',
  remindCount: '你已經有 {n} 篇文章，都只存在這個瀏覽器裡。',
  remindTime: '距離上次備份已經超過 30 天。',
  remindAction: '建議複製一份備份，以免文章遺失。',
  remindLater: '稍後再說',
  remindNow: '立即備份',
  helpMore: '了解更多',
  helpSections: [
    {
      h: '文章存在哪裡？',
      p: [
        '只存在這台裝置的這個瀏覽器裡（瀏覽器的本機儲存空間），網站不會上傳或備份你的文章（使用翻譯和線上語音時會傳送文字，請見下方「隱私」），也沒有帳號，所以換裝置或換瀏覽器都看不到。',
        '清除瀏覽資料、使用無痕模式，或瀏覽器自動清理空間時，文章可能會被刪除。Safari 在大約 7 天沒有造訪網站時，也可能清掉網站資料。',
        '在手機上，可以按頁面上方的「加到主畫面」按鈕（iPhone／iPad 是點「分享」→「加入主畫面」），之後從主畫面開啟，就會像 App 一樣執行，資料不會因為 7 天沒造訪被清掉。網站也會請瀏覽器不要自動清理資料（是否同意由瀏覽器決定）。',
        '重要的文章請用左側的「備份／還原文章」複製一份，另外存在記事本、Email 或雲端硬碟。',
      ],
    },
    {
      h: '翻譯',
      p: [
        '打開「翻譯」後，文章標題、每一句，以及滑過或點選的單字，都會傳送到 Google 翻譯。網站會記住這個設定，直到你關閉為止。翻譯結果會暫存在這個瀏覽器，同樣的內容通常不會重複傳送；刪除文章時，已暫存的翻譯不會一起清掉。',
        '這裡用的是 Google 翻譯的免費網頁服務，不是官方付費 API，請求太多時可能暫時無法使用。機器翻譯不一定正確，請當作參考。',
      ],
    },
    {
      h: '語音',
      p: [
        '朗讀使用裝置和瀏覽器內建的語音，所以不同裝置聽起來會不一樣。網站會自動挑選找到的最佳英文語音，也可以在「播放設定」自己選口音和語音（只會列出裝置上有的口音）。',
        '想要更自然的聲音：電腦可以改用 Microsoft Edge；iPhone、Mac 可以到系統的「朗讀內容」設定，下載英文的 Enhanced 或 Premium 語音。',
      ],
    },
    {
      h: '用圖片新增文章',
      p: [
        '在「新增文章」按「從圖片匯入」，選擇照片或截圖（可以一次選多張），也可以直接把截圖貼到內容欄。文字辨識在你的裝置上進行，圖片不會上傳，也不會儲存。',
        '清楚的印刷字效果最好。手寫字、拍歪的照片、疊在圖案上的字容易認錯，儲存前請先檢查。',
      ],
    },
    {
      h: '用 AI 寫文章',
      p: [
        '這個網站不會連到任何 AI，只會幫你產生提示詞，讓你複製到 ChatGPT、Claude 等工具使用。AI 寫的文章可能有錯，重要的內容請自行確認。',
      ],
    },
    {
      h: '隱私',
      p: [
        '不需要註冊，沒有廣告，網站作者也看不到你的文章。以下情況會把資料傳給其他公司：',
        '翻譯：打開「翻譯」時，文章標題、句子和你查的單字會傳送到 Google 翻譯。',
        '線上語音：有些語音（例如 Edge 的「Online」語音、Chrome 的「Google」語音）需要透過網路產生，朗讀的句子會傳送給語音供應商。有這類語音時，網站會優先選用；如果不想傳送，可以在「播放設定」改選裝置內建的語音。',
        '流量統計：網站使用 Cloudflare Web Analytics 了解使用情況，例如瀏覽的頁面、來源網站、瀏覽器類型、國家和載入速度。它不使用 Cookie，也不包含你的文章內容和圖片。',
        '網站主機：網站放在 GitHub Pages，並經由 Cloudflare 傳送，兩者會處理 IP 位址等連線資料。',
      ],
    },
  ],
};

export const MESSAGES = { en, zh };

function format(template, vars) {
  if (!vars) return template;
  const parts = template.split(/\{(\w+)\}/);
  const out = parts.map((p, i) => (i % 2 ? (vars[p] ?? `{${p}}`) : p));
  return out.some((x) => typeof x === 'object')
    ? out.map((x, i) => createElement(Fragment, { key: i }, x))
    : out.join('');
}

/** 瀏覽器是中文就用中文介面，其他用英文 */
export const langFromBrowser = (language) => (/^zh/i.test(language ?? '') ? 'zh' : 'en');

/** 使用者選過的語言優先，否則跟著瀏覽器（index.html 的 inline script 用同樣的規則） */
export function initialLang() {
  try {
    const v = localStorage.getItem(LANG_KEY);
    if (v === 'en' || v === 'zh') return v;
  } catch {
    /* ignore */
  }
  return langFromBrowser(globalThis.navigator?.language);
}

/** 取得某個語言的 t()：找不到就退回英文，再沒有就回傳 key 本身。 */
export function makeT(lang) {
  const m = MESSAGES[lang] ?? en;
  return (key, vars) => {
    const v = m[key] ?? en[key] ?? key;
    return typeof v === 'string' ? format(v, vars) : v;
  };
}

export const LangContext = createContext(null);

export const useI18n = () => useContext(LangContext);
