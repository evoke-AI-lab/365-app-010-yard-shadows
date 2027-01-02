import type { KeptButton, KeptState } from './kept-work'

// Every string the app shows, in both languages. Add a key to both; TypeScript reports one that is missing.

export type Locale = 'zh-HK' | 'en'

const zhHK = {
  loading: '正在準備課堂材料…', loadFailed: '未能載入課堂材料，請檢查連線。', retry: '重新載入', needsJs: '請啟用 JavaScript 再試。',
  back: '返回 {brand}',
  credit: 'AI 額度 剩 {percent}%',
  source: '在 GitHub 查看原始碼',
  newTab: '（在新分頁開啟）',
  promptLabel: '想問 AI 甚麼？',
  send: '傳送',
  stop: '停止',
  answer: '回應',
  aiCheck: 'AI 可能會出錯，使用前請先核對。',
  noCredit: '你現在沒有可用的 AI 額度',
  creditPage: '查看你的額度和原因',
  copyApp: '你可以在 GitHub 複製這個 App，用自己的 AI 服務（網址、金鑰和模型）執行。',
  aiPaused: 'AI 暫時停用',
  aiPausedWhy: '本網站這個月的 AI 預算已經用完，下個月會恢復。',
  aiOff: '這裏尚未開通 AI。',
  answerUnusable: 'AI 的回應不完整或不合用，請再試一次。',
  rateLimited: '太頻密，請稍後再試',
  usageUnavailable: '用量服務暫時未能使用，請稍後再試。',
  accountInactive: '這個帳戶已停用。',
  reload: '登入已過期，請重新載入頁面。',
  checkInput: '請檢查你輸入的內容：可能沒有填寫，或者太長。',
  error: '出現問題，請再試一次。',
  filesLabel: '附加檔案（可以不加）',
  filesKinds: '圖片、PDF、Word、PowerPoint 和 Excel（新舊版本）、RTF、OpenDocument、Pages、Keynote、Numbers、影片、文字檔，或整個資料夾。大小和數目不限。影片只看畫面，不聽聲音。',
  filesPrivacy: '檔案內容會傳送到 AI 服務。請先遮蓋學生的姓名和其他個人資料。',
  chooseFiles: '選擇檔案',
  chooseFolder: '選擇資料夾',
  dropFiles: '也可以把檔案或資料夾拖到這裏。',
  filesChosen: '已選 {count} 個檔案。AI 只知道編號，不知道檔案名稱，除非你在問題中寫出名稱。',
  removeFile: '移除 {name}',
  removeAllFiles: '全部移除',
  readingFiles: '正在讀第 {file} 個檔案，共 {files} 個。',
  notesOnFiles: '檔案較多，AI 會分開閱讀，已讀完 {notes} 部分。',
  filesUnreadable: '所選的檔案全部未能讀取，所以沒有問 AI。原因寫在每個檔案旁邊。',
  whyEmpty: '在這個檔案裏找不到可以讀取的文字或圖片。',
  whyUnsupported: '不支援這種檔案。如果是文件，請先存成 PDF；如果是壓縮檔，請先解壓，再加入裏面的檔案。',
  whyOldOffice: '這個檔案用了 1997 年之前的 Office 格式。請先用 Word、Excel 或 PowerPoint 開啟，再另存為新的格式或 PDF。',
  whyPassword: '這個檔案有密碼。請先移除密碼。',
  whyDamaged: '檔案損壞，或未能讀完。',
  whyPicture: '這個瀏覽器打不開這種圖片。請先存成 JPEG 或 PNG。',
  whyVideo: '這個瀏覽器播放不到這段影片。請先轉成 MP4（H.264）。',
  openFrom: '請由 {brand} 進入',
  openLink: '前往 {brand} 打開這個 App',
  notConfigured: '這個 App 尚未完成設定',
  whyNoText: '在這個檔案裏找不到文字，而這種檔案裏的圖片不會讀。如果有圖片，請先存成 PDF。',
  whyOldIwork: '這個檔案用了 2013 年之前的 Pages、Keynote 或 Numbers 格式。請先用較新的版本開啟並儲存，或者存成 PDF。',
  whySound: '這是錄音或音樂。這裏的 AI 只會讀和看，不會聽。',
  whyGoogle: '這只是 Google 文件的連結，裏面沒有內容。請先在 Google 下載為 Word、Excel、PowerPoint 或 PDF。',
  whyGoogleLink: '這只是 Google 服務的連結，裏面沒有內容。請先在 Google 開啟，再把需要的內容存成 PDF 或截圖。',
  whyTooLong: '這個檔案的文字太多，未能讀完。請先分成幾個較小的檔案。',
}

export type Key = keyof typeof zhHK

const en: Record<Key, string> = {
  loading: 'Preparing the activity…', loadFailed: 'Check the connection and try again.', retry: 'Reload', needsJs: 'Enable JavaScript and try again.',
  back: 'Back to {brand}',
  credit: 'AI credit {percent}% left',
  source: 'View the source on GitHub',
  newTab: ' (opens in a new tab)',
  promptLabel: 'What would you like to ask the AI?',
  send: 'Send',
  stop: 'Stop',
  answer: 'Answer',
  aiCheck: 'AI can be wrong. Check the answer before you use it.',
  noCredit: 'You have no AI credit to use at the moment',
  creditPage: 'See your credit, and why',
  copyApp: 'You can copy this app from GitHub and run it with your own AI service (its address, key and model).',
  aiPaused: 'AI is paused for now',
  aiPausedWhy: 'This site\'s AI budget for this month is used up; it comes back next month.',
  aiOff: 'AI is not switched on here yet.',
  answerUnusable: 'The AI\'s answer was incomplete or could not be used. Please try again.',
  rateLimited: 'Too many requests. Please try again shortly.',
  usageUnavailable: 'The usage service is not available at the moment. Please try again shortly.',
  accountInactive: 'This account is not active.',
  reload: 'Your session has expired. Please reload the page.',
  checkInput: 'Please check what you entered: something is missing or too long.',
  error: 'Something went wrong. Please try again.',
  filesLabel: 'Add files (optional)',
  filesKinds: 'Pictures, PDF, Word, PowerPoint and Excel (old and new), RTF, OpenDocument, Pages, Keynote, Numbers, videos, text files, or a whole folder. Any size and any number. A video is watched, not listened to.',
  filesPrivacy: 'What is in the files is sent to the AI service. Cover the names and other personal details of pupils first.',
  chooseFiles: 'Choose files',
  chooseFolder: 'Choose a folder',
  dropFiles: 'You can also drop files or a folder here.',
  filesChosen: 'Files chosen: {count}. The AI knows them by their numbers, and by name only if you write the name in your question.',
  removeFile: 'Remove {name}',
  removeAllFiles: 'Remove all',
  readingFiles: 'Reading file {file} of {files}.',
  notesOnFiles: 'There is a lot to read, so the AI reads it in parts. Parts read so far: {notes}.',
  filesUnreadable: 'None of the files could be read, so the AI was not asked. The reason is beside each file.',
  whyEmpty: 'No text or picture that can be read was found in this file.',
  whyUnsupported: 'This kind of file cannot be read. If it is a document, save it as a PDF first. If it is a zip or another archive, unpack it first and add the files in it.',
  whyOldOffice: 'This file is in a format of Office from before 1997. Open it in Word, Excel or PowerPoint first, and save it in the new format or as a PDF.',
  whyPassword: 'This file has a password. Remove the password first.',
  whyDamaged: 'The file is damaged, or could not be read to its end.',
  whyPicture: 'This browser cannot open this kind of picture. Save it as JPEG or PNG first.',
  whyVideo: 'This browser cannot play this video. Convert it to MP4 (H.264) first.',
  openFrom: 'Please open this app from {brand}',
  openLink: 'Open this app from {brand}',
  notConfigured: 'This app is not set up yet',
  whyNoText: 'No text was found in this file, and pictures in this kind of file are not read. If it has some, save it as a PDF first.',
  whyOldIwork: 'This file is in a format of Pages, Keynote or Numbers from before 2013. Open and save it in a newer version first, or save it as a PDF.',
  whySound: 'This is a sound recording or music. The AI here reads and looks, but does not listen.',
  whyGoogle: 'This is only a link to a Google file, with nothing in it. Download it from Google as Word, Excel, PowerPoint or PDF first.',
  whyGoogleLink: 'This is only a link to something at Google, with nothing in it. Open it there first, and save what you need as a PDF or a screenshot.',
  whyTooLong: 'There is more text in this file than can be read. Split it into smaller files first.',
}

const messages: Record<Locale, Record<Key, string>> = { 'zh-HK': zhHK, en }

/**
 * The first language in an Accept-Language header (browsers list them by preference) that the app knows, else Chinese.
 * Cantonese, which has a tag of its own (`yue`), is Chinese here.
 */
export function localeFrom(acceptLanguage: string | null): Locale {
  const known = (acceptLanguage ?? '').split(',').map((s) => /^\s*(zh|yue|en)\s*(?:[-;]|$)/i.exec(s)?.[1].toLowerCase())
  return known.find(Boolean) === 'en' ? 'en' : 'zh-HK'
}

/** The text for `key` in `locale`, with `{name}` placeholders filled from `values`. */
export function t(locale: Locale, key: Key, values: Record<string, string> = {}): string {
  return messages[locale][key].replace(/\{(\w+)\}/g, (m, name: string) => values[name] ?? m)
}

/**
 * What an app that keeps work (lib/kept-work.ts) says of it: each state, each button with what it asks first, and the two of the choice
 * in `two`. The button is the one that `button()` gives.
 */
export const keptWords: Record<KeptState | KeptButton | `${KeptButton}Ask` | 'elsewhereAsk' | 'chooseHere' | 'chooseAccount', Record<Locale, string>> = {
  off: { 'zh-HK': '作品只留在本頁。離開前請儲存作品檔。', en: 'Work stays on this page. Save a file before leaving.' },
  unseen: {
    'zh-HK': '你的 365 帳戶內有這個 App 的作品，但暫時未能載入，本頁會再嘗試。如已在本頁開始寫，請先儲存作品檔。',
    en: 'Your 365 account has work from this app, but it could not be loaded yet. This page will try again. If you have already started writing here, save a file first.',
  },
  left: {
    'zh-HK': '你的 365 帳戶內仍有這個 App 的作品。本頁之後的更改不再保留，離開前請儲存作品檔。',
    en: 'Your 365 account still has work from this app. Changes on this page are no longer kept. Save a file before leaving.',
  },
  saving: { 'zh-HK': '正在保留…', en: 'Keeping…' },
  kept: { 'zh-HK': '已保留在這部裝置。請不時儲存作品檔作備份。', en: 'Kept on this device. Save a file now and then as a backup.' },
  both: { 'zh-HK': '已保留在這部裝置和你的 365 帳戶。請不時儲存作品檔作備份。', en: 'Kept on this device and in your 365 account. Save a file now and then as a backup.' },
  account: { 'zh-HK': '已保留在你的 365 帳戶，這部裝置沒有副本。', en: 'Kept in your 365 account, with no copy on this device.' },
  two: {
    'zh-HK': '這裏的作品與 365 帳戶內的不同。請選擇繼續使用哪一份；另一份會被取代，請先儲存作品檔。',
    en: 'The work here and the work in your 365 account differ. Choose which one to go on with. It replaces the other, so save a file first.',
  },
  failed: { 'zh-HK': '未能保留。離開前請儲存作品檔。', en: 'Your work could not be kept. Save a file before leaving.' },
  elsewhere: {
    'zh-HK': '保留的作品已在另一個分頁改動，本頁不再自動保留。請儲存作品檔，或重新載入。',
    en: 'The kept work was changed in another tab, so this page keeps no more. Save a file, or reload.',
  },
  elsewhereAsk: {
    'zh-HK': '這個瀏覽器保留的可能是另一分頁較新的作品。要刪除那份作品嗎？請先儲存本頁的作品檔。',
    en: 'This browser may have newer work from another tab. Delete that copy? Save a file of this page first.',
  },
  unreadable: {
    'zh-HK': '未能讀取之前保留的作品。如要重新保留，請先刪除它。',
    en: 'The work that was kept cannot be read. To start again, delete it first.',
  },
  keep: { 'zh-HK': '在這部裝置保留', en: 'Keep on this device' },
  keepAsk: {
    'zh-HK': '請只在自己的裝置上保留。下次在這個瀏覽器開啟時，作品會自動出現。使用同一帳戶的人會看到它，這個網站的其他 App 亦可讀取，所以不要寫下私人資料。瀏覽器可能會清除作品，請另存作品檔作備份。',
    en: 'Only on your own device. Your work will be here the next time you open this page in this browser. Anyone who uses the same account will see it, and other apps on this website can read it, so write nothing private. The browser may clear it: save a file as a backup.',
  },
  keepBoth: { 'zh-HK': '在這部裝置及 365 帳戶保留', en: 'Keep here and in my 365 account' },
  keepBothAsk: {
    'zh-HK': '作品會保留在這部裝置，並存入你的 365 帳戶，讓你在其他裝置繼續。請只在自己的裝置上這樣做。使用同一帳戶的人會看到並可更改它，這個網站的其他 App 亦可讀取，營運 365 的人員技術上亦能讀取，所以不要寫下私人資料。作品會一直保留，直至你在這裏或 365 的「設定」刪除。請另存作品檔作備份。',
    en: 'Your work is kept on this device and in your 365 account, so that you can go on with it on another one. Only on your own device. Anyone who uses the same account can see and change it, other apps on this website can read it, and so can the people who run 365, so write nothing private. It stays until you delete it here or in the settings of 365. Save a file as a backup.',
  },
  forget: { 'zh-HK': '不再保留', en: 'Stop keeping' },
  forgetAsk: {
    'zh-HK': '要刪除這部裝置上保留的作品嗎？本頁的作品不受影響，離開前請儲存作品檔。',
    en: 'Delete the work kept on this device? What is on this page stays. Save a file before leaving.',
  },
  forgetHere: { 'zh-HK': '從這部裝置移除', en: 'Remove from this device' },
  forgetHereAsk: {
    'zh-HK': '要移除這部裝置上的副本嗎？365 帳戶內的作品會保留。',
    en: 'Remove the copy on this device? The work in your 365 account stays.',
  },
  forgetAccount: { 'zh-HK': '從 365 帳戶刪除', en: 'Delete from my 365 account' },
  forgetAccountAsk: {
    'zh-HK': '要刪除 365 帳戶內的作品嗎？本頁的作品不受影響，離開前請儲存作品檔。',
    en: 'Delete the work in your 365 account? What is on this page stays. Save a file before leaving.',
  },
  chooseHere: { 'zh-HK': '用這裏的作品', en: 'Use the work here' },
  chooseAccount: { 'zh-HK': '用 365 帳戶的作品', en: 'Use the one in my account' },
}

// The two languages of the shared desk and the authored task prompts.
export const dd365Texts = {
  'zh-HK': {
    leadIn: '課堂安排',
    clarify: '學生卡住時',
    exitCheck: '離堂前',
    planExtra: '按時長帶領、追問及評估',
    overlayTrial: '開啟疊圖實驗',
    notebookName: '我的練習',
    bookName: '插圖冊',
    practiceHint: '插圖冊與練習答案分開儲存。核對和解析不會傳給老師。',
    numberScope: '派題會帶入這組數值。筆畫、練習和答案不會傳送。',
    customActivity: '按題目所示的數值推算，只改一項數值再比較。',
    storyName: '紙偶故事',
    filmName: '剪接室電影',
    storySeparate: '故事和電影分開儲存。請返回相應的片場開啟作品。',
    alsoOpen: '還有另一份作品未儲存',
    evidenceFull: '證據欄空間不足。請先縮短原有文字。',
    useReading: '帶入這次觀察',
    quick: '回答',
    lab: '探究',
    labTitle: '我的探究',
    lessonPlan: '教師教案',
    planPrint: '預覽及下載教案',
    coaching: '帶領方法',
    tryLocal: '另開學生頁試做',
    openPrompt: '回到題目',
    drafts: '尚未儲存的回答',
    myTask: '老師的題目',
    otherStep: '切換題目',
    optional: '選填',
    moreEvidence: '補充做法和證據',
    returnFile: '請經老師指定的渠道交回這份 PDF。',
    checkProject: '請到「下載項目」查看最新的作品檔。若已取消，請重新儲存。',
    checkResponse: '請先在「下載項目」找到這份功課 PDF。取消了下載？請再試一次。',
    confirmed: '已找到作品檔',
    confirmPdf: '已找到這份 PDF',
    stillWorking: '尚未儲存',
    checked: '已確認保留這個版本。',
    returnNotice: '請將這份 PDF 交給老師。',
    noAuto: '離開前請儲存進度。下次按「開啟舊作」選取作品檔。',
    privateReturn: '只會下載這一題的回答。其他題目的草稿保留在本頁。',
    startHere: '開始試驗',
    labWrite: '記下發現',
    typeGame: '遊戲',
    typeStudio: '創作實驗',
    typeTool: '學習工具',
    typeLab: '探究實驗室',
    caseLabel: '題號',
    answersOnly: '作品和功課分開儲存。',
    checkEdit: '這份回答有新改動，請重新下載。',
    again: '稍後確認',
    reviewOnly: '這份功課只供閱讀比較。',
    privateSave: '作品檔留給自己，下次可在這裏繼續。',
    pendingHint: '尚有未儲存的內容。離開前請保留最新版本。',
    typedTask: '以下是舊作的題目，活動畫面維持不變。',
    outOfStep: '另一個題目',
    legacyPrompt: '舊作沒有題目。開啟後請核對目前題目。',
    assignmentNote: '學生頁會固定顯示這一步。投影轉頁不會替學生更改功課。',
    previewTitle: '列印預覽',
    printBack: '返回',
    saveHTML: '下載 HTML',
    noPrint: '未能開啟列印視窗。請直接下載 PDF。',
    printHint: '可直接下載圖像版 PDF。如需選取文字，請下載 HTML 或使用系統列印。',
    systemPrint: '系統列印',
    savePDF: '下載 PDF',
    pdfError: '未能建立 PDF。請下載 HTML，以瀏覽器開啟後列印。',
    moveHere: '轉至本頁',
    moveHint: '將投影移至本頁，保留步驟、計時及筆畫。',
    circleTopic: '預設課題 · 圓與直線（弦長）',
    presetScope: '按目前題號的原始設定派題。自訂數值、筆畫和學生答案會留在本頁。',
    graphics: '繪圖方式',
    flat: '另開輕量版',
    depth: '另開立體版',
    alternate: '從示例開始，本頁保留。立體效果視裝置的圖像處理能力而定。',
    flatOn: '正在使用輕量繪圖。學習任務及計算方式維持不變。',
    chapters: '章節',
    back: '返回作品目錄',
    about: '作品資料',
    native: '顯示原有工具列',
    nativeOff: '收起原有工具列',
    home: '活動',
    common: '課堂工具',
    actions: '學科操作',
    undo: '復原',
    redo: '重做',
    restart: '另開一次活動',
    retry: '重新開始',
    retryBody: '另開一頁由示例開始，本頁的進度會保留至關閉為止。',
    fresh: '開啟新分頁',
    cancel: '取消',
    disabled: '目前沒有可以復原的步驟。',
    original: '原有工具',
    files: '檔案',
    desk: '教師備課',
    close: '關閉',
    return: '返回活動',
    done: '完成',
    lang: '切換課堂工具語言至英文',
    language: 'EN',
    frameOnly: '課堂工具已切換為繁體中文，原有教材保留原文。',
    fullLang: '已切換至繁體中文。',
    room: '教師桌',
    plan: '教案',
    send: '派題',
    review: '看功課',
    team1: '個人',
    team2: '二人一組',
    team3: '小組',
    length: '課堂時間',
    minutes: '分鐘',
    timed: '建議時間',
    step0: '想一想',
    step1: '動手做',
    step2: '說明發現',
    step: '步驟',
    next: '下一步',
    prev: '上一步',
    board: '投影題目',
    boardNow: '在本頁投影',
    second: '另開投影視窗',
    otherWindow: '投影視窗已開啟。請只分享題目視窗。',
    focus: '顯示投影視窗',
    end: '結束投影',
    hide: '遮蓋題目',
    reveal: '顯示題目',
    covered: '已暫停投影',
    free: '請看老師示範',
    start: '開始計時',
    pause: '暫停計時',
    clearTime: '重新計時',
    timeEnd: '時間到',
    pen: '畫筆',
    rubber: '清除筆畫',
    hideToolbar: '隱藏工具列',
    view: '檢視',
    question: '本節問題',
    penHint: '在題目上畫線，或點選起點和終點。切換步驟後可返回查看。',
    presentHint: '投影只顯示預設題目和課堂筆畫。請在返回教學頁前停止分享螢幕。',
    blocked: '視窗未能開啟。請選「投影題目」在本頁投影。',
    onPage: '結束後返回本頁活動。',
    showWork: '示範目前作品',
    showWorkHint: '這會顯示作品現有內容。請先檢查姓名、相片和答案。',
    nativeGuide: '原有教學指引',
    more: '教學提示與資料',
    expected: '學習成果',
    check: '課前留意',
    choose: '指定學生步驟',
    handout: '另存網頁版任務紙',
    print: '預覽任務紙與 PDF',
    assignBody: '學生開啟後會看見所選步驟，然後進入相同的活動示例。',
    link: '複製題目連結',
    qr: '學生題目二維碼',
    noLink: '本機版可另開學生頁試做，或下載任務紙。其他裝置請使用學校入口。',
    noState: '只分享活動、題號和步驟。學生不會看到這裏的作品或回答。',
    copied: '已複製題目連結。',
    selectLink: '請複製已選取的網址。',
    openTask: '開始活動',
    safety: '不含作答資料',
    taskHint: '先完成活動，再按「回答」寫下發現。下載功課 PDF 後，按老師指定的方法交回。',
    filesTitle: '我的作品與功課',
    work: '匯出作品',
    continue: '留給自己，下次繼續',
    save: '儲存進度',
    open: '開啟舊作',
    solo: '交給老師',
    card: '回答與交功課',
    cardHint: '看題目，寫下發現，下載功課 PDF。',
    fileHint: '作品檔可在這裏重新編輯，可能包含私人資料。功課 PDF 只收錄題目和回答。',
    noFile: '這個活動可下載書面回答。',
    tip: '本頁不會自動儲存或交功課。',
    safe: '請勿填寫姓名或個人資料。',
    a0: '我的回答',
    a1: '我怎樣試',
    a2: '我看到的證據',
    ph0: '我認為……因為……',
    ph1: '我試過……',
    ph2: '我看到……',
    openCard: '開啟之前的回答',
    downloadCard: '下載功課 PDF',
    printCard: '預覽',
    workCard: '請自行將原來的 PDF 交給老師。它不包含相片、錄音或可編輯的作品。',
    numberedCard: 'Safari 加上編號的副本（如 .dd365card-2）可直接開啟，毋須改名。',
    nothing: '請先寫下你的回答。',
    wrong: '請選取本活動下載的功課 PDF 或舊版回答檔。',
    replace: '取代這一題的回答？',
    replaceHint: '未儲存的文字將被取代。其他題目和作品不會改變。',
    confirm: '確認取代',
    ready: '已建立下載，請檢查下載資料夾。',
    opened: '已開啟回答。',
    reviewStudents: '比較學生的回答',
    unrecordedPrompt: '這份舊作沒有記錄題目。',
    restoreStepHint: '將開啟以下題目和回答。活動畫面維持不變。',
    reviewTitle: '比較學生的回答',
    collect: '開啟學生功課',
    moreCards: '再加入',
    how: '學生按「回答」下載功課 PDF，經學校原有渠道交回。可直接閱讀 PDF，或一次選取多份在這裏比較。',
    accepts: '可讀取本活動的原始功課 PDF 和舊版回答檔，最多 50 份。列印或轉存後的 PDF 只能閱讀。關閉分頁後清除。',
    loaded: '已讀取',
    omit: '未能加入',
    badGroup: '請核對活動和檔案。每次最多 50 份，請使用原始功課 PDF。',
    clearGroup: '清除這批回應',
    areYouSure: '從本頁清除全部回應？',
    stillThere: '原來下載的檔案不會刪除。',
    clear: '清除',
    blank: '未填寫',
    side: '選兩份並排閱讀',
    response: '回答',
    prevCard: '上一份',
    nextCard: '下一份',
    error: '這個操作暫時未能使用，請查看原有工具。',
    challenge: '課堂任務紙',
    demo: '放大示範',
    stop: '停止',
    status: '投影中',
    notice: '資料只在本機處理',
    guide: '操作說明',
    shortcuts: '投影時可用左右鍵轉頁、空白鍵計時、P 鍵畫線、Esc 鍵離開。',
    fileClass: '下載及分享',
    report: '功課摘要',
    take: '用此步驟開始',
    join: '學生預覽',
    manual: '返回教師桌',
    nativeTip: '學科工具可在原有工作區使用。',
    mode: '顯示選項',
    tag: '課堂',
  },
  en: {
    leadIn: 'How to run it',
    clarify: 'If pupils get stuck',
    exitCheck: 'Before pupils leave',
    planExtra: 'Pacing, prompts and assessment',
    overlayTrial: 'Open overlay experiment',
    notebookName: 'My practice',
    bookName: 'Diagram book',
    practiceHint: 'Save diagram books and practice answers separately. Checking and explanations stay private.',
    numberScope: 'The task includes these values. Drawings, practice and answers stay private.',
    customActivity: 'Use the values on this question. Change one variable at a time.',
    storyName: 'Puppet story',
    filmName: 'Edited film',
    storySeparate: 'Save the story and edited film separately. Open each in the studio where you made it.',
    alsoOpen: 'Another project still needs saving',
    evidenceFull: 'Shorten your existing evidence to make room.',
    useReading: 'Include this observation',
    quick: 'Answer',
    lab: 'Explore',
    labTitle: 'My investigation',
    lessonPlan: 'Teaching plan',
    planPrint: 'Preview lesson plan',
    coaching: 'How to lead',
    tryLocal: 'Try in a student tab',
    openPrompt: 'Back to question',
    drafts: 'Unsaved responses',
    myTask: 'My task',
    otherStep: 'Change question',
    optional: 'Optional',
    moreEvidence: 'Add method and evidence',
    returnFile: 'Return this PDF through your usual school channel.',
    checkProject: 'Check Downloads for the latest project. Save again if you cancelled.',
    checkResponse: 'Find this PDF in Downloads. If you cancelled, try again.',
    confirmed: 'I found the file',
    confirmPdf: 'I found the PDF',
    stillWorking: 'Unsaved',
    checked: 'This copy is confirmed.',
    returnNotice: 'Now send the file to your teacher.',
    noAuto: 'Save before leaving. Use Open project next time.',
    privateReturn: 'Only this question is downloaded. Other drafts stay in the tab.',
    startHere: 'Try it',
    labWrite: 'Record a finding',
    typeGame: 'Game',
    typeStudio: 'Creative studio',
    typeTool: 'Learning tool',
    typeLab: 'Learning lab',
    caseLabel: 'Case',
    answersOnly: 'Project and response are saved separately.',
    checkEdit: 'The response changed. Download a new copy.',
    again: 'Later',
    reviewOnly: 'Review only.',
    privateSave: 'Keep the project file for your next visit.',
    pendingHint: 'Save your latest changes before leaving.',
    typedTask: 'Showing the prompt from a saved response. The activity stays as it was.',
    outOfStep: 'Different question',
    legacyPrompt: 'This old file has no question. Verify the current task after opening.',
    assignmentNote: 'Student tabs keep the assigned step when the board advances.',
    previewTitle: 'Print preview',
    printBack: 'Back',
    saveHTML: 'Save HTML',
    noPrint: 'Could not open a print dialog. Save the PDF instead.',
    printHint: 'The PDF is an image. For selectable text, save HTML or use system print.',
    systemPrint: 'Print',
    savePDF: 'Save PDF',
    pdfError: 'Could not create a PDF. Open the saved HTML in a browser to print it.',
    moveHere: 'Move here',
    moveHint: 'Move the board here with its step, timer and marks.',
    circleTopic: 'Preset · Circle and line (chord length)',
    presetScope: 'Assigns the original case. Custom values, drawing and responses stay here.',
    graphics: 'Rendering',
    flat: 'Open a lighter view',
    depth: 'Open the 3D view',
    alternate: 'The example opens in a new tab. The current tab stays open. 3D depends on device support.',
    flatOn: 'The lighter view keeps the same task and calculations.',
    chapters: 'Chapters',
    back: 'Back to the collection',
    about: 'About this activity',
    native: 'Show original toolbar',
    nativeOff: 'Hide original toolbar',
    home: 'Activity',
    common: 'Class tools',
    actions: 'Activity controls',
    undo: 'Undo',
    redo: 'Redo',
    restart: 'Open a fresh activity',
    retry: 'Start over',
    retryBody: 'A fresh example will open in a new tab. Work in this tab stays here until you close it.',
    fresh: 'Open in a new tab',
    cancel: 'Cancel',
    disabled: 'There is nothing to undo yet.',
    original: 'Original tools',
    files: 'Files',
    desk: 'For teachers',
    close: 'Close',
    return: 'Back to activity',
    done: 'Done',
    lang: 'Switch class tools to Traditional Chinese',
    language: '繁',
    frameOnly: 'Class tools are now in English. The lesson retains its original language.',
    fullLang: 'Switched to English.',
    room: 'Teacher desk',
    plan: 'Plan',
    send: 'Assign',
    review: 'Review',
    team1: 'Individual',
    team2: 'Pairs',
    team3: 'Groups',
    length: 'Lesson time',
    minutes: 'min',
    timed: 'Suggested time',
    step0: 'Think',
    step1: 'Try',
    step2: 'Explain',
    step: 'Step',
    next: 'Next',
    prev: 'Back',
    board: 'Present',
    boardNow: 'Present here',
    second: 'Open board window',
    otherWindow: 'Board open. Share only the question window.',
    focus: 'Show board window',
    end: 'End presentation',
    hide: 'Cover',
    reveal: 'Reveal',
    covered: 'Screen covered',
    free: 'Watch the demonstration',
    start: 'Start timer',
    pause: 'Pause timer',
    clearTime: 'Restart timer',
    timeEnd: 'Time is up',
    pen: 'Pen',
    rubber: 'Clear marks',
    hideToolbar: 'Hide tools',
    view: 'View',
    question: 'Lesson question',
    penHint: 'Draw, or tap two endpoints. Your marks stay with this step.',
    presentHint: 'The board shows preset prompts and marks only. Stop sharing before you return to the desk.',
    blocked: 'Window unavailable. Choose Present to use this page.',
    onPage: 'Return to this activity after presenting.',
    showWork: 'Show current work',
    showWorkHint: 'The current work will be visible. Check names, photos and answers first.',
    nativeGuide: 'Activity guide',
    more: 'Notes and sources',
    expected: 'Outcome',
    check: 'Before class',
    choose: 'Start at',
    handout: 'Save HTML sheet',
    print: 'Preview task sheet',
    assignBody: 'Students see the chosen prompt, then enter the same example.',
    link: 'Copy task link',
    qr: 'Student task QR code',
    noLink: 'Try a student tab or save a sheet here. Use the school site on other devices.',
    noState: 'Only the activity, case and step are shared. Work and responses stay private.',
    copied: 'Link copied.',
    selectLink: 'Copy the selected address.',
    openTask: 'Start activity',
    safety: 'No responses included',
    taskHint: 'Try the activity, then open Answer. Download your PDF and return it as instructed.',
    filesTitle: 'My work',
    work: 'Export work',
    continue: 'Continue later',
    save: 'Save progress',
    open: 'Open project',
    solo: 'For my teacher',
    card: 'My response',
    cardHint: 'Read the question, respond and save a PDF.',
    fileHint: 'Projects may contain private media. Response PDFs include only the question and your answers.',
    noFile: 'You can download a written response.',
    tip: 'No autosave or automatic submission.',
    safe: 'Leave out names and personal details.',
    a0: 'My answer',
    a1: 'What I tried',
    a2: 'My evidence',
    ph0: 'I think … because …',
    ph1: 'I tried …',
    ph2: 'I observed …',
    openCard: 'Open a response',
    downloadCard: 'Download PDF',
    printCard: 'Preview',
    workCard: 'Return the original PDF yourself. It contains no project, photos or voice recordings.',
    numberedCard: 'You can open numbered Safari copies such as .dd365card-2 without renaming them.',
    nothing: 'Write your answer first.',
    wrong: 'Choose a response PDF or legacy response from this activity.',
    replace: 'Replace this answer?',
    replaceHint: 'Unsaved text for this question will be replaced. Other tasks and projects stay intact.',
    confirm: 'Replace',
    ready: 'Download started. Check your Downloads.',
    opened: 'Response opened.',
    reviewStudents: 'Compare student responses',
    unrecordedPrompt: 'The original question was not recorded.',
    restoreStepHint: 'Open these answers with the following prompt. The activity itself stays in place.',
    reviewTitle: 'Compare responses',
    collect: 'Open student work',
    moreCards: 'Add more',
    how: 'Pupils download a PDF in Answer and return it through the usual school channel. Read the PDF or select several originals here to compare.',
    accepts:
      'Up to 50 original response PDFs or older responses from this activity. Reprinted PDFs are for reading only. Cleared when the tab closes.',
    loaded: 'Loaded',
    omit: 'Skipped',
    badGroup: 'Check activity and original files. Up to 50 responses per session.',
    clearGroup: 'Clear these cards',
    areYouSure: 'Remove all responses from this tab?',
    stillThere: 'Your downloaded files will be untouched.',
    clear: 'Clear',
    blank: 'No response',
    side: 'Choose two to compare',
    response: 'Response',
    prevCard: 'Previous card',
    nextCard: 'Next card',
    error: 'This action is unavailable. Check the original toolbar.',
    challenge: 'Task sheet',
    demo: 'Enlarge activity',
    stop: 'Stop',
    status: 'Presenting',
    notice: 'Processed on this device',
    guide: 'Controls',
    shortcuts: 'On the board, use arrows to step, Space for the timer, P to mark and Esc to exit.',
    fileClass: 'Download and share',
    report: 'Response summary',
    take: 'Use this step',
    join: 'Preview as a student',
    manual: 'Return to desk',
    nativeTip: 'Use subject tools on the original stage.',
    mode: 'Display options',
    tag: 'Class',
  },
}


// Author the two presets here. A public day is presentation, the stable key travels in saved work.
import slot from '../lesson/release.json'

type Pair = Record<Locale, string>
type Task = {
  code: string, topic: Pair, ask: Pair, doIt: Pair, explain: Pair, expect: Pair, coach: Pair[],
  timing: Record<'5'|'10'|'20'|'probe'|'exit', Pair>
}
type Profile = {
  title: Pair, description: Pair, accent: string, subjectKey: string, subject: Pair, team: 1|2|3,
  limit: Pair, words: Record<string, Pair>, tasks: Task[]
}
export const activity: Profile = {
  "title": {
    "zh-HK": "香港交通沙盤",
    "en": "Hong Kong in Motion"
  },
  "description": {
    "zh-HK": "在香港地圖上選兩點，猜哪一條路線先到。比較步程、候車、車費和隧道費，改變出發時間，再用實測驗證。",
    "en": "Pick two points in Hong Kong. Compare walks, waits, fares and tolls. Change your departure and check the estimates against your own observations."
  },
  "subjectKey": "maths",
  "subject": {
    "zh-HK": "數學 · 交通與統計",
    "en": "Maths · Time and statistics"
  },
  "accent": "#006654",
  "team": 2,
  "limit": {
    "zh-HK": "請用附近地標代替住址。工作檔含選點，切勿公開。按歷史交通及班次估算，只供課堂比較，不作導航。實測須由成人陪同，停定後記錄。",
    "en": "Use a nearby landmark in place of your address. Work files contain map pins. Keep them private. Historical estimates for learning only, never navigation. Record when stationary with an adult."
  },
  "words": {},
  "tasks": [
    {
      "code": "Cross",
      "topic": {
        "zh-HK": "維港兩岸",
        "en": "Across the harbour"
      },
      "ask": {
        "zh-HK": "灣仔碼頭到尖沙咀碼頭，航行只要八分鐘，是否八分鐘便到？",
        "en": "An eight-minute crossing. Can you arrive in eight minutes?"
      },
      "doIt": {
        "zh-HK": "先猜最快及最省錢的路線。一次只改一項，例如等候時間。",
        "en": "Predict the fastest and cheapest. Change one input such as waiting time."
      },
      "explain": {
        "zh-HK": "指出一段未在船上或車上的時間，再按整段旅程比較。",
        "en": "Find time spent off the vehicle and compare the whole trip."
      },
      "expect": {
        "zh-HK": "一條路線、兩段時間及一項假設。",
        "en": "One route, two time components and one assumption."
      },
      "coach": [
        {
          "zh-HK": "選出最快路線，展開時間帳，找出等候佔多少。",
          "en": "Predict a winner and read its waiting time."
        },
        {
          "zh-HK": "四名成人同行，全組車費會否變成四倍？",
          "en": "Which costs quadruple with four adults?"
        },
        {
          "zh-HK": "找出一項令勝方改變的條件。",
          "en": "Name a condition that reverses the result."
        }
      ],
      "timing": {
        "5": {
          "zh-HK": "選出最快路線，展開時間帳，找出等候佔多少。",
          "en": "Predict a winner and read its waiting time."
        },
        "10": {
          "zh-HK": "先猜最快及最省錢的路線。一次只改一項，例如等候時間。",
          "en": "Predict the fastest and cheapest. Change one input such as waiting time."
        },
        "20": {
          "zh-HK": "比較星期二及星期日，再試不同人數。提出一個要實測的假設。",
          "en": "Compare Tuesday and Sunday, change group size and choose an assumption to measure."
        },
        "probe": {
          "zh-HK": "把全程分成步行、等候、乘搭及到達後。猜測時不要先顯示答案。",
          "en": "Break down the trip before showing totals."
        },
        "exit": {
          "zh-HK": "說明按人收費和按車收費的差異，再指出一項估算。",
          "en": "Explain a per-person and a per-car charge and identify an estimate."
        }
      }
    },
    {
      "code": "Street",
      "topic": {
        "zh-HK": "沿彌敦道",
        "en": "Nathan Road"
      },
      "ask": {
        "zh-HK": "由尖沙咀碼頭往佐敦，步行會比乘車快嗎？",
        "en": "Can walking from the pier beat a ride to Jordan?"
      },
      "doIt": {
        "zh-HK": "估計步行需時，改目的地至旺角。比較步程、等候及全程。",
        "en": "Estimate walking time. Now try Mong Kok. Compare access, waiting and the total."
      },
      "explain": {
        "zh-HK": "用距離、步速及等燈時間解釋差異。",
        "en": "Use distance, pace and crossings to explain the gap."
      },
      "expect": {
        "zh-HK": "兩個目的地的比較和一項實測計劃。",
        "en": "Compare two destinations and propose one measurement."
      },
      "coach": [
        {
          "zh-HK": "找出每段步程，分辨車程和全程。",
          "en": "Find every walking segment. Compare ride and trip."
        },
        {
          "zh-HK": "乘港鐵前是否仍要步行？如何核實？",
          "en": "Where is the walk before boarding the train?"
        },
        {
          "zh-HK": "用自己的步速估算一公里，再比較。",
          "en": "Estimate a kilometre at your own pace."
        }
      ],
      "timing": {
        "5": {
          "zh-HK": "找出每段步程，分辨車程和全程。",
          "en": "Find every walking segment. Compare ride and trip."
        },
        "10": {
          "zh-HK": "估計步行需時，改目的地至旺角。比較步程、等候及全程。",
          "en": "Estimate walking time. Now try Mong Kok. Compare access, waiting and the total."
        },
        "20": {
          "zh-HK": "在實測簿選「量度步速」。由同伴計時，記錄同一段路三次的時間，套用中位數，再比三種方式。",
          "en": "Open Measure → My walking pace. Time the same walk three times with a partner. Apply the median and compare three modes."
        },
        "probe": {
          "zh-HK": "由一公里要走多少分鐘開始，再把等燈加入。只在安全地方回顧已完成的行程。",
          "en": "Start with a kilometre. Add crossings. Review completed trips in a safe place."
        },
        "exit": {
          "zh-HK": "指出一項無法從行人路網得知的因素，提出量度方法。",
          "en": "Propose a measurement for one quantity the network cannot tell us."
        }
      }
    },
    {
      "code": "Tunnels",
      "topic": {
        "zh-HK": "三隧競賽",
        "en": "Tunnel race"
      },
      "ask": {
        "zh-HK": "路牌顯示時間最短，便一定最早到公園嗎？",
        "en": "Does the lowest sign time mean first to the park?"
      },
      "doIt": {
        "zh-HK": "先猜一條隧道，讀取路牌時間及接駁路段。再改目的地。",
        "en": "Pick a tunnel. Read sign and onward times. Change destination."
      },
      "explain": {
        "zh-HK": "用相同出發時間及終點，解釋路牌和全程的分別。",
        "en": "Hold time and destination fixed. Distinguish the sign segment from the trip."
      },
      "expect": {
        "zh-HK": "一個共同終點，兩項數值及一個限制。",
        "en": "A common destination, two values and one limit."
      },
      "coach": [
        {
          "zh-HK": "比較兩條隧道，分開路牌及接駁時間。",
          "en": "Separate sign and onward times for two tunnels."
        },
        {
          "zh-HK": "同一時刻，工作日和星期日的收費有何不同？",
          "en": "How does the toll differ on Sunday?"
        },
        {
          "zh-HK": "最快的一次是否足以代表每日？",
          "en": "Can one fast run represent every day?"
        }
      ],
      "timing": {
        "5": {
          "zh-HK": "比較兩條隧道，分開路牌及接駁時間。",
          "en": "Separate sign and onward times for two tunnels."
        },
        "10": {
          "zh-HK": "先猜一條隧道，讀取路牌時間及接駁路段。再改目的地。",
          "en": "Pick a tunnel. Read sign and onward times. Change destination."
        },
        "20": {
          "zh-HK": "選擇預算，查看七天的分布。用中位數、極差及例外日子說明選擇。",
          "en": "Set a budget. Justify a choice with median, range and one exceptional day."
        },
        "probe": {
          "zh-HK": "用手指從路牌指向隧道，再從隧道指向目的地。檢查比較是否公平。",
          "en": "Trace the sign and onward portions. Ask whether the comparison is fair."
        },
        "exit": {
          "zh-HK": "解釋七天中有多少天符合預算，並指出交通或費用的不確定性。",
          "en": "Count days within budget and describe one source of uncertainty."
        }
      }
    },
    {
      "code": "Map",
      "topic": {
        "zh-HK": "自選地圖",
        "en": "My map"
      },
      "ask": {
        "zh-HK": "由附近地標到學校，哪一條路線最早到達？",
        "en": "From a landmark near home to school, which route arrives first?"
      },
      "doIt": {
        "zh-HK": "點選地圖或以地名選擇兩點。各人先猜，再比較同一時刻出發的路線。",
        "en": "Choose two places by name or on the map. Predict, then compare routes with the same departure time."
      },
      "explain": {
        "zh-HK": "把步行及等候時間計入全程。指出一項資料和一項估算。",
        "en": "Include the walk and wait. Name one observation and one estimate."
      },
      "expect": {
        "zh-HK": "用時間和費用支持選擇，說出要實測的部分。",
        "en": "Defend a choice with minutes and dollars. Name one part to measure."
      },
      "coach": [
        {
          "zh-HK": "選擇共同地標和學校，比較最快及最省錢兩條路線。",
          "en": "Pick a shared landmark and school. Compare the fastest and least costly routes."
        },
        {
          "zh-HK": "早十五分鐘出發會早十五分鐘到達嗎？",
          "en": "If you leave 15 minutes earlier, will you arrive 15 minutes earlier?"
        },
        {
          "zh-HK": "保留起點和終點，找出令你改變選擇的一項條件。",
          "en": "Keep both pins fixed. Name one condition that would change your choice."
        }
      ],
      "timing": {
        "5": {
          "zh-HK": "選擇共同地標和學校，比較最快及最省錢兩條路線。",
          "en": "Pick a shared landmark and school. Compare the fastest and least costly routes."
        },
        "10": {
          "zh-HK": "點選地圖或以地名選擇兩點。各人先猜，再比較同一時刻出發的路線。",
          "en": "Choose two places by name or on the map. Predict, then compare routes with the same departure time."
        },
        "20": {
          "zh-HK": "兩人一組。固定兩點，比較三個時段。用平均值和極差說明結果，分辨模型及實測的差異。",
          "en": "Work in pairs. Hold both points fixed across three departures. Explain the mean and range, then distinguish measured times from estimates."
        },
        "probe": {
          "zh-HK": "用公共地標代替住址。先遮住答案，請學生指出車程以外還有哪些時間。",
          "en": "Use a public landmark. Hide results and ask what takes time outside the vehicle."
        },
        "exit": {
          "zh-HK": "只改一項條件，再用分鐘和港元解釋選擇。不要展示私人位置。",
          "en": "Change one condition. Justify the choice in minutes and dollars without showing private places."
        }
      }
    }
  ]
}
const choices = Object.fromEntries(activity.tasks.map(task => [
  task.code, { ...task, start: '#' + task.code },
]))
const facilitation = {
  byCode: Object.fromEntries(activity.tasks.map(t => [t.code,t.code])),
  library: Object.fromEntries(activity.tasks.map(t => [t.code,t.timing])),
}
export const dd365Lessons = {
  main: {
    id:slot.workKey, day:slot.day ?? '◇', view:'main', slug:slot.slug, type:slot.type,
    subject:activity.subject, team:activity.team, title:activity.title,
    accent:activity.accent, dark:false, limit:activity.limit, facilitation, choices,
    ...choices[slot.preset],
  },
}
export const workWords: Record<string,Pair> = {
  intro:{'zh-HK':'挑戰',en:'Challenge'}, evidence:{'zh-HK':'把觀察加入回應',en:'Add observation to response'},
  draft:{'zh-HK':'尚未儲存',en:'Unsaved work'}, save:{'zh-HK':'儲存作品',en:'Save work'},
  open:{'zh-HK':'開啟作品',en:'Open work'}, undo:{'zh-HK':'復原',en:'Undo'}, redo:{'zh-HK':'重做',en:'Redo'},
  saved:{'zh-HK':'已確認取得作品檔',en:'File confirmed'}, restored:{'zh-HK':'已開啟作品',en:'Work opened'},
  reset:{'zh-HK':'再試一次',en:'Try again'}, help:{'zh-HK':'玩法',en:'How it works'},
  local:{'zh-HK':'作品只留在本頁。離開前請儲存作品檔。',en:'Work stays on this page. Save a file before leaving.'},
  invalid:{'zh-HK':'無法開啟這份作品，原有進度已保留。請選擇本活動的作品檔。',en:'Choose a work file from this activity. Your work has not changed.'},
  clearTask:{'zh-HK':'要重新開始這道題目嗎？你可以按「復原」取回這一步。',en:'Start this task again? Undo will bring this step back.'},
  replace:{'zh-HK':'開啟作品會取代目前未儲存的進度。仍要開啟嗎？',en:'Open this file and replace unsaved work?'},
  changes:{'zh-HK':'選取檔案期間作品有改動，請再選一次。',en:'Your work changed while opening the file. Please choose it again.'},
  fileHint:{'zh-HK':'作品檔可繼續編輯。回應 PDF 只供分享你填寫的答案。',en:'The work file is editable. A response PDF shares the answers you enter.'},
  more:{'zh-HK':'下一題',en:'Next task'}, previous:{'zh-HK':'上一題',en:'Previous task'},
  ...activity.words,
}

// Fixed-route investigations. Keep the instructions, evidence and classroom printout in sync.
export const journeyWords: Record<string,Pair> = {
  bellTitle:{'zh-HK':'同一個鐘聲，哪條路趕得及？',en:'One bell. Which routes make it?'},
  planning:{'zh-HK':'{time} 出發，把終點當作集合地點。',en:'Leave at {time}. Treat the destination as your meeting point.'},
  allDays:{'zh-HK':'七天',en:'7 days'},
  schoolDays:{'zh-HK':'星期一至五',en:'Mon–Fri'},
  bell:{'zh-HK':'鐘聲時間',en:'Bell time'},
  early:{'zh-HK':'提早抵達',en:'Arrive early by'},
  budget:{'zh-HK':'限制全組費用',en:'Limit group cost'},
  by:{'zh-HK':'最遲抵達',en:'Arrive by'},
  planEquation:{'zh-HK':'{bell} 減 {early} → {target} 或以前',en:'{bell} less {early} → by {target}'},
  planCap:{'zh-HK':'全組上限',en:'Group limit'},
  unlimited:{'zh-HK':'只計時間',en:'Time only'},
  noData:{'zh-HK':'缺數據',en:'No data'},
  spare:{'zh-HK':'餘 {min}',en:'{min} spare'},
  late:{'zh-HK':'遲 {min}',en:'{min} late'},
  left:{'zh-HK':'餘 {cash}',en:'{cash} left'},
  over:{'zh-HK':'超額 {cash}',en:'{cash} over'},
  met:{'zh-HK':'天達標',en:'days met'},
  latest:{'zh-HK':'試由 {time} 出發',en:'Try leaving at {time}'},
  noStart:{'zh-HK':'測試時段內，沒有同一出發時間能每天達標。',en:'No single start in the tested window meets the target every day.'},
  sameStart:{'zh-HK':'目前已是最遲可行的出發時間。',en:'This is already the latest qualifying start.'},
  latestLabel:{'zh-HK':'最遲可行的出發時間',en:'Latest qualifying start'},
  arrivalLegend:{'zh-HK':'✓ 達標　× 遲到　$ 超額　×$ 兩者皆是。到達時間向上取整至分鐘。',en:'✓ Met   × Late   $ Over budget   ×$ Both. Arrivals round up to the minute.'},
  arrivalLimit:{'zh-HK':'用 2026 年 12 月 7 至 13 日的資料，每五分鐘試算一次（07:45 至 19:30）。只反映所選樣本，不能保證下次準時。',en:'Starts tested at five-minute intervals from 07:45 to 19:30 using 7–13 Dec 2026. These samples cannot guarantee a future arrival.'},
  planSave:{'zh-HK':'保留目標及目前出發時間',en:'Keep target and current start'},
  planRemove:{'zh-HK':'移除目標',en:'Remove target'},
  planEdit:{'zh-HK':'調整目標',en:'Edit target'},
  planSaved:{'zh-HK':'已保留目標。改動出發時間，看看達標天數如何改變。',en:'Target kept. Move the start time to test how many days qualify.'},
  planTried:{'zh-HK':'已改為 {time} 出發，鐘聲不變。請重新預測。',en:'Starting at {time} with the same bell. Make a fresh prediction.'},
  planRemoved:{'zh-HK':'已移除到達目標。原有路線和記錄已保留。',en:'Arrival target removed. Routes and records kept.'},
  planReminder:{'zh-HK':'已保留鐘聲目標。先猜一條路線，再查看達標天數。',en:'Bell target kept. Make a prediction to see the day counts.'},
  replayDays:{'zh-HK':'達標天數按所選日子計算，與本局排名分開。',en:'Counts cover the selected days, independently of the race ranking.'},
  planRace:{'zh-HK':'全組上限與「限額內最快」共用。改動上限後，須重新預測該局。',en:'The group limit is shared with the budget race. A new limit needs a new prediction in that race.'},
  planRange:{'zh-HK':'{period} · {title} · {limit}',en:'{period} · {title} · {limit}'},
  timing:{'zh-HK':'全程時間',en:'Trip time'},
  amount:{'zh-HK':'全組費用',en:'Group cost'},
  costUnit:{'zh-HK':'港元',en:'HKD'},
  timeUnit:{'zh-HK':'分鐘',en:'min'},
  weekly:{'zh-HK':'同一時間，跨日比較',en:'Same start, different days'},
  sameDepart:{'zh-HK':'2026 年 12 月 7 至 {end} 日，每天 {time} 出發。',en:'7–{end} Dec 2026. Leave at {time} each day.'},
  whichSteady:{'zh-HK':'哪條路線的極差最小？選一條驗證。',en:'Which route has the smallest range? Pick one to test.'},
  steadyHint:{'zh-HK':'對照最高和最低的數值。極差相同時，可有多個答案。',en:'Compare the highest and lowest values. Ties are possible.'},
  steadyRight:{'zh-HK':'你的選擇有最小的極差。',en:'Your choice has the smallest range.'},
  steadyElse:{'zh-HK':'再比較兩端的差距。',en:'Compare the gap between the two ends.'},
  smallest:{'zh-HK':'極差最小的是 {names}（{value}）。',en:'Smallest range · {names} ({value}).'},
  ranked:{'zh-HK':'由小至大排列',en:'Lowest to highest'},
  middle:{'zh-HK':'第 {n} 項是中位數',en:'Median at position {n}'},
  range:{'zh-HK':'極差',en:'Range'},
  mean:{'zh-HK':'平均數',en:'Mean'},
  median:{'zh-HK':'中位數',en:'Median'},
  winners:{'zh-HK':'勝出',en:'Wins'},
  route:{'zh-HK':'路線',en:'Route'},
  winsBy:{'zh-HK':'勝出按「{goal}」計算，並列各計一次。',en:'Wins use the “{goal}” race rule. Each tied route counts.'},
  allNumbers:{'zh-HK':'查看每天數值及勝出次數',en:'Daily values and wins'},
  weekLimit:{'zh-HK':'這是一週的模型估算。數值經四捨五入，排名按原值計算。極差小不代表最快或最省錢。',en:'One modelled week. Values are rounded for display only. A smaller range does not mean a faster or cheaper trip.'},
  dataNote:{'zh-HK':'{period} {time} · {places} · {route} · {metric}中位數 {median}，極差 {range}。',en:'{period} {time} · {places} · {route} · {metric} median {median}, range {range}.'},
  addNote:{'zh-HK':'把數據加入筆記',en:'Add figures to notes'},
  noteAdded:{'zh-HK':'已加入筆記。請寫下你的選擇和理由。',en:'Figures added. Explain your choice in your own words.'},
  noRoom:{'zh-HK':'筆記餘下空間不足。原文已保留，請先縮短筆記。',en:'There is not enough space. Shorten the note first. Your text is unchanged.'},
  csv:{'zh-HK':'下載七天數據',en:'7-day CSV'},
  weekdayCsv:{'zh-HK':'下載平日數據',en:'Mon–Fri CSV'},
  bellScope:{'zh-HK':'鐘聲試算',en:'Bell check'},
  studyScope:{'zh-HK':'統計樣本',en:'Statistical sample'},
  tollTime:{'zh-HK':'估計過隧道收費點',en:'Toll point at about'},
  paceDelta:{'zh-HK':'全程估算按未取整數值相加。',en:'Totals use unrounded times.'},
  print:{'zh-HK':'列印調查表',en:'Print report'},
  compareWait:{'zh-HK':'再等多久，才會改選另一條路？',en:'How much extra waiting changes your choice?'},
  compareWalk:{'zh-HK':'步速改變，哪條路最先到？',en:'Does a different pace change the winner?'},
  compareCar:{'zh-HK':'隧道費最低，全程也最便宜嗎？',en:'Does the lowest toll give the lowest total?'},
  extraWait:{'zh-HK':'額外候船時間',en:'Extra ferry wait'},
  speed:{'zh-HK':'步速',en:'Walking pace'},
  runningRate:{'zh-HK':'每公里行車成本',en:'Running cost per km'},
  keepTry:{'zh-HK':'用此條件重試',en:'Retry with this change'},
  scratch:{'zh-HK':'試調滑桿，原來的結果會保留至重試。',en:'Move the slider to explore. Your race stays unchanged until you retry.'},
  waiting:{'zh-HK':'等候',en:'Wait'},
  ride:{'zh-HK':'船程',en:'Crossing'},
  board:{'zh-HK':'上落船',en:'Board and exit'},
  walkKey:{'zh-HK':'步行及等燈',en:'Walk and crossings'},
  otherTime:{'zh-HK':'其餘路程',en:'Rest of trip'},
  toll:{'zh-HK':'隧道費',en:'Toll'},
  running:{'zh-HK':'行車成本',en:'Running'},
  parking:{'zh-HK':'泊車費',en:'Parking'},
  wholeCar:{'zh-HK':'每輛車只計一次隧道費、行車成本和泊車費。',en:'Count the toll, running and parking costs once per car.'},
  trialWinner:{'zh-HK':'試算 · {goal}　{result}',en:'Trial · {goal}　{result}'},
  signRead:{'zh-HK':'路牌 {sign} → 全程 {trip}',en:'Sign {sign} → full trip {trip}'},
  original:{'zh-HK':'原值',en:'Original'},
  matches:{'zh-HK':'實測中位數與本次估算相同。',en:'The measured median matches this estimate.'},
  slower:{'zh-HK':'實測中位數較本次估算慢約 {delta}。',en:'The measured median is about {delta} slower than this estimate.'},
  faster:{'zh-HK':'實測中位數較本次估算快約 {delta}。',en:'The measured median is about {delta} faster than this estimate.'},
  oneRecord:{'zh-HK':'只有一次記錄，未能比較波動。',en:'One record cannot show variation.'},
  recorded:{'zh-HK':'已加入 {route} 的實測記錄。',en:'Added a measurement for {route}.'},
  note:{'zh-HK':'你會選哪條路？用時間和費用說明理由，並指出一項限制。',en:'Which route would you choose? Use time and cost to explain, and give one limitation.'},
  realPlace:{'zh-HK':'回到自選地圖',en:'Back to My map'},
  placesTip:{'zh-HK':'用同一方法比較兩個公共地點。地圖保留原有設定，請勿輸入住址。',en:'Use the same method for two public places. Map settings stay separate. Do not enter a home address.'},
  tripTitle:{'zh-HK':'更換起點和終點',en:'Change the endpoints'},
  tripCross:{'zh-HK':'選擇灣仔與尖沙咀的公共地點。按「起」或「終」放大附近街道，看看要走多遠才到碼頭。',en:'Pick places in Wan Chai and Tsim Sha Tsui. Press S or F to see the streets. How far is the walk to the pier?'},
  tripStreet:{'zh-HK':'選擇兩個地點。按「起」或「終」找出附近的車站。把終點由佐敦站改為戲曲中心，步行會更快嗎？',en:'Pick two places. Press S or F to find nearby stations. Would walking win if you switched from Jordan to Xiqu Centre?'},
  tripTunnels:{'zh-HK':'選擇九龍及港島的公共地點。按「起」或「終」看附近街道。哪條隧道出口較近終點？',en:'Pick places in Kowloon and on Hong Kong Island. Press S or F to see nearby streets. Which tunnel exits nearest the finish?'},
  dayTitle:{'zh-HK':'設定出發時間',en:'Set the start'},
  dayTip:{'zh-HK':'按日期與時間，選擇星期幾及出發時刻。比較兩次結果時，只改一項條件。',en:'Tap the date and time to change the day or departure. Change one setting at a time for a fair comparison.'},
  goalTitle:{'zh-HK':'怎樣才算勝出？',en:'What counts as a win?'},
  goalTip:{'zh-HK':'試選「限額內最快」，再拖動全組預算。若沒有路線符合條件，也可以選「全部超出預算」。',en:'Try Within budget. Set the group limit. If nothing fits, pick All over budget.'},
  pickTitle:{'zh-HK':'選一條路線',en:'Pick a route'},
  pickTip:{'zh-HK':'先點選你的預測，再按「出發」。已有結果時，點選路線可查看分段時間和費用。',en:'Pick a route, then start the race. After the race, tap any route to inspect each part.'},
  seeTitle:{'zh-HK':'早到幾分鐘？',en:'How early?'},
  seeTip:{'zh-HK':'出發後按「趕得及嗎？」，設定鐘聲和提早抵達時間，試用能每天達標的出發時刻。',en:'After racing, open On time? Set a bell and buffer, then try a start that works across the sample.'},
  proofTitle:{'zh-HK':'用數據說明選擇',en:'Support a choice'},
  proofTip:{'zh-HK':'開啟「七天比較」，選出極差最小的路線。將數據加入筆記，再寫下理由，離開前儲存作品。',en:'Open 7 days. Find the smallest range and add the figures to your notes. Explain your choice and save your work.'},
  groupRemaining:{'zh-HK':'全組餘額 {cash}',en:'Group balance {cash}'},
  lessSecond:{'zh-HK':'不足 1 秒',en:'less than 1 s'},
  fieldLimit:{'zh-HK':'實測時段和模型的日期或時間可以不同，差距未必由路線造成。',en:'Field observations may come from another time or date. A difference need not be caused by the route.'},
  dayExcluded:{'zh-HK':'本局為週末，另列的達標天數只計星期一至五。',en:'This race is at the weekend. The day counts cover Monday to Friday only.'},

  aimFast:{'zh-HK':'哪條路線最先到達？',en:'Which route arrives first?'},
  aimPrice:{'zh-HK':'哪條路線最省錢？',en:'Which route costs least?'},
  aimLimit:{'zh-HK':'預算之內，哪條路線最快？',en:'Fastest within budget?'},
  pickWhere:{'zh-HK':'點選圖上路線或選項，再按「出發」。',en:'Tap a line on the map or pick a route, then start.'},
  panelWalk:{'zh-HK':'{dist} 米，等燈 {n} 次',en:'{dist} m and {n} crossings'},
  panelBus:{'zh-HK':'步行至車站，再等候巴士',en:'Walk to the stop and wait'},
  panelOneStop:{'zh-HK':'步行至尖沙咀站，乘車 1 站',en:'Walk to Tsim Sha Tsui, ride 1 stop'},
  panelTrain:{'zh-HK':'步行至尖沙咀站，乘車 {n} 站',en:'Walk to Tsim Sha Tsui, ride {n} stops'},
  panelBoat:{'zh-HK':'等船、上落船及航行',en:'Wait, board and cross'},
  panelRail:{'zh-HK':'前往會展站，在紅磡轉車',en:'Walk to Exhibition Centre, change at Hung Hom'},
  panelCar:{'zh-HK':'{km} 公里，另計泊車時間',en:'{km} km plus time to park'},
  panelSign:{'zh-HK':'路牌 {n} 分鐘 · 全程 {km} 公里',en:'Sign {n} min · full route {km} km'},
  raceNow:{'zh-HK':'出發 · {pick}',en:'Start · {pick}'},
  playAlong:{'zh-HK':'看看哪一段花時間',en:'Watch where the time goes'},
  yourGuess:{'zh-HK':'你的選擇','en':'Your pick'},
  resultsNow:{'zh-HK':'查看結果',en:'See results'},
  yourResult:{'zh-HK':'比較你的選擇',en:'How your pick compares'},
  timeAhead:{'zh-HK':'{lead}比{other}快 {delta}',en:'{lead} beats {other} by {delta}'},
  cheaper:{'zh-HK':'{lead}比{other}省 {cash}',en:'{lead} saves {cash} over {other}'},
  extraCost:{'zh-HK':'較快的路線全組多付 {cash}。',en:'The faster trip costs {cash} more for the group.'},
  saving:{'zh-HK':'全組還節省了 {cash}。',en:'The group also saves {cash}.'},
  equalCost:{'zh-HK':'兩條路線的全組費用相同。',en:'The group cost is the same on both routes.'},
  extraTime:{'zh-HK':'較便宜的選擇多花 {delta}。',en:'The cheaper option takes {delta} longer.'},
  savingTime:{'zh-HK':'較便宜的選擇也快 {delta}。',en:'It also arrives {delta} sooner.'},
  equalTime:{'zh-HK':'兩條路線同時到達。',en:'Both arrive at the same time.'},
  under:{'zh-HK':'{lead} 符合限額，尚餘 {cash}。',en:'{lead} fits with {cash} left.'},
  noFit:{'zh-HK':'最低費用為 {cash}，仍欠 {gap}。',en:'The lowest cost is {cash}, still {gap} over.'},
  onlyFit:{'zh-HK':'只有 {lead} 符合限額',en:'Only {lead} fits'},
  myOver:{'zh-HK':'你選的 {other} 超額 {cash}',en:'Your pick, {other}, is {cash} over'},
  draw:{'zh-HK':'{names} 並列勝出',en:'Tied winners · {names}'},
  noChange:{'zh-HK':'全組費用相同，看看時間有何不同。',en:'Same group cost. Check the times.'},
  detailHint:{'zh-HK':'點選結果查看分段時間和全組費用。',en:'Open a result for times and group costs.'},
  changeClock:{'zh-HK':'調整出發時間',en:'Edit departure'},
  marked:{'zh-HK':'示意圖 · 非導航',en:'Diagram only'},
  shortGoal:{'zh-HK':'限額內最快',en:'Budget'},
  journeyLine:{'zh-HK':'門到門估算 · 全組費用',en:'Door to door · group cost'},
  contrastTag:{'zh-HK':'這次改了甚麼？',en:'What changed?'},
  chooseOnMap:{'zh-HK':'點選圖上路線或選項。用方向鍵切換選擇，再按「出發」。',en:'Select a route on the map or use the arrow keys on the choices. Start the race.'},
  replayTip:{'zh-HK':'觀察每條路線何時等候。可隨時暫停或按「看結果」。',en:'Notice when each route has to wait. Pause or skip to Results at any time.'},
  pickAgain:{'zh-HK':'重猜',en:'Try again'},
  tripStart:{'zh-HK':'起',en:'S'},
  tripEnd:{'zh-HK':'終',en:'F'},
  pairPrompt:{'zh-HK':'情境 {tag} · {title}',en:'Case {tag} · {title}'},

}

export const keepPanel = {
  title: { 'zh-HK': '保留作品', en: 'Keep work' },
  cancel: { 'zh-HK': '取消', en: 'Cancel' },
  restored: { 'zh-HK': '已取回上次保留的作品。', en: 'Restored your work from last time.' },
  scope: { 'zh-HK': "保留路線、沙盤設定和比較記錄。只選公共地點，避免記錄住址。", en: "Keeps routes, map settings and comparisons. Use public landmarks and avoid home addresses." },
}
