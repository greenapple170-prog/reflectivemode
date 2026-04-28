import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Moon,
  Wind,
  Clock,
  LayoutGrid,
  PenTool,
  BookOpen,
  Target,
  Layers,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  X,
  Hash,
  Link as LinkIcon,
  Search,
  Calendar,
  ArrowRight,
  GitMerge,
} from 'lucide-react';

// === Design System v3.1 ===
// 注意：artifact 環境不支援 localStorage / Google Fonts @import / Tailwind 任意值
// 故改用 React state 持久化（session 內保留）+ 字體 fallback + 內聯 style
const styleTag = `
:root {
  --db-bg: #08090A;
  --db-surface: rgba(255, 255, 255, 0.015);
  --db-text: #E6EAF0;
  --db-text-muted: #525866;
  --db-accent: #8AB4F8;

  --ed-bg: #FFFFFF;
  --ed-text: #1A1A1A;
  --ed-text-secondary: #374151;
  --ed-text-muted: #9CA3AF;
  --ed-divider: rgba(0, 0, 0, 0.04);

  --emotion-cyan: #00E6FF;
  --emotion-pink: #FF66FF;
  --emotion-purple: #B829FF;
  --emotion-amber: #FFB020;
  --emotion-indigo: #4F46E5;
  --emotion-green: #10B981;
  --emotion-crimson: #E11D48;

  --motion-slow: 1000ms;
  --ease-standard: cubic-bezier(0.16, 1, 0.3, 1);
}

body {
  margin: 0;
  background-color: var(--db-bg);
  overflow-x: hidden;
}

/* === 纖細優雅 · 詩集字體系統 === */
/* 中文走細明 / 宋體 light weight；西文走 Cormorant Garamond + Crimson Text */

/* 主要襯線：標題、引文、強調 — 偏向手稿與詩集 */
.serif {
  font-family: "Cormorant Garamond", "EB Garamond", "Crimson Text",
    "Source Han Serif TC", "Noto Serif TC",
    "Songti TC", "Songti SC", "LiSong Pro", "STSong",
    "MingLiU", "PMingLiU",
    Georgia, "Times New Roman", serif;
  font-weight: 300;
  font-feature-settings: "palt", "kern", "liga";
  letter-spacing: 0.015em;
}

/* 內文襯線：長段落書寫，可讀性優先 */
.serif-body {
  font-family: "Crimson Text", "Crimson Pro", "EB Garamond",
    "Source Han Serif TC", "Noto Serif TC",
    "Songti TC", "Songti SC", "LiSong Pro", "STSong",
    "MingLiU", "PMingLiU",
    Georgia, serif;
  font-weight: 400;
  font-feature-settings: "palt", "kern", "liga", "onum";
  letter-spacing: 0.01em;
}

/* 西文無襯線：UI 標籤、數字日期 — 用 Jost 取代 Inter，更具古典氣息 */
.sans {
  font-family: "Jost", "Outfit", -apple-system, BlinkMacSystemFont,
    "Helvetica Neue", system-ui, sans-serif;
  font-weight: 300;
  letter-spacing: 0.05em;
}

.vignette::after {
  content: "";
  position: fixed;
  inset: 0;
  background: radial-gradient(circle at 50% 50%, transparent 20%, rgba(0,0,0,0.4) 100%);
  pointer-events: none;
  z-index: 5;
}

.grain::before {
  content: "";
  position: fixed;
  top: 0; left: 0; width: 100%; height: 100%;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
  opacity: 0.012;
  pointer-events: none;
  z-index: 100;
}

.perspective-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
  background-size: 60px 60px;
  transform: perspective(1000px) rotateX(60deg) translateY(-100px) translateZ(-200px);
  -webkit-mask-image: radial-gradient(ellipse at center, black, transparent 70%);
  mask-image: radial-gradient(ellipse at center, black, transparent 70%);
  opacity: 0.5;
}

.editor-container {
  max-width: 680px;
  margin: 0 auto;
  padding: 160px 40px 240px 40px;
  position: relative;
  z-index: 10;
}

.title-input {
  background: transparent;
  border: none;
  width: 100%;
  font-size: 22px;
  font-weight: 400;
  font-style: italic;
  color: var(--ed-text-secondary);
  outline: none;
  margin-bottom: 40px;
  letter-spacing: 0.04em;
}

.main-textarea {
  background: transparent;
  border: none;
  width: 100%;
  min-height: 500px;
  color: var(--ed-text);
  font-size: 18px;
  line-height: 2.0;
  letter-spacing: 0.03em;
  font-weight: 400;
  resize: none;
  outline: none;
}

.glass-card {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.09) 0%, rgba(255, 255, 255, 0.04) 100%);
  border-top: 1px solid rgba(255, 255, 255, 0.14);
  border-left: 1px solid rgba(255, 255, 255, 0.14);
  border-right: 1px solid rgba(255, 255, 255, 0.04);
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  border-radius: 20px;
  -webkit-backdrop-filter: blur(24px) saturate(160%);
  backdrop-filter: blur(24px) saturate(160%);
  box-shadow:
    0 20px 40px -10px rgba(0,0,0,0.5),
    inset 0 1px 2px rgba(255,255,255,0.10);
  transition: all 0.6s var(--ease-standard);
  position: relative;
  z-index: 10;
}

.glass-card:hover {
  transform: translateY(-4px);
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.06) 100%);
  border-top: 1px solid rgba(255, 255, 255, 0.20);
  border-left: 1px solid rgba(255, 255, 255, 0.20);
}

@keyframes float-blob {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(30px, -50px) scale(1.1); }
  66% { transform: translate(-30px, 30px) scale(0.9); }
}

.ambient-blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(100px);
  opacity: 0.2;
  z-index: 0;
  animation: float-blob 20s infinite ease-in-out;
  pointer-events: none;
}

.fade-in { animation: fadeIn 1s forwards var(--ease-standard); }
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(15px); }
  to { opacity: 1; transform: translateY(0); }
}

.auto-link-toast { animation: slideUpFade 3s forwards var(--ease-standard); }
@keyframes slideUpFade {
  0% { opacity: 0; transform: translateY(20px) translateX(-50%); }
  10% { opacity: 1; transform: translateY(0) translateX(-50%); }
  80% { opacity: 1; transform: translateY(0) translateX(-50%); }
  100% { opacity: 0; transform: translateY(-10px) translateX(-50%); }
}

.nav-active-dark {
  background: rgba(255, 255, 255, 0.06);
  color: white !important;
  box-shadow: 0 0 20px rgba(138, 180, 248, 0.1);
}

.nav-active-light {
  background: rgba(0, 0, 0, 0.03);
  color: #1A1A1A !important;
}

.archive-card {
  border-bottom: 1px solid var(--ed-divider);
  padding: 32px 0;
  transition: opacity 0.3s;
}
.archive-card:hover { opacity: 0.7; }

::-webkit-scrollbar { width: 4px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 10px; }

.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
`;

// 預設示範資料 — 設計過的 emotion 序列
// 時序由舊到新(顯示時會反轉):
// crimson, amber, cyan, indigo, amber, green, crimson, amber, cyan, pink, crimson
// 語意化:收縮→沉澱→清明 / 收縮→沉澱→清明 / 收縮→沉澱→清明 / 波動→收縮
// Top trigram: 收縮|沉澱|清明 (×3, confidence ≈ 0.33)
// 這個 pattern 的人類敘事意義:「壓力來臨 → 慢下來 → 釋然」是個具備療癒性的循環
//
// timestamp 用「相對於現在」的方式生成,確保任何時候打開都落在窗口內
const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.now();
const formatDate = (offsetDays) => {
  const d = new Date(NOW - offsetDays * DAY);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
};

const demoArchiveNotes = [
  // 最新 → 最舊 (offsetDays 從小到大)
  {
    id: 'demo11',
    date: formatDate(1),
    timestamp: NOW - 1 * DAY,
    title: '不舒服的真相',
    preview: '有些事情你早就知道,但一直假裝沒看見...',
    fullContent:
      '有些事情你早就知道,但一直假裝沒看見。\n\n今天我終於承認了那個我一直繞著走的事實。它沒有變得比較好,但至少我不再對自己撒謊了。',
    emotionId: 'crimson',
  },
  {
    id: 'demo10',
    date: formatDate(3),
    timestamp: NOW - 3 * DAY,
    title: '一場對話之後',
    preview: '今天和朋友聊了很久,從工作聊到情感...',
    fullContent:
      '今天和朋友聊了很久,從工作聊到情感。\n\n結束之後反而有點悵然 — 不是不開心,而是被攪動了一些原本沉著的東西。原來人和人的對話,本身就是一種波瀾。',
    emotionId: 'pink',
  },
  {
    id: 'demo9',
    date: formatDate(5),
    timestamp: NOW - 5 * DAY,
    title: '靜下來',
    preview: '深夜的房間有一種獨特的清醒感...',
    fullContent:
      '深夜的房間有一種獨特的清醒感。我關掉所有的提示音,泡了一杯熱茶。\n\n突然發現,原來我已經很久沒有感受過這種平靜了。',
    emotionId: 'cyan',
  },
  {
    id: 'demo8',
    date: formatDate(7),
    timestamp: NOW - 7 * DAY,
    title: '關於一種說不清的疲倦',
    preview: '那天的雨聲很大,我坐在窗邊...',
    fullContent:
      '那天的雨聲很大,我坐在窗邊看著水滴滑落。\n\n其實身體並不累,但心裡有一種被掏空的感覺。也許是因為最近有太多無法掌控的事情,讓我覺得自己像是在霧裡走路。\n\n這種疲倦,或許不是需要睡眠,而是需要靜止。',
    emotionId: 'amber',
  },
  {
    id: 'demo7',
    date: formatDate(9),
    timestamp: NOW - 9 * DAY,
    title: '那個訊息',
    preview: '收到那則訊息的瞬間,我愣住了...',
    fullContent:
      '收到那則訊息的瞬間,我愣住了。\n\n不是因為內容多麼意外,而是因為它精準地戳到了我一直在迴避的某個角落。我明明已經練習了很久要不在乎,但身體比腦袋誠實。',
    emotionId: 'crimson',
  },
  {
    id: 'demo6',
    date: formatDate(11),
    timestamp: NOW - 11 * DAY,
    title: '萌生',
    preview: '今天早上散步時,看到去年種下的多肉開花了...',
    fullContent:
      '今天早上散步時,看到去年種下的多肉開花了。\n\n好小好小的一朵,白色的。我想起當初也沒抱什麼期待,只是隨手種下。原來不期待時,反而會收到禮物。',
    emotionId: 'green',
  },
  {
    id: 'demo5',
    date: formatDate(13),
    timestamp: NOW - 13 * DAY,
    title: '雨夜的反思',
    preview: '雨下了一整晚。我把窗戶打開一點...',
    fullContent:
      '雨下了一整晚。我把窗戶打開一點,讓潮濕的空氣進來。\n\n最近一直處在一種低耗模式 — 不悲傷,但也提不起勁。也許這就是身體在告訴我,需要慢下來了。',
    emotionId: 'amber',
  },
  {
    id: 'demo4',
    date: formatDate(15),
    timestamp: NOW - 15 * DAY,
    title: '為何不回信',
    preview: '已經三天了。我反覆想過要怎麼回覆...',
    fullContent:
      '已經三天了。我反覆想過要怎麼回覆,但每次打開對話框,又都把字刪掉。\n\n或許並不是不知道該說什麼,而是還不確定自己想要什麼。',
    emotionId: 'indigo',
  },
  {
    id: 'demo3',
    date: formatDate(17),
    timestamp: NOW - 17 * DAY,
    title: '自由的形狀',
    preview: '有時候我覺得自由是一場長跑,呼吸卻異常平穩...',
    fullContent:
      '有時候我覺得自由是一場長跑,呼吸卻異常平穩。\n\n當我不再試圖抓住所有東西時,反而覺得擁有了全世界。今晚的風很涼,我突然意識到,原來放下控制欲,就是自由的開始。',
    emotionId: 'cyan',
  },
  {
    id: 'demo2',
    date: formatDate(19),
    timestamp: NOW - 19 * DAY,
    title: '獨處的價值',
    preview: '今晚一個人待著,沒有打開任何訊息...',
    fullContent:
      '今晚一個人待著,沒有打開任何訊息。\n\n我發現自己其實很享受這種狀態 — 不被任何外在期待牽動的時刻。也許獨處不是逃避,而是一種校準。',
    emotionId: 'amber',
  },
  {
    id: 'demo1',
    date: formatDate(21),
    timestamp: NOW - 21 * DAY,
    title: '冒牌者症候群',
    preview: '對自己誠實是一件很難的事,但今天我試著...',
    fullContent:
      '對自己誠實是一件很難的事,但今天我試著面對那個不斷逃避的自己。\n\n我害怕失敗,害怕被看穿。不想面對這種恐懼。但當我把它寫下來的這一刻,那種拉扯感似乎減弱了一些。',
    emotionId: 'crimson',
  },
];

const emotions = [
  { id: 'cyan', color: 'var(--emotion-cyan)', rawColor: '#00E6FF', label: '頓悟' },
  { id: 'pink', color: 'var(--emotion-pink)', rawColor: '#FF66FF', label: '悸動' },
  { id: 'purple', color: 'var(--emotion-purple)', rawColor: '#B829FF', label: '暮光' },
  { id: 'amber', color: 'var(--emotion-amber)', rawColor: '#FFB020', label: '沉澱' },
  { id: 'indigo', color: 'var(--emotion-indigo)', rawColor: '#4F46E5', label: '理性' },
  { id: 'green', color: 'var(--emotion-green)', rawColor: '#10B981', label: '萌芽' },
  { id: 'crimson', color: 'var(--emotion-crimson)', rawColor: '#E11D48', label: '深刻' },
];

// === 內在軌跡 v0:emotion 語意分組 ===
// 把 7 種情緒降到 4 個語意類別,降低 trigram 稀疏性
// 7^3 = 343 種組合 -> 4^3 = 64 種,~10 篇就有機會看到 pattern
const emotionMeta = {
  cyan:    { semantic: '清明', semanticColor: 'var(--emotion-cyan)' },
  green:   { semantic: '清明', semanticColor: 'var(--emotion-green)' },
  amber:   { semantic: '沉澱', semanticColor: 'var(--emotion-amber)' },
  pink:    { semantic: '波動', semanticColor: 'var(--emotion-pink)' },
  purple:  { semantic: '波動', semanticColor: 'var(--emotion-purple)' },
  indigo:  { semantic: '收縮', semanticColor: 'var(--emotion-indigo)' },
  crimson: { semantic: '收縮', semanticColor: 'var(--emotion-crimson)' },
};

// 語意類別到代表色 — 用於卡片顯示時的視覺一致性
const semanticToColor = {
  '清明': 'var(--emotion-cyan)',
  '沉澱': 'var(--emotion-amber)',
  '波動': 'var(--emotion-pink)',
  '收縮': 'var(--emotion-indigo)',
};

// ====================================================
// === NLP Pipeline (繁體中文斷詞 + 詞分類) ===
// ====================================================
// 採用瀏覽器原生 Intl.Segmenter:零依賴、零下載
// Chrome 87+, Safari 14.1+, Edge 87+ 都支援
// 對繁中分詞效果意外地好,足以支撐 v0 的所有 NLP 模組

/**
 * 中文停用詞表 — 過濾掉沒有資訊量的虛詞
 * 不追求完整,只列實測會干擾 TF-IDF 結果的高頻虛詞
 */
const STOPWORDS = new Set([
  // 代詞
  '我', '你', '他', '她', '它', '我們', '你們', '他們', '自己', '人',
  '這', '那', '這個', '那個', '這些', '那些', '這種', '那種', '這樣', '那樣',
  '哪', '哪個', '什麼', '怎麼', '為什麼', '為何', '誰',
  // 助詞 / 連接詞 / 副詞
  '的', '了', '是', '在', '有', '和', '或', '但', '而', '也', '都', '就',
  '又', '再', '才', '已經', '正在', '會', '能', '可以', '要', '需要',
  '不', '沒', '沒有', '不是', '不會', '不能', '不要', '不想', '不過',
  '很', '太', '更', '最', '比較', '非常', '十分', '稍微', '略微',
  '把', '被', '給', '對', '從', '向', '往', '到', '由', '於', '與',
  '一', '二', '三', '四', '五', '六', '七', '八', '九', '十',
  '個', '些', '點', '次', '回', '下', '上', '裡', '外', '中', '內',
  '所以', '因為', '如果', '雖然', '但是', '然後', '接著',
  '其實', '或許', '可能', '也許', '大概', '應該', '當然', '反而',
  '還', '還是', '還有', '另外', '此外', '此時', '此刻', '當時', '當',
  '今天', '昨天', '明天', '現在', '時候', '時', '時間', '一直', '剛剛',
  '一個', '一種', '一些', '所有', '每個', '幾個', '一件', '幾乎',
  '說', '想', '覺得', '知道', '看到', '聽到', '看著', '聽著',
  '事', '事情', '東西', '地方', '原來', '本來', '變得', '變成',
  // 額外常見副詞 / 程度詞 / 動作輔助
  '有些', '一些', '一點', '一下', '有點', '稍微', '剛好',
  '早就', '已經', '終於', '突然', '忽然', '漸漸', '慢慢',
  '假裝', '試著', '繼續', '開始', '停止', '結束',
  '很大', '很小', '很久', '很多', '很少', '很難', '很容易',
  '看見', '聽見', '想到', '見到',
  '至少', '至於', '至於', '甚至', '尤其',
  '一件', '一場', '一段', '一刻', '一切',
  '不再', '不斷', '不停', '不住',
  '而是', '而已', '只是', '只有', '只要',
  '誠實', // (這詞偏中性,且常以「對自己誠實」這種短語出現,不是核心關鍵詞)
  '看穿', '看著', '看見',
  '坐在', '站在', '躺在',
  '並不', '並非', '並且',
  '左右', '前後', '之間', '之內', '之外', '之中', '之後', '之前',
  '深沉', // 已在情緒詞表
  // TF-IDF 測試補充 — 通用動作/名詞,不代表個人信念
  '任何', '不確定', '內容', '意外', '角落', '在乎',
  '愣住', '反覆', '練習', '迴避',
  '打開', '關掉', '種下', '刪掉', '散步',
  '今晚', '最近', '那天', '精準',
  // 第二輪 TF-IDF 測試補充
  '什麼', '需要', '原來', '提不起勁', '低耗',
  '誠實', '事實', '繞著',
  // 第三輪補充 — 仍然通用的詞
  '這種', '就是', '身體', '腦袋', '雨聲', '房間', '深夜',
  '控制欲', '對話', '波瀾', '模式', '狀態', '感覺',
  '禮物', '隨手', '當初',
]);

/**
 * 情緒詞詞庫 — v0 用 hardcoded list
 * 未來可以擴充為從 senticnet / NTU sentiment lexicon 等資源載入
 * 分類:正面情緒、負面情緒、中性情緒/狀態
 */
const EMOTION_LEXICON = new Set([
  // 負面情緒
  '疲倦', '疲憊', '累', '無力', '空', '空虛', '掏空', '失落', '低落',
  '害怕', '恐懼', '焦慮', '擔心', '緊張', '不安', '惶恐',
  '難過', '傷心', '悲傷', '痛苦', '心痛', '受傷', '委屈',
  '生氣', '憤怒', '不爽', '煩躁', '挫折', '受挫', '無奈',
  '孤獨', '寂寞', '孤單', '疏離', '隔閡', '冷漠',
  '羞愧', '羞恥', '罪惡', '愧疚', '懊悔', '後悔',
  '迷茫', '困惑', '矛盾', '掙扎', '糾結', '拉扯',
  '逃避', '退縮', '抗拒', '排斥', '厭倦', '厭煩',
  // 正面情緒
  '快樂', '開心', '愉悅', '喜悅', '幸福', '滿足', '欣慰',
  '平靜', '寧靜', '安詳', '安心', '踏實', '放鬆', '舒服',
  '清醒', '清明', '透徹', '通透', '釋然', '釋懷', '解脫',
  '感動', '感激', '感謝', '溫暖', '溫柔', '柔軟',
  '興奮', '雀躍', '激動', '熱血', '充實', '飽滿',
  // 中性 / 狀態
  '靜止', '沉澱', '安靜', '深沉', '深刻',
  '波動', '悸動', '震動', '攪動',
  '頓悟', '領悟', '醒覺', '察覺', '發現',
]);

/**
 * 對象/具體名詞啟發式 — v0 用簡單規則:
 * 1. 詞長 >= 2 字且不在 STOPWORDS 和 EMOTION_LEXICON 中
 * 2. 不是純動詞(這部分 v0 暫不處理,接受誤差)
 * 結果會偏寬鬆,但作為「認知盲點」的對象詞已經夠用
 */
function isLikelyObjectWord(token) {
  if (token.length < 2) return false;
  if (STOPWORDS.has(token)) return false;
  if (EMOTION_LEXICON.has(token)) return false;
  // 過濾純標點 / 純數字 / 純空白(用 Unicode-aware regex,否則中文會被誤判)
  if (/^[\p{P}\p{N}\p{Z}]+$/u.test(token)) return false;
  // 過濾純英文(個人日記偶爾有英文,先簡化掉)
  if (/^[a-zA-Z]+$/.test(token)) return false;
  return true;
}

/**
 * 斷詞核心 — 使用 Intl.Segmenter
 * fallback 機制:若瀏覽器不支援,回傳空陣列,不阻塞 UI
 */
let _segmenterCache = null;
function getSegmenter() {
  if (_segmenterCache !== null) return _segmenterCache;
  try {
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
      _segmenterCache = new Intl.Segmenter('zh-TW', { granularity: 'word' });
      return _segmenterCache;
    }
  } catch (e) {
    // ignore
  }
  _segmenterCache = false;
  return false;
}

function tokenize(text) {
  if (!text || typeof text !== 'string') return [];
  const segmenter = getSegmenter();
  if (!segmenter) return []; // 不支援的瀏覽器,優雅降級

  return [...segmenter.segment(text)]
    .filter(s => s.isWordLike)
    .map(s => s.segment.trim())
    .filter(t => t.length > 0);
}

/**
 * 從 fullContent 計算所有衍生欄位
 * @param {string} text - 筆記原文
 * @returns {Object} { tokens, emotionWords, objectWords }
 */
function analyzeText(text) {
  const allTokens = tokenize(text);

  // 過濾 stopwords 後的有意義 tokens
  const tokens = allTokens.filter(t => !STOPWORDS.has(t) && t.length >= 2);

  // 情緒詞:在 EMOTION_LEXICON 內的所有 token(保留重複,因為 TF 計算需要)
  const emotionWords = allTokens.filter(t => EMOTION_LEXICON.has(t));

  // 對象詞:啟發式判斷
  const objectWords = allTokens.filter(isLikelyObjectWord);

  return { tokens, emotionWords, objectWords };
}

/**
 * 為單篇 note 補上分析欄位(若已有則不重算)
 * 這是 schema migration 的核心
 */
function ensureAnalyzed(note) {
  if (note.tokens && note.emotionWords && note.objectWords) {
    return note; // 已分析過,直接 return
  }
  const analyzed = analyzeText(note.fullContent || '');
  return {
    ...note,
    timestamp: note.timestamp || Date.now(),
    tokens: analyzed.tokens,
    emotionWords: analyzed.emotionWords,
    objectWords: analyzed.objectWords,
  };
}

/**
 * 對整批筆記做 migration
 * 用於 app 啟動時補齊舊資料
 */
function migrateNotes(notes) {
  return notes.map(ensureAnalyzed);
}

/**
 * 從筆記陣列萃取「內在軌跡」trigram pattern
 *
 * @param {Array} notes - 筆記陣列,需含 timestamp 和 emotionId
 * @param {Object} options
 * @param {number} options.windowDays - 取多少天內的筆記(預設 14)
 * @param {number} options.minNotes - 最少需要幾篇才開始分析(預設 5)
 * @param {number} options.minCount - top trigram 至少出現幾次(預設 2)
 * @param {number} options.minSignificance - top trigram 佔比閾值(預設 0.25)
 * @returns {Object} { status, ... }
 *   status === 'insufficient_data':資料不足,顯示空狀態
 *   status === 'no_pattern':資料夠但無顯著 pattern,顯示「尋找節奏中」
 *   status === 'found':找到 pattern,顯示三段式
 */
// ====================================================
// === 信念提煉 v0:TF-IDF 跨筆記關鍵詞萃取 ===
// ====================================================

/**
 * 這些詞即使通過 STOPWORDS 過濾,也不應算作「信念詞」
 * 以下幾類:通用動作動詞、感知動詞、時間地點詞、片語殘留
 */
const BELIEF_BLACKLIST = new Set([
  // 感知 / 動作動詞(這類詞人人的日記都有)
  '發現', '感受', '意識', '練習', '享受', '牽動', '掌控',
  // 情緒詞已由 EMOTION_LEXICON 處理,信念提煉不重複
  ...Array.from(EMOTION_LEXICON),
  // 關係 / 社交名詞 — v0 先排除,避免「朋友」「情感」混入核心信念
  '朋友', '情感', '工作',
]);

/**
 * 從筆記陣列萃取信念關鍵詞 (TF-IDF)
 *
 * @param {Array} notes — 需含 tokens 欄位(由 analyzeText 生成)
 * @param {Object} options
 *   minCount    {number} 詞至少出現幾次才列入(default: 2)
 *   topN        {number} 最多回傳幾個關鍵詞(default: 3)
 *   minNotes    {number} 至少需要幾篇筆記才開始分析(default: 5)
 * @returns {{ status, keywords, totalNotes }}
 *   status: 'found' | 'insufficient_data' | 'no_signal'
 *   keywords: [{ word, score, count, docFreq }]
 */
// ====================================================
// === 問句生成:用 trajectory + beliefs 動態合成召喚語 ===
// ====================================================

/**
 * 四種情緒語意 × 各 5 個問句模板
 * {keyword} 會被 beliefs.keywords[0].word 替換
 * 若 beliefs 尚未就緒,用預設詞「這件事」填入
 */
const INVITATION_TEMPLATES = {
  收縮: [
    '那個讓你慢慢收緊的「{keyword}」，是從哪裡開始的？',
    '最近反覆浮現的「{keyword}」，有一個起點嗎？',
    '你正在承受的「{keyword}」，最早是誰放進來的？',
    '那份關於「{keyword}」的重量，是怎麼落在你身上的？',
    '當你想到「{keyword}」時，第一個畫面從哪裡來？',
  ],
  沉澱: [
    '關於「{keyword}」，還有什麼在你心裡沒有說完？',
    '你和「{keyword}」之間，好像還停著一段話？',
    '這段關於「{keyword}」的感覺，還在等什麼變得清楚？',
    '你把「{keyword}」放在心裡哪個位置，還沒動它？',
    '如果再多一點時間，「{keyword}」會變成什麼？',
  ],
  清明: [
    '當「{keyword}」變得清楚時，你最先感覺到的是什麼？',
    '這次關於「{keyword}」的理解，讓你變得不一樣了嗎？',
    '你會怎麼記住現在這個關於「{keyword}」的狀態？',
    '這份看見「{keyword}」的感覺，你想留下來嗎？',
    '如果把「{keyword}」說給過去的自己聽，你會怎麼說？',
  ],
  波動: [
    '最近被「{keyword}」牽動的那一下，是什麼感覺？',
    '那個讓你反覆想起「{keyword}」的瞬間，是哪一刻？',
    '你對「{keyword}」的反應，好像比平常更強，是嗎？',
    '「{keyword}」靠近時，你身體先知道了什麼？',
    '有一種關於「{keyword}」的騷動，還沒被說出來？',
  ],
};

/** 無資料時的 fallback 問句（不含 keyword） */
const FALLBACK_INVITATIONS = [
  '今天，有什麼在你心裡停留？',
  '有什麼話，你還沒說出口？',
  '此刻，你把自己放在哪裡？',
  '你最近的重量，是從哪裡來的？',
];

/**
 * 從 trajectory 和 beliefs 合成一句問句
 *
 * @param {Object} trajectory — 來自 extractTrajectory()
 * @param {Object} beliefs    — 來自 extractBeliefs()
 * @returns {{ text: string, semantic: string|null, keyword: string|null }}
 */
function generateInvitation(trajectory, beliefs) {
  // 取得最後一個情緒語意（pattern 的第三段）
  const lastSemantic =
    trajectory.status === 'found' && trajectory.pattern?.length === 3
      ? trajectory.pattern[2]   // 「收縮 → 沉澱 → 清明」的「清明」
      : null;

  // 取得信念關鍵詞
  const keyword =
    beliefs.status === 'found' && beliefs.keywords?.length > 0
      ? beliefs.keywords[0].word
      : null;

  // 若沒有軌跡資料，走 fallback
  if (!lastSemantic || !INVITATION_TEMPLATES[lastSemantic]) {
    const idx = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % FALLBACK_INVITATIONS.length;
    return { text: FALLBACK_INVITATIONS[idx], semantic: null, keyword: null };
  }

  const templates = INVITATION_TEMPLATES[lastSemantic];

  // 用「今天是哪天」決定輪換哪個模板（每天換一句，避免每次進來都一樣）
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % templates.length;
  const template = templates[dayIndex];

  // 填入 keyword，若沒有就用「這件事」
  const text = template.replace('{keyword}', keyword || '這件事');

  return { text, semantic: lastSemantic, keyword };
}

function extractBeliefs(notes, options = {}) {
  const {
    minCount = 2,
    topN = 3,
    minNotes = 5,
  } = options;

  // 只用有 tokens 的筆記(migration 後都有,新篇 auto-save 後也有)
  const validNotes = notes.filter(n => Array.isArray(n.tokens) && n.tokens.length > 0);

  if (validNotes.length < minNotes) {
    return { status: 'insufficient_data', count: validNotes.length, needed: minNotes };
  }

  const N = validNotes.length;

  // 跨文件統計:每個詞的總出現次數 + 出現在幾篇
  const globalCount = {};
  const docFreq = {};

  validNotes.forEach(note => {
    const seen = new Set();
    note.tokens.forEach(t => {
      if (BELIEF_BLACKLIST.has(t)) return;
      globalCount[t] = (globalCount[t] || 0) + 1;
      if (!seen.has(t)) {
        docFreq[t] = (docFreq[t] || 0) + 1;
        seen.add(t);
      }
    });
  });

  const totalTokens = Object.values(globalCount).reduce((a, b) => a + b, 0);
  if (totalTokens === 0) return { status: 'no_signal', totalNotes: N };

  // 計算 score = corpus-level TF × IDF
  // corpus-level TF(t) = globalCount[t] / totalTokens
  // IDF(t) = log((N+1) / (docFreq[t]+1))
  const scored = Object.keys(globalCount).map(t => ({
    word: t,
    score: (globalCount[t] / totalTokens) * Math.log((N + 1) / ((docFreq[t] || 0) + 1)),
    count: globalCount[t],
    docFreq: docFreq[t] || 0,
  }));

  // 優先取 count >= minCount 的詞
  const primary = scored
    .filter(x => x.count >= minCount)
    .sort((a, b) => b.score - a.score);

  const keywords = primary.slice(0, topN);

  // 若不足 topN,從 count=1 的高 IDF 詞補充(「個人私語言」)
  if (keywords.length < topN) {
    const supplemental = scored
      .filter(x => x.count === 1 && !EMOTION_LEXICON.has(x.word))
      .sort((a, b) => b.score - a.score);

    for (const s of supplemental) {
      if (keywords.length >= topN) break;
      if (!keywords.find(k => k.word === s.word)) keywords.push(s);
    }
  }

  if (keywords.length === 0) {
    return { status: 'no_signal', totalNotes: N };
  }

  return {
    status: 'found',
    keywords,          // [{ word, score, count, docFreq }]
    totalNotes: N,
  };
}

function extractTrajectory(notes, options = {}) {
  const {
    windowDays = 30,
    minNotes = 5,
    minCount = 2,
    minSignificance = 0.25,
  } = options;

  const now = Date.now();
  const windowMs = windowDays * 24 * 60 * 60 * 1000;

  // 過濾時間窗口內、有 emotionId 的筆記
  const recent = notes
    .filter(n => n.emotionId && n.timestamp && (now - n.timestamp) <= windowMs)
    .sort((a, b) => a.timestamp - b.timestamp); // 時序正向(舊→新)

  // 分支 1:資料不足
  if (recent.length < minNotes) {
    return {
      status: 'insufficient_data',
      count: recent.length,
      needed: minNotes,
    };
  }

  // 把 emotionId 序列轉為語意類別序列
  const sequence = recent.map(n => ({
    semantic: emotionMeta[n.emotionId]?.semantic || '沉澱',
    noteId: n.id,
  }));

  // 滑動視窗計算 trigram 頻率
  const trigrams = {};
  for (let i = 0; i <= sequence.length - 3; i++) {
    const window = sequence.slice(i, i + 3);
    const key = window.map(w => w.semantic).join('|');
    if (!trigrams[key]) {
      trigrams[key] = { count: 0, sourceNoteIds: new Set() };
    }
    trigrams[key].count += 1;
    window.forEach(w => trigrams[key].sourceNoteIds.add(w.noteId));
  }

  const totalTrigrams = sequence.length - 2;
  const sorted = Object.entries(trigrams).sort(
    (a, b) => b[1].count - a[1].count
  );

  if (sorted.length === 0) {
    return { status: 'no_pattern', sequence };
  }

  const [topKey, topData] = sorted[0];
  const significance = topData.count / totalTrigrams;

  // 分支 2:有資料但找不到顯著 pattern
  if (topData.count < minCount || significance < minSignificance) {
    // 計算最頻繁的單一語意狀態,給「主要停留在 X」用
    const singleCount = {};
    sequence.forEach(s => {
      singleCount[s.semantic] = (singleCount[s.semantic] || 0) + 1;
    });
    const dominantSingle = Object.entries(singleCount).sort(
      (a, b) => b[1] - a[1]
    )[0][0];

    return {
      status: 'no_pattern',
      dominantSingle,
      totalNotes: recent.length,
    };
  }

  // 分支 3:找到顯著 pattern
  return {
    status: 'found',
    pattern: topKey.split('|'),         // ['收縮', '沉澱', '清明']
    count: topData.count,
    confidence: significance,
    sourceNoteIds: Array.from(topData.sourceNoteIds),
    totalNotes: recent.length,
    windowDays,
  };
}

const App = () => {
  // === 視圖狀態 ===
  const [view, setView] = useState('dashboard');

  // === 資料狀態（artifact 環境內保留於 React state；正式環境可接 localStorage）===
  const [notes, setNotes] = useState(() => migrateNotes(demoArchiveNotes));
  const [currentNoteId, setCurrentNoteId] = useState(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [emotion, setEmotion] = useState('amber');
  const [tags, setTags] = useState(['疲倦', '深夜']);

  // === UI 狀態 ===
  const [showEmotionMenu, setShowEmotionMenu] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');
  const [prompt, setPrompt] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tagInput, setTagInput] = useState('');

  const [autoLinkStatus, setAutoLinkStatus] = useState(null);
  const [hasLinked, setHasLinked] = useState(false);
  const [showConceptStitch, setShowConceptStitch] = useState(false);

  // === Archive ===
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [activeEmotionFilter, setActiveEmotionFilter] = useState(null);
  const [activeReadNote, setActiveReadNote] = useState(null);
  // 從 Dashboard 跳轉到 Archive 時,標亮某些來源筆記
  const [highlightedNoteIds, setHighlightedNoteIds] = useState([]);

  const timeoutRef = useRef(null);

  // === 內在軌跡計算(useMemo,只在 notes 變動時重算)===
  const trajectory = useMemo(() => extractTrajectory(notes), [notes]);

  // === 信念提煉計算(同 trajectory,只在 notes 變動時重算)===
  const beliefs = useMemo(() => extractBeliefs(notes), [notes]);

  // === 動態問句:trajectory 最後語意 + beliefs top keyword ===
  const invitation = useMemo(
    () => generateInvitation(trajectory, beliefs),
    [trajectory, beliefs]
  );

  // === 當前 Editor 內文的即時 NLP 分析(供影子側欄顯示自動萃取的詞)===
  // debounce 不必要 — 中文斷詞在 < 1000 字內 < 5ms,完全可即時跑
  const currentAnalysis = useMemo(() => analyzeText(content), [content]);

  // === 處理「點擊軌跡卡片查看來源」===
  const handleViewTrajectorySource = () => {
    if (trajectory.status === 'found' && trajectory.sourceNoteIds.length > 0) {
      setHighlightedNoteIds(trajectory.sourceNoteIds);
      setView('archive');
    }
  };

  // 進入 Archive 後 8 秒,自動清除 highlight(避免重複進來都還亮著)
  useEffect(() => {
    if (highlightedNoteIds.length > 0 && view === 'archive') {
      const t = setTimeout(() => setHighlightedNoteIds([]), 8000);
      return () => clearTimeout(t);
    }
  }, [highlightedNoteIds, view]);

  // === 動態載入 Google Fonts（artifact 環境 @import 不可用，但 <link> 動態插入可以）===
  useEffect(() => {
    const fontUrl =
      'https://fonts.googleapis.com/css2?' +
      'family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&' +
      'family=Crimson+Text:ital,wght@0,400;0,600;1,400&' +
      'family=Jost:wght@300;400;500&' +
      'family=Noto+Serif+TC:wght@300;400;500&' +
      'display=swap';

    if (!document.querySelector(`link[href="${fontUrl}"]`)) {
      // preconnect 可以稍微加快字體載入
      const preconnect1 = document.createElement('link');
      preconnect1.rel = 'preconnect';
      preconnect1.href = 'https://fonts.googleapis.com';
      document.head.appendChild(preconnect1);

      const preconnect2 = document.createElement('link');
      preconnect2.rel = 'preconnect';
      preconnect2.href = 'https://fonts.gstatic.com';
      preconnect2.crossOrigin = 'anonymous';
      document.head.appendChild(preconnect2);

      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = fontUrl;
      document.head.appendChild(link);
    }
  }, []);

  // === 清除偵測：標題與內容皆空時，解綁 currentNoteId ===
  useEffect(() => {
    if (content.trim() === '' && title.trim() === '') {
      setCurrentNoteId(null);
    }
  }, [content, title]);

  // === 自動儲存核心邏輯 ===
  useEffect(() => {
    if (content.trim() === '' && title.trim() === '') return;

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      // 1. UI 回饋
      setSaveStatus('已留下');
      const t = setTimeout(() => setSaveStatus(''), 2000);

      // 2. AI 提問觸發
      if (content.split('\n').length > 2 || content.length > 30) {
        setPrompt('這句話，為什麼被留下？');
      }

      // 3. 同步至 notes 陣列(更新時也即時做 NLP 分析)
      setNotes((prevNotes) => {
        const updated = [...prevNotes];
        const now = new Date();
        const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(
          2,
          '0'
        )}.${String(now.getDate()).padStart(2, '0')}`;

        // 對當前 content 做 NLP 分析(每次 save 都重算,因為內容可能變了)
        const analyzed = analyzeText(content);

        if (currentNoteId) {
          const idx = updated.findIndex((n) => n.id === currentNoteId);
          if (idx > -1) {
            updated[idx] = {
              ...updated[idx],
              title: title,
              fullContent: content,
              preview: content.substring(0, 50) + '...',
              emotionId: emotion,
              tokens: analyzed.tokens,
              emotionWords: analyzed.emotionWords,
              objectWords: analyzed.objectWords,
            };
          }
        } else {
          const newId = Date.now().toString();
          setCurrentNoteId(newId);
          updated.unshift({
            id: newId,
            date: dateStr,
            timestamp: Date.now(),
            title: title,
            preview: content.substring(0, 50) + '...',
            fullContent: content,
            emotionId: emotion,
            tokens: analyzed.tokens,
            emotionWords: analyzed.emotionWords,
            objectWords: analyzed.objectWords,
          });
        }
        return updated;
      });

      return () => clearTimeout(t);
    }, 2000);

    // 織網體驗：關鍵字自動連線
    if (content.includes('疲倦') && !hasLinked) {
      setAutoLinkStatus('疲倦');
      setHasLinked(true);
      setTimeout(() => setAutoLinkStatus(null), 3000);
    }

    // 概念縫合提示
    if (content.includes('不想面對') && !showConceptStitch) {
      setShowConceptStitch(true);
      if (!sidebarOpen && view === 'editor') setSidebarOpen(true);
    }

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, title, emotion]);

  // 標籤輸入
  const handleAddTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim() !== '') {
      const newTag = tagInput.trim();
      if (!tags.includes(newTag)) setTags([...tags, newTag]);
      setTagInput('');
    }
  };

  const currentEmotionColor = emotions.find((e) => e.id === emotion)?.color;

  // 過濾邏輯
  const filteredNotes = notes.filter((note) => {
    const matchSearch =
      !searchQuery ||
      note.title?.includes(searchQuery) ||
      note.fullContent?.includes(searchQuery);
    const matchEmotion = activeEmotionFilter ? note.emotionId === activeEmotionFilter : true;
    return matchSearch && matchEmotion;
  });

  // 接續舊思緒
  const handleContinueWriting = (note) => {
    setTitle(note.title === '無標題' ? '' : note.title || '');
    setContent((note.fullContent || '') + '\n\n');
    setEmotion(note.emotionId);
    setCurrentNoteId(note.id);
    setActiveReadNote(null);
    setView('editor');
    setHasLinked(false);
    setShowConceptStitch(false);
  };

  const isDark = view === 'dashboard';

  return (
    <div
      className={`grain ${isDark ? 'vignette' : ''}`}
      style={{
        minHeight: '100vh',
        backgroundColor: isDark ? '#08090A' : '#FFFFFF',
        transition: 'background-color 1s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: styleTag }} />

      {/* ==================== 🌌 DASHBOARD ==================== */}
      {view === 'dashboard' && (
        <div
          className="fade-in serif"
          style={{
            maxWidth: '1440px',
            margin: '0 auto',
            padding: '96px 80px 128px',
            color: 'var(--db-text)',
            position: 'relative',
            zIndex: 10,
            overflow: 'hidden',
          }}
        >
          <div
            className="ambient-blob"
            style={{
              top: '15%',
              left: '5%',
              width: '400px',
              height: '400px',
              background: 'var(--emotion-indigo)',
            }}
          />
          <div
            className="ambient-blob"
            style={{
              top: '40%',
              right: '10%',
              width: '350px',
              height: '350px',
              background: 'var(--emotion-purple)',
              animationDelay: '-5s',
            }}
          />
          <div
            className="ambient-blob"
            style={{
              bottom: '10%',
              left: '30%',
              width: '500px',
              height: '500px',
              background: 'var(--emotion-cyan)',
              animationDelay: '-10s',
              opacity: 0.15,
            }}
          />

          <header style={{ marginBottom: '80px', position: 'relative', zIndex: 10 }}>
            <h1
              className="serif"
              style={{
                fontSize: '30px',
                fontWeight: 300,
                fontStyle: 'italic',
                letterSpacing: '0.08em',
                opacity: 0.85,
                margin: 0,
                lineHeight: 1.5,
              }}
            >
              「今天的你，停在哪裡？」
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '24px' }}>
              <div style={{ height: '1px', width: '32px', background: 'rgba(255,255,255,0.2)' }} />
              <p
                className="sans"
                style={{
                  color: 'var(--db-text-muted)',
                  fontSize: '12px',
                  letterSpacing: '0.3em',
                  textTransform: 'uppercase',
                  margin: 0,
                }}
              >
                Subconscious Repository
              </p>
            </div>
          </header>

          <main
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '48px',
              position: 'relative',
              zIndex: 10,
            }}
          >
            {/* 🪐 星圖預覽區 */}
            <section
              className="glass-card"
              style={{ position: 'relative', height: '400px', width: '100%', overflow: 'hidden' }}
            >
              <div className="perspective-grid" />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                  <div
                    style={{
                      position: 'absolute',
                      top: '33%',
                      left: '25%',
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: 'var(--emotion-cyan)',
                      boxShadow: '0 0 15px var(--emotion-cyan)',
                      animation: 'pulse 2s infinite',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      background: 'var(--emotion-amber)',
                      boxShadow: '0 0 20px var(--emotion-amber)',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '25%',
                      right: '33%',
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: 'var(--emotion-pink)',
                      boxShadow: '0 0 15px var(--emotion-pink)',
                    }}
                  />
                  <svg
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      opacity: 0.2,
                      pointerEvents: 'none',
                    }}
                  >
                    <line
                      x1="25%"
                      y1="33%"
                      x2="50%"
                      y2="50%"
                      stroke="var(--emotion-cyan)"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                    />
                    <line
                      x1="50%"
                      y1="50%"
                      x2="66%"
                      y2="75%"
                      stroke="var(--emotion-pink)"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                    />
                  </svg>
                </div>
              </div>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(to top, #08090A, transparent 60%, transparent)',
                  opacity: 0.6,
                  pointerEvents: 'none',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: '48px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  textAlign: 'center',
                }}
              >
                <p
                  className="serif"
                  style={{
                    fontSize: '11px',
                    letterSpacing: '0.6em',
                    textTransform: 'uppercase',
                    color: 'var(--db-text-muted)',
                    opacity: 0.6,
                    margin: 0,
                  }}
                >
                  深度連結已建立
                </p>
              </div>
            </section>

            {/* 🧠 心智模型萃取 */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: '32px',
              }}
            >
              <TrajectoryCard
                trajectory={trajectory}
                onViewSource={handleViewTrajectorySource}
              />
              <BeliefCard beliefs={beliefs} />
              <MentalModelCard
                icon={<Moon size={14} style={{ color: 'var(--emotion-pink)' }} />}
                accentColor="var(--emotion-pink)"
                title="認知盲點"
                body={
                  <div
                    className="serif"
                    style={{
                      fontSize: '18px',
                      letterSpacing: '0.2em',
                      fontWeight: 300,
                      opacity: 0.6,
                    }}
                  >
                    失衡的光譜
                  </div>
                }
                desc="「你留下了許多關於『疲倦』的思緒，但似乎很少提及疲倦的具體對象。」"
              />
            </div>

            {/* 回聲與光譜 */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(12, 1fr)',
                gap: '48px',
                paddingTop: '32px',
              }}
            >
              <div
                className="glass-card"
                style={{
                  gridColumn: 'span 7',
                  padding: '48px',
                  height: '220px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span
                    className="sans"
                    style={{
                      color: 'var(--db-text-muted)',
                      fontSize: '11px',
                      letterSpacing: '0.3em',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      textTransform: 'uppercase',
                    }}
                  >
                    <Clock size={12} style={{ color: 'var(--db-accent)' }} /> 當下的回聲
                  </span>
                </div>
                <div>
                  {title && (
                    <h3
                      className="serif"
                      style={{
                        fontSize: '12px',
                        color: 'var(--db-text-muted)',
                        marginBottom: '12px',
                        letterSpacing: '0.1em',
                        opacity: 0.6,
                        fontStyle: 'italic',
                      }}
                    >
                      《{title}》
                    </h3>
                  )}
                  <p
                    className="serif line-clamp-2"
                    style={{
                      fontSize: '18px',
                      fontWeight: 300,
                      fontStyle: 'italic',
                      opacity: 0.9,
                      lineHeight: 1.9,
                      margin: 0,
                    }}
                  >
                    {content || '尚未有新的文字被留下。'}
                  </p>
                </div>
              </div>

              <div
                className="glass-card"
                style={{
                  gridColumn: 'span 5',
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: 'none',
                  height: '220px',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    opacity: 0.4,
                    background:
                      'radial-gradient(circle at 15% 50%, var(--emotion-purple), transparent 40%), radial-gradient(circle at 85% 50%, var(--emotion-cyan), transparent 40%), radial-gradient(circle at 50% 50%, var(--emotion-amber), transparent 60%)',
                  }}
                />
                <div style={{ position: 'relative', zIndex: 10, textAlign: 'center' }}>
                  <h3
                    className="serif"
                    style={{
                      fontSize: '18px',
                      opacity: 0.8,
                      fontWeight: 300,
                      letterSpacing: '0.2em',
                      margin: 0,
                    }}
                  >
                    最近的你，在明與暗之間停留
                  </h3>
                  <div
                    className="sans"
                    style={{
                      marginTop: '16px',
                      fontSize: '11px',
                      letterSpacing: '0.6em',
                      textTransform: 'uppercase',
                      color: 'var(--db-text-muted)',
                      opacity: 0.5,
                      fontWeight: 500,
                    }}
                  >
                    Emotional Spectrum
                  </div>
                </div>
              </div>
            </div>

            <section
              style={{
                padding: '96px 0',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <button
                onClick={() => setView('editor')}
                className="serif"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'inherit',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  position: 'relative',
                }}
                onMouseEnter={(e) => {
                  const h = e.currentTarget.querySelector('h2');
                  const s = e.currentTarget.querySelector('span');
                  const l = e.currentTarget.querySelector('.under-line');
                  if (h) h.style.opacity = '1';
                  if (s) s.style.color = 'white';
                  if (l) l.style.background = 'rgba(138, 180, 248, 0.3)';
                }}
                onMouseLeave={(e) => {
                  const h = e.currentTarget.querySelector('h2');
                  const s = e.currentTarget.querySelector('span');
                  const l = e.currentTarget.querySelector('.under-line');
                  if (h) h.style.opacity = '0.6';
                  if (s) s.style.color = 'var(--db-text-muted)';
                  if (l) l.style.background = 'rgba(255,255,255,0.1)';
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: '-64px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '1px',
                    height: '48px',
                    background: 'rgba(255,255,255,0.1)',
                  }}
                />
                <h2
                  className="serif"
                  style={{
                    fontSize: '24px',
                    fontWeight: 300,
                    marginBottom: '64px',
                    opacity: 0.6,
                    transition: 'opacity 1s cubic-bezier(0.16, 1, 0.3, 1)',
                    maxWidth: '480px',
                    textAlign: 'center',
                    lineHeight: 1.7,
                  }}
                >
                  「{invitation.text}」
                </h2>
                {/* 語意來源 badge — 顯示這句問句的推導依據 */}
                {invitation.semantic && (
                  <div
                    className="sans fade-in"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '40px',
                      opacity: 0.45,
                    }}
                  >
                    <div
                      style={{
                        width: '4px',
                        height: '4px',
                        borderRadius: '50%',
                        background: semanticToColor[invitation.semantic],
                        boxShadow: `0 0 6px ${semanticToColor[invitation.semantic]}`,
                      }}
                    />
                    <span
                      style={{
                        fontSize: '10px',
                        letterSpacing: '0.25em',
                        textTransform: 'uppercase',
                        color: 'var(--db-text-muted)',
                      }}
                    >
                      基於你近期的 {invitation.semantic} 狀態
                      {invitation.keyword ? `  ·  關鍵詞「${invitation.keyword}」` : ''}
                    </span>
                  </div>
                )}

                <div style={{ position: 'relative', padding: '12px 32px', overflow: 'hidden' }}>
                  <span
                    className="sans"
                    style={{
                      fontSize: '13px',
                      letterSpacing: '0.8em',
                      color: 'var(--db-text-muted)',
                      transition: 'color 1s',
                      position: 'relative',
                      zIndex: 10,
                      textTransform: 'uppercase',
                    }}
                  >
                    進入沉浸模式
                  </span>
                  <div
                    className="under-line"
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      width: '100%',
                      height: '1px',
                      background: 'rgba(255,255,255,0.1)',
                      transition: 'background 1s',
                    }}
                  />
                </div>
              </button>
            </section>
          </main>
        </div>
      )}

      {/* ==================== 📄 EDITOR ==================== */}
      {view === 'editor' && (
        <div
          className="fade-in"
          style={{
            position: 'relative',
            minHeight: '100vh',
            color: 'var(--ed-text)',
            zIndex: 10,
          }}
        >
          <header
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100%',
              padding: '40px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              zIndex: 50,
              pointerEvents: 'none',
              boxSizing: 'border-box',
            }}
          >
            <button
              onClick={() => setView('dashboard')}
              className="sans"
              style={{
                pointerEvents: 'auto',
                background: 'transparent',
                border: 'none',
                color: 'var(--ed-text-muted)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                transition: 'color 0.3s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--ed-text)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--ed-text-muted)')}
            >
              <ChevronLeft size={16} />
              <span
                style={{
                  fontSize: '11px',
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  fontWeight: 500,
                }}
              >
                返回星圖
              </span>
            </button>
            <div
              style={{
                opacity: saveStatus ? 1 : 0,
                transition: 'opacity 1s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <span
                className="serif"
                style={{
                  fontSize: '12px',
                  letterSpacing: '0.1em',
                  color: 'var(--ed-text-muted)',
                  fontStyle: 'italic',
                }}
              >
                {saveStatus}
              </span>
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{
                pointerEvents: 'auto',
                background: 'transparent',
                border: 'none',
                color: 'var(--ed-text-muted)',
                cursor: 'pointer',
                position: 'relative',
                transition: 'color 0.3s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--ed-text)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--ed-text-muted)')}
            >
              <Layers size={20} strokeWidth={1.2} />
              {showConceptStitch && !sidebarOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '-4px',
                    right: '-4px',
                    width: '10px',
                    height: '10px',
                    background: 'var(--emotion-crimson)',
                    borderRadius: '50%',
                    border: '2px solid white',
                    animation: 'pulse 2s infinite',
                  }}
                />
              )}
            </button>
          </header>

          <main className="editor-container">
            {autoLinkStatus && (
              <div
                className="auto-link-toast serif"
                style={{
                  position: 'absolute',
                  top: '80px',
                  left: '50%',
                  zIndex: 50,
                  background: 'rgba(0,0,0,0.04)',
                  backdropFilter: 'blur(12px)',
                  padding: '12px 24px',
                  borderRadius: '9999px',
                  border: '1px solid rgba(0,0,0,0.05)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <Sparkles size={14} style={{ color: 'var(--emotion-cyan)' }} />
                <span
                  style={{
                    fontSize: '13px',
                    color: 'var(--ed-text-secondary)',
                    letterSpacing: '0.05em',
                  }}
                >
                  系統已將這句話與{' '}
                  <strong style={{ fontWeight: 600, color: 'black' }}>
                    「{autoLinkStatus}」
                  </strong>{' '}
                  星團連線
                </span>
              </div>
            )}

            {/* 左側情緒導航線 */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: '165px',
                bottom: '240px',
                width: '2px',
                background: 'rgba(0,0,0,0.03)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: '165px',
                height: '128px',
                width: '4px',
                backgroundColor: currentEmotionColor,
                opacity: 0.8,
                transition: 'all 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />

            <div style={{ position: 'relative', marginBottom: '48px' }}>
              <input
                type="text"
                className="title-input serif"
                placeholder="在此為這段思緒命名..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div style={{ position: 'relative', minHeight: '600px' }}>
              <textarea
                className="main-textarea serif-body"
                placeholder="今天，有什麼在你心裡停留？"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                autoFocus
              />

              <div
                style={{
                  height: '96px',
                  display: 'flex',
                  alignItems: 'center',
                  marginTop: '48px',
                  marginBottom: '48px',
                  borderLeft: '1px solid rgba(0,0,0,0.03)',
                  paddingLeft: '32px',
                }}
              >
                {prompt && (
                  <p
                    className="serif fade-in"
                    style={{
                      fontStyle: 'italic',
                      fontSize: '15px',
                      color: 'var(--ed-text-muted)',
                      opacity: 0.8,
                      lineHeight: 1.7,
                      margin: 0,
                    }}
                  >
                    {prompt}
                  </p>
                )}
              </div>

              <div
                style={{
                  marginTop: '64px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '32px',
                  paddingBottom: '128px',
                }}
              >
                <div style={{ position: 'relative' }}>
                  <button
                    onClick={() => setShowEmotionMenu(!showEmotionMenu)}
                    style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      transition: 'all 0.3s',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                      border: '1px solid rgba(0,0,0,0.05)',
                      backgroundColor: currentEmotionColor,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.25)')}
                    onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                  />
                  {showEmotionMenu && (
                    <div
                      className="fade-in"
                      style={{
                        position: 'absolute',
                        left: '40px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '20px',
                        background: 'white',
                        boxShadow: '0 10px 50px rgba(0,0,0,0.1)',
                        padding: '16px 24px',
                        borderRadius: '9999px',
                        border: '1px solid rgba(0,0,0,0.05)',
                        zIndex: 50,
                      }}
                    >
                      {emotions.map((emo) => (
                        <button
                          key={emo.id}
                          onClick={() => {
                            setEmotion(emo.id);
                            setShowEmotionMenu(false);
                          }}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            position: 'relative',
                            padding: 0,
                          }}
                          onMouseEnter={(e) => {
                            const dot = e.currentTarget.querySelector('.dot');
                            const lbl = e.currentTarget.querySelector('.lbl');
                            if (dot) dot.style.transform = 'scale(1.5)';
                            if (lbl) lbl.style.opacity = '1';
                          }}
                          onMouseLeave={(e) => {
                            const dot = e.currentTarget.querySelector('.dot');
                            const lbl = e.currentTarget.querySelector('.lbl');
                            if (dot) dot.style.transform = 'scale(1)';
                            if (lbl) lbl.style.opacity = '0';
                          }}
                        >
                          <div
                            className="dot"
                            style={{
                              width: '12px',
                              height: '12px',
                              borderRadius: '50%',
                              backgroundColor: emo.color,
                              transition: 'transform 0.3s',
                            }}
                          />
                          <span
                            className="lbl sans"
                            style={{
                              position: 'absolute',
                              top: '-48px',
                              left: '50%',
                              transform: 'translateX(-50%)',
                              whiteSpace: 'nowrap',
                              fontSize: '10px',
                              letterSpacing: '0.1em',
                              opacity: 0,
                              transition: 'opacity 0.3s',
                              color: 'var(--ed-text-secondary)',
                              fontWeight: 500,
                              textTransform: 'uppercase',
                            }}
                          >
                            {emo.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <span
                  className="sans"
                  style={{
                    fontSize: '11px',
                    letterSpacing: '0.4em',
                    color: 'var(--ed-text-muted)',
                    textTransform: 'uppercase',
                    fontStyle: 'italic',
                    fontWeight: 500,
                  }}
                >
                  {content.length > 0 ? '思緒已緩慢留下' : '在靜默中等待文字...'}
                </span>
              </div>
            </div>
          </main>

          {/* 影子側欄 */}
          <aside
            style={{
              position: 'fixed',
              right: 0,
              top: 0,
              height: '100%',
              width: '380px',
              background: 'white',
              borderLeft: '1px solid rgba(0,0,0,0.05)',
              padding: '64px',
              overflowY: 'auto',
              transition: 'transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
              zIndex: 60,
              boxShadow: '-10px 0 40px rgba(0,0,0,0.02)',
              transform: sidebarOpen ? 'translateX(0)' : 'translateX(100%)',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '64px', paddingBottom: '80px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '40px',
                }}
              >
                <h4
                  className="sans"
                  style={{
                    fontSize: '11px',
                    letterSpacing: '0.5em',
                    color: 'var(--ed-text-muted)',
                    textTransform: 'uppercase',
                    fontWeight: 700,
                    margin: 0,
                  }}
                >
                  影子工具
                </h4>
                <button
                  onClick={() => setSidebarOpen(false)}
                  style={{
                    padding: '8px',
                    borderRadius: '50%',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'background 0.3s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(0,0,0,0.05)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <X size={16} style={{ color: 'var(--ed-text-muted)' }} />
                </button>
              </div>

              {/* 概念縫合 */}
              {showConceptStitch && (
                <div className="fade-in">
                  <h4
                    className="sans"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      fontSize: '12px',
                      letterSpacing: '0.3em',
                      color: 'var(--emotion-crimson)',
                      textTransform: 'uppercase',
                      marginBottom: '24px',
                      fontWeight: 600,
                    }}
                  >
                    <GitMerge size={14} style={{ opacity: 0.6 }} /> 概念縫合
                  </h4>
                  <div
                    style={{
                      padding: '20px',
                      borderRadius: '16px',
                      background: 'rgba(0,0,0,0.02)',
                      border: '1px solid rgba(225, 29, 72, 0.1)',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '4px',
                        height: '100%',
                        background: 'var(--emotion-crimson)',
                        opacity: 0.5,
                      }}
                    />
                    <p
                      className="serif"
                      style={{
                        fontSize: '14px',
                        color: 'var(--ed-text-secondary)',
                        lineHeight: 1.7,
                        marginBottom: '24px',
                      }}
                    >
                      你現在寫的『不想面對』，似乎與上個月提到的『冒牌者症候群』是同一個心理模型。
                    </p>
                    <div style={{ display: 'flex', gap: '16px' }}>
                      <button
                        className="sans"
                        style={{
                          fontSize: '11px',
                          letterSpacing: '0.1em',
                          color: 'white',
                          background: 'black',
                          padding: '8px 20px',
                          borderRadius: '9999px',
                          border: 'none',
                          cursor: 'pointer',
                          transition: 'background 0.3s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = '#333')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'black')}
                      >
                        合併歸類
                      </button>
                      <button
                        onClick={() => setShowConceptStitch(false)}
                        className="sans"
                        style={{
                          fontSize: '11px',
                          letterSpacing: '0.1em',
                          color: 'var(--ed-text-muted)',
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          transition: 'color 0.3s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.color = 'black')}
                        onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--ed-text-muted)')}
                      >
                        忽略
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 思緒主題 */}
              <div>
                <h4
                  className="sans"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    fontSize: '12px',
                    letterSpacing: '0.3em',
                    color: 'var(--ed-text-muted)',
                    textTransform: 'uppercase',
                    marginBottom: '24px',
                    fontWeight: 600,
                  }}
                >
                  <Hash size={14} style={{ color: 'rgba(0,0,0,0.2)' }} /> 思緒主題
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
                  {tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="sans"
                      style={{
                        fontSize: '13px',
                        padding: '6px 16px',
                        background: 'rgba(0,0,0,0.03)',
                        borderRadius: '9999px',
                        color: 'var(--ed-text-secondary)',
                        cursor: 'pointer',
                        transition: 'background 0.3s',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(0,0,0,0.06)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(0,0,0,0.03)')}
                    >
                      {tag}
                    </span>
                  ))}
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleAddTag}
                    placeholder="+ 新增"
                    className="sans"
                    style={{
                      fontSize: '13px',
                      padding: '6px 16px',
                      border: '1px solid rgba(0,0,0,0.08)',
                      borderRadius: '9999px',
                      color: 'var(--ed-text-secondary)',
                      background: 'transparent',
                      outline: 'none',
                      width: '96px',
                      transition: 'border 0.3s',
                    }}
                    onFocus={(e) => (e.currentTarget.style.borderColor = 'rgba(0,0,0,0.2)')}
                    onBlur={(e) => (e.currentTarget.style.borderColor = 'rgba(0,0,0,0.08)')}
                  />
                </div>
              </div>

              {/* 自動萃取(NLP pipeline 即時結果)— 僅在有內容時顯示 */}
              {(currentAnalysis.tokens.length > 0 ||
                currentAnalysis.emotionWords.length > 0) && (
                <div className="fade-in">
                  <h4
                    className="sans"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      fontSize: '12px',
                      letterSpacing: '0.3em',
                      color: 'var(--ed-text-muted)',
                      textTransform: 'uppercase',
                      marginBottom: '24px',
                      fontWeight: 600,
                    }}
                  >
                    <Sparkles size={14} style={{ color: 'var(--emotion-cyan)', opacity: 0.6 }} />{' '}
                    自動萃取
                  </h4>

                  {currentAnalysis.emotionWords.length > 0 && (
                    <div style={{ marginBottom: '16px' }}>
                      <div
                        className="sans"
                        style={{
                          fontSize: '10px',
                          color: 'var(--ed-text-muted)',
                          letterSpacing: '0.15em',
                          marginBottom: '8px',
                          opacity: 0.7,
                        }}
                      >
                        情緒
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {[...new Set(currentAnalysis.emotionWords)].slice(0, 6).map((w, i) => (
                          <span
                            key={i}
                            className="serif"
                            style={{
                              fontSize: '12px',
                              padding: '3px 10px',
                              background: 'rgba(225, 29, 72, 0.06)',
                              color: 'var(--emotion-crimson)',
                              border: '1px solid rgba(225, 29, 72, 0.15)',
                              borderRadius: '6px',
                              letterSpacing: '0.05em',
                            }}
                          >
                            {w}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {currentAnalysis.objectWords.length > 0 && (
                    <div>
                      <div
                        className="sans"
                        style={{
                          fontSize: '10px',
                          color: 'var(--ed-text-muted)',
                          letterSpacing: '0.15em',
                          marginBottom: '8px',
                          opacity: 0.7,
                        }}
                      >
                        對象
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {[...new Set(currentAnalysis.objectWords)].slice(0, 8).map((w, i) => (
                          <span
                            key={i}
                            className="serif"
                            style={{
                              fontSize: '12px',
                              padding: '3px 10px',
                              background: 'rgba(0, 0, 0, 0.025)',
                              color: 'var(--ed-text-secondary)',
                              border: '1px solid rgba(0, 0, 0, 0.06)',
                              borderRadius: '6px',
                              letterSpacing: '0.05em',
                            }}
                          >
                            {w}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {currentAnalysis.emotionWords.length === 0 &&
                    currentAnalysis.objectWords.length === 0 && (
                      <p
                        className="serif"
                        style={{
                          fontSize: '12px',
                          color: 'var(--ed-text-muted)',
                          opacity: 0.5,
                          fontStyle: 'italic',
                          margin: 0,
                        }}
                      >
                        繼續書寫,系統會慢慢辨識...
                      </p>
                    )}
                </div>
              )}

              {/* 連結的回聲 */}
              <div>
                <h4
                  className="sans"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    fontSize: '12px',
                    letterSpacing: '0.3em',
                    color: 'var(--ed-text-muted)',
                    textTransform: 'uppercase',
                    marginBottom: '32px',
                    fontWeight: 600,
                  }}
                >
                  <LinkIcon size={14} style={{ color: 'rgba(0,0,0,0.1)' }} /> 連結的回聲
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                  <div style={{ cursor: 'pointer' }}>
                    <p
                      className="serif"
                      style={{
                        fontSize: '14px',
                        color: 'var(--ed-text-secondary)',
                        opacity: 0.6,
                        fontStyle: 'italic',
                        lineHeight: 1.9,
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
                      onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.6')}
                    >
                      「那天的疲倦其實不是身體的，而是來自一種對未來的無力感...」
                    </p>
                    <p
                      className="sans"
                      style={{
                        fontSize: '10px',
                        color: 'var(--ed-text-muted)',
                        marginTop: '12px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.2em',
                        fontWeight: 500,
                      }}
                    >
                      2026.04.15 · 深夜
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* ==================== 📚 ARCHIVE ==================== */}
      {view === 'archive' && (
        <div
          className="fade-in"
          style={{
            maxWidth: '1000px',
            margin: '0 auto',
            padding: '128px 80px 160px',
            color: 'var(--ed-text)',
            position: 'relative',
            zIndex: 10,
          }}
        >
          {!activeReadNote ? (
            <>
              <header
                style={{
                  marginBottom: '96px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-end',
                  borderBottom: '1px solid rgba(0,0,0,0.05)',
                  paddingBottom: '48px',
                }}
              >
                <div>
                  <h1
                    className="serif"
                    style={{
                      fontSize: '32px',
                      fontWeight: 300,
                      letterSpacing: '0.1em',
                      margin: 0,
                    }}
                  >
                    時光圖書館
                  </h1>
                  <p
                    className="sans"
                    style={{
                      color: 'var(--ed-text-muted)',
                      fontSize: '12px',
                      marginTop: '16px',
                      letterSpacing: '0.2em',
                      textTransform: 'uppercase',
                    }}
                  >
                    重溫你留下的每一段回聲
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      borderRight: '1px solid rgba(0,0,0,0.1)',
                      paddingRight: '32px',
                    }}
                  >
                    {emotions.map((emo) => (
                      <button
                        key={emo.id}
                        onClick={() =>
                          setActiveEmotionFilter(
                            activeEmotionFilter === emo.id ? null : emo.id
                          )
                        }
                        title={emo.label}
                        style={{
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          transition: 'all 0.3s',
                          boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                          border: '1px solid rgba(0,0,0,0.05)',
                          backgroundColor: emo.color,
                          opacity:
                            activeEmotionFilter === emo.id || !activeEmotionFilter ? 1 : 0.2,
                          transform: activeEmotionFilter === emo.id ? 'scale(1.2)' : 'scale(1)',
                          cursor: 'pointer',
                          padding: 0,
                        }}
                      />
                    ))}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      color: 'var(--ed-text-muted)',
                    }}
                  >
                    <div
                      style={{
                        overflow: 'hidden',
                        transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
                        width: isSearching ? '192px' : '0',
                        opacity: isSearching ? 1 : 0,
                      }}
                    >
                      <input
                        type="text"
                        placeholder="搜尋思緒..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="sans"
                        style={{
                          width: '100%',
                          background: 'transparent',
                          border: 'none',
                          borderBottom: '1px solid rgba(0,0,0,0.2)',
                          paddingBottom: '4px',
                          fontSize: '13px',
                          outline: 'none',
                          color: 'var(--ed-text)',
                        }}
                      />
                    </div>
                    <button
                      onClick={() => setIsSearching(!isSearching)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        color: isSearching ? 'black' : 'var(--ed-text-muted)',
                        transition: 'color 0.3s',
                      }}
                    >
                      <Search size={20} strokeWidth={1.5} />
                    </button>
                    <button
                      style={{
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'var(--ed-text-muted)',
                        marginLeft: '8px',
                        transition: 'color 0.3s',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = 'black')}
                      onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--ed-text-muted)')}
                    >
                      <Calendar size={20} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </header>

              <main style={{ minHeight: '400px' }}>
                {/* 從 Dashboard 軌跡卡片跳轉來的 highlight 提示 */}
                {highlightedNoteIds.length > 0 && (
                  <div
                    className="fade-in"
                    style={{
                      marginBottom: '32px',
                      padding: '20px 24px',
                      borderRadius: '12px',
                      background: 'rgba(0, 230, 255, 0.04)',
                      border: '1px solid rgba(0, 230, 255, 0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '16px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                      }}
                    >
                      <Wind size={14} style={{ color: 'var(--emotion-cyan)' }} />
                      <span
                        className="serif"
                        style={{
                          fontSize: '14px',
                          color: 'var(--ed-text-secondary)',
                          fontStyle: 'italic',
                        }}
                      >
                        以下標亮的 {highlightedNoteIds.length} 篇,構成你的內在軌跡
                      </span>
                    </div>
                    <button
                      onClick={() => setHighlightedNoteIds([])}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'var(--ed-text-muted)',
                        padding: '4px',
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                {filteredNotes.length > 0 ? (
                  filteredNotes.map((item) => {
                    const isHighlighted = highlightedNoteIds.includes(item.id);
                    return (
                    <div
                      key={item.id}
                      onClick={() => setActiveReadNote(item)}
                      className="archive-card"
                      style={{
                        display: 'flex',
                        gap: '48px',
                        cursor: 'pointer',
                        position: 'relative',
                        background: isHighlighted
                          ? 'linear-gradient(90deg, rgba(0,230,255,0.04) 0%, transparent 80%)'
                          : 'transparent',
                        marginLeft: isHighlighted ? '-24px' : '0',
                        paddingLeft: isHighlighted ? '24px' : '0',
                        paddingRight: isHighlighted ? '24px' : '0',
                        marginRight: isHighlighted ? '-24px' : '0',
                        borderRadius: isHighlighted ? '12px' : '0',
                        transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                      onMouseEnter={(e) => {
                        const dot = e.currentTarget.querySelector('.a-dot');
                        const ttl = e.currentTarget.querySelector('.a-ttl');
                        const arr = e.currentTarget.querySelector('.a-arr');
                        if (dot) dot.style.transform = 'scale(1.5)';
                        if (ttl) ttl.style.transform = 'translateX(8px)';
                        if (arr) arr.style.transform = 'translateX(4px)';
                      }}
                      onMouseLeave={(e) => {
                        const dot = e.currentTarget.querySelector('.a-dot');
                        const ttl = e.currentTarget.querySelector('.a-ttl');
                        const arr = e.currentTarget.querySelector('.a-arr');
                        if (dot) dot.style.transform = 'scale(1)';
                        if (ttl) ttl.style.transform = 'translateX(0)';
                        if (arr) arr.style.transform = 'translateX(0)';
                      }}
                    >
                      <div
                        className="a-dot"
                        style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          marginTop: '8px',
                          transition: 'transform 0.3s',
                          backgroundColor: emotions.find((e) => e.id === item.emotionId)?.color,
                        }}
                      />
                      <div style={{ flex: 1 }}>
                        <span
                          className="sans"
                          style={{
                            fontSize: '10px',
                            letterSpacing: '0.2em',
                            color: 'var(--ed-text-muted)',
                            textTransform: 'uppercase',
                            marginBottom: '8px',
                            display: 'block',
                          }}
                        >
                          {item.date}
                        </span>
                        <h3
                          className="serif a-ttl"
                          style={{
                            fontSize: '20px',
                            marginBottom: '12px',
                            transition: 'transform 0.3s',
                            color: 'var(--ed-text-secondary)',
                            margin: 0,
                          }}
                        >
                          《{item.title || '無標題'}》
                        </h3>
                        <p
                          className="serif line-clamp-1"
                          style={{
                            fontSize: '14px',
                            color: 'var(--ed-text-muted)',
                            margin: 0,
                            marginTop: '12px',
                          }}
                        >
                          {item.preview}
                        </p>
                      </div>
                      <ChevronRight
                        size={16}
                        className="a-arr"
                        style={{
                          color: 'rgba(0,0,0,0.1)',
                          marginTop: '8px',
                          transition: 'transform 0.3s',
                        }}
                      />
                    </div>
                    );
                  })
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: '160px',
                      opacity: 0.4,
                    }}
                  >
                    <p
                      className="serif"
                      style={{ fontSize: '15px', color: 'var(--ed-text-muted)' }}
                    >
                      沒有找到相符的回聲...
                    </p>
                  </div>
                )}
              </main>
            </>
          ) : (
            <div className="fade-in" style={{ maxWidth: '640px', margin: '0 auto' }}>
              <button
                onClick={() => setActiveReadNote(null)}
                className="sans"
                style={{
                  marginBottom: '64px',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--ed-text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'color 0.3s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'black')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--ed-text-muted)')}
              >
                <ChevronLeft size={16} />
                <span
                  style={{
                    fontSize: '11px',
                    letterSpacing: '0.2em',
                    textTransform: 'uppercase',
                    fontWeight: 500,
                  }}
                >
                  返回圖書館
                </span>
              </button>

              <article style={{ marginBottom: '96px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    marginBottom: '32px',
                  }}
                >
                  <div
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                      border: '1px solid rgba(0,0,0,0.05)',
                      backgroundColor: emotions.find((e) => e.id === activeReadNote.emotionId)
                        ?.color,
                    }}
                  />
                  <span
                    className="sans"
                    style={{
                      fontSize: '11px',
                      letterSpacing: '0.3em',
                      color: 'var(--ed-text-muted)',
                      textTransform: 'uppercase',
                    }}
                  >
                    {activeReadNote.date}
                  </span>
                </div>
                <h1
                  className="serif"
                  style={{
                    fontSize: '32px',
                    fontWeight: 500,
                    color: 'var(--ed-text-secondary)',
                    marginBottom: '48px',
                  }}
                >
                  《{activeReadNote.title || '無標題'}》
                </h1>
                <div
                  className="serif-body"
                  style={{
                    fontSize: '18px',
                    lineHeight: 2.3,
                    letterSpacing: '0.03em',
                    color: 'var(--ed-text)',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {activeReadNote.fullContent}
                </div>
              </article>

              <div
                style={{
                  borderTop: '1px solid rgba(0,0,0,0.05)',
                  paddingTop: '48px',
                  display: 'flex',
                  justifyContent: 'center',
                  paddingBottom: '128px',
                }}
              >
                <button
                  onClick={() => handleContinueWriting(activeReadNote)}
                  className="sans"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    fontSize: '13px',
                    letterSpacing: '0.4em',
                    color: 'var(--ed-text-muted)',
                    textTransform: 'uppercase',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'color 0.3s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'black';
                    const ic = e.currentTarget.querySelector('svg');
                    if (ic) ic.style.transform = 'translateY(-4px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--ed-text-muted)';
                    const ic = e.currentTarget.querySelector('svg');
                    if (ic) ic.style.transform = 'translateY(0)';
                  }}
                >
                  <PenTool size={16} style={{ transition: 'transform 0.3s' }} />
                  <span>喚醒並接續這段思緒</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* === Floating Navigation === */}
      <nav
        style={{
          position: 'fixed',
          bottom: '48px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '8px',
          borderRadius: '9999px',
          zIndex: 200,
          transition: 'all 1s cubic-bezier(0.16, 1, 0.3, 1)',
          width: 'max-content',
          background: isDark ? 'rgba(255,255,255,0.05)' : 'white',
          backdropFilter: isDark ? 'blur(24px)' : 'none',
          WebkitBackdropFilter: isDark ? 'blur(24px)' : 'none',
          border: isDark
            ? '1px solid rgba(255,255,255,0.1)'
            : '1px solid rgba(0,0,0,0.08)',
          boxShadow: isDark
            ? '0 20px 50px rgba(0,0,0,0.5)'
            : '0 15px 40px rgba(0,0,0,0.06)',
        }}
      >
        <NavButton
          active={view === 'dashboard'}
          isDark={isDark}
          onClick={() => setView('dashboard')}
          size={18}
          large={false}
          icon={<LayoutGrid size={18} strokeWidth={1.5} />}
        />
        <NavButton
          active={view === 'editor'}
          isDark={isDark}
          onClick={() => setView('editor')}
          size={20}
          large={true}
          icon={<PenTool size={20} strokeWidth={1.5} />}
        />
        <NavButton
          active={view === 'archive'}
          isDark={isDark}
          onClick={() => setView('archive')}
          size={18}
          large={false}
          icon={<BookOpen size={18} strokeWidth={1.5} />}
        />
      </nav>
    </div>
  );
};

// === 子元件 ===
const Pill = ({ text, highlight, color }) => (
  <span
    style={{
      padding: '6px 12px',
      background: highlight ? `${color}1A` : 'rgba(255,255,255,0.05)',
      borderRadius: '6px',
      border: highlight
        ? `1px solid ${color}33`
        : '1px solid rgba(255,255,255,0.05)',
      color: highlight ? color : 'inherit',
      boxShadow: highlight ? `0 0 10px ${color}` : 'none',
    }}
  >
    {text}
  </span>
);

const MentalModelCard = ({ icon, accentColor, title, body, desc }) => (
  <div
    className="glass-card"
    style={{
      padding: '32px',
      display: 'flex',
      flexDirection: 'column',
      gap: '20px',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      {icon}
      <h4
        className="sans"
        style={{
          fontSize: '11px',
          letterSpacing: '0.4em',
          color: accentColor,
          textTransform: 'uppercase',
          fontWeight: 500,
          margin: 0,
        }}
      >
        {title}
      </h4>
    </div>
    {body}
    <p
      className="serif"
      style={{
        fontSize: '14px',
        lineHeight: 1.7,
        opacity: 0.88,
        marginTop: '8px',
        color: 'var(--db-text)',
      }}
    >
      {desc}
    </p>
  </div>
);

// === 內在軌跡卡片 — 三種狀態:found / no_pattern / insufficient_data ===
const TrajectoryCard = ({ trajectory, onViewSource }) => {
  const accentColor = 'var(--emotion-cyan)';

  // 卡片框架(三種狀態共用)
  const Frame = ({ children, clickable, onClick }) => (
    <div
      className="glass-card"
      onClick={clickable ? onClick : undefined}
      style={{
        padding: '32px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        cursor: clickable ? 'pointer' : 'default',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Wind size={14} style={{ color: accentColor }} />
        <h4
          className="sans"
          style={{
            fontSize: '11px',
            letterSpacing: '0.4em',
            color: accentColor,
            textTransform: 'uppercase',
            fontWeight: 500,
            margin: 0,
          }}
        >
          內在軌跡
        </h4>
      </div>
      {children}
    </div>
  );

  // 狀態 1:資料不足
  if (trajectory.status === 'insufficient_data') {
    const remaining = trajectory.needed - trajectory.count;
    return (
      <Frame>
        <div
          className="serif"
          style={{
            fontSize: '17px',
            fontStyle: 'italic',
            fontWeight: 300,
            opacity: 0.85,
            letterSpacing: '0.05em',
          }}
        >
          靜待你的思緒沉澱
        </div>
        <p
          className="serif"
          style={{
            fontSize: '13px',
            lineHeight: 1.8,
            opacity: 0.85,
            color: 'var(--db-text)',
            margin: 0,
          }}
        >
          {remaining > 0
            ? `再寫下 ${remaining} 篇，我會開始為你描繪內在的軌跡。`
            : '已收集到足夠的思緒,正在尋找其中的節奏...'}
        </p>
      </Frame>
    );
  }

  // 狀態 2:資料足夠但無顯著 pattern
  if (trajectory.status === 'no_pattern') {
    return (
      <Frame>
        <div
          className="serif"
          style={{
            fontSize: '17px',
            fontStyle: 'italic',
            fontWeight: 300,
            opacity: 0.85,
            letterSpacing: '0.05em',
          }}
        >
          目前的你,還在尋找節奏
        </div>
        <p
          className="serif"
          style={{
            fontSize: '13px',
            lineHeight: 1.8,
            opacity: 0.85,
            color: 'var(--db-text)',
            margin: 0,
          }}
        >
          最近的書寫橫跨了多種狀態,但還沒有形成穩定的軌跡。
        </p>
        {trajectory.dominantSingle && (
          <div
            className="sans"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              fontSize: '11px',
              letterSpacing: '0.2em',
              color: 'var(--db-text-muted)',
              opacity: 0.7,
              marginTop: '4px',
            }}
          >
            <span style={{ textTransform: 'uppercase' }}>主要停留在</span>
            <span
              style={{
                padding: '4px 12px',
                background: `${semanticToColor[trajectory.dominantSingle]}1A`,
                color: semanticToColor[trajectory.dominantSingle],
                border: `1px solid ${semanticToColor[trajectory.dominantSingle]}33`,
                borderRadius: '6px',
                letterSpacing: '0.1em',
              }}
              className="serif"
            >
              {trajectory.dominantSingle}
            </span>
          </div>
        )}
      </Frame>
    );
  }

  // 狀態 3:找到顯著 pattern
  const [s1, s2, s3] = trajectory.pattern;
  return (
    <Frame clickable onClick={onViewSource}>
      <div
        className="sans"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '12px',
          opacity: 0.85,
          flexWrap: 'wrap',
        }}
      >
        <SemanticPill semantic={s1} />
        <ArrowRight size={12} style={{ opacity: 0.4 }} />
        <SemanticPill semantic={s2} />
        <ArrowRight size={12} style={{ opacity: 0.4 }} />
        <SemanticPill semantic={s3} highlight />
      </div>
      <p
        className="serif"
        style={{
          fontSize: '14px',
          lineHeight: 1.7,
          opacity: 0.88,
          color: 'var(--db-text)',
          margin: 0,
        }}
      >
        近 {trajectory.windowDays} 天,這是你最常經歷的情緒節奏,
        已出現 <strong style={{ color: accentColor, fontWeight: 500 }}>{trajectory.count}</strong> 次。
      </p>
      <div
        className="sans"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '10px',
          letterSpacing: '0.2em',
          color: 'var(--db-text-muted)',
          opacity: 0.5,
          textTransform: 'uppercase',
          marginTop: '4px',
          transition: 'opacity 0.3s',
        }}
      >
        <span>· 點擊查看支持這個觀察的 {trajectory.sourceNoteIds.length} 篇</span>
      </div>
    </Frame>
  );
};

// 語意 pill — 比 Pill 更語意化,用語意類別自動決定色彩
// === 信念提煉卡片 — 三種狀態 ===
const BeliefCard = ({ beliefs }) => {
  const accentColor = 'var(--emotion-amber)';

  const Frame = ({ children }) => (
    <div
      className="glass-card"
      style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '20px' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Target size={14} style={{ color: accentColor }} />
        <h4
          className="sans"
          style={{
            fontSize: '11px',
            letterSpacing: '0.4em',
            color: accentColor,
            textTransform: 'uppercase',
            fontWeight: 500,
            margin: 0,
          }}
        >
          信念提煉
        </h4>
      </div>
      {children}
    </div>
  );

  // 狀態 1:資料不足
  if (beliefs.status === 'insufficient_data') {
    const remaining = beliefs.needed - beliefs.count;
    return (
      <Frame>
        <div
          className="serif"
          style={{ fontSize: '17px', fontStyle: 'italic', fontWeight: 300, opacity: 0.85 }}
        >
          詞語的輪廓尚未成形
        </div>
        <p
          className="serif"
          style={{ fontSize: '13px', lineHeight: 1.8, opacity: 0.85,
            color: 'var(--db-text)', margin: 0 }}
        >
          {remaining > 0
            ? `再寫下 ${remaining} 篇，我會開始為你提煉底層的信念詞彙。`
            : '思緒正在沉澱中...'}
        </p>
      </Frame>
    );
  }

  // 狀態 2:有資料但無 signal
  if (beliefs.status === 'no_signal') {
    return (
      <Frame>
        <div
          className="serif"
          style={{ fontSize: '17px', fontStyle: 'italic', fontWeight: 300, opacity: 0.85 }}
        >
          書寫的語言還在形成中
        </div>
        <p
          className="serif"
          style={{ fontSize: '13px', lineHeight: 1.8, opacity: 0.85,
            color: 'var(--db-text)', margin: 0 }}
        >
          目前的書寫詞彙分布很廣，還沒有形成反覆出現的核心語言。
        </p>
      </Frame>
    );
  }

  // 狀態 3:找到關鍵詞
  const { keywords, totalNotes } = beliefs;
  // 第一個詞最大、最突出；其餘漸小
  const sizeMap = ['22px', '16px', '14px'];

  return (
    <Frame>
      {/* 關鍵詞展示區 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: '12px',
          flexWrap: 'wrap',
          paddingTop: '4px',
        }}
      >
        {keywords.map((kw, i) => (
          <div
            key={kw.word}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}
          >
            <span
              className="serif"
              style={{
                fontSize: sizeMap[i] || '13px',
                fontWeight: i === 0 ? 400 : 300,
                letterSpacing: '0.15em',
                color: i === 0
                  ? 'var(--db-text)'
                  : `rgba(230, 234, 240, ${0.75 - i * 0.15})`,
                fontStyle: 'italic',
                transition: 'all 0.6s',
              }}
            >
              「{kw.word}」
            </span>
            {/* 出現次數指示條 */}
            <div
              style={{
                display: 'flex',
                gap: '2px',
                alignItems: 'center',
              }}
            >
              {Array.from({ length: Math.min(kw.count, 5) }).map((_, j) => (
                <div
                  key={j}
                  style={{
                    width: '3px',
                    height: '3px',
                    borderRadius: '50%',
                    background: accentColor,
                    opacity: i === 0 ? 0.6 : 0.3,
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* 說明文字 */}
      <p
        className="serif"
        style={{
          fontSize: '13px',
          lineHeight: 1.8,
          opacity: 0.88,
          color: 'var(--db-text)',
          margin: 0,
        }}
      >
        在你的 {totalNotes} 篇書寫中，這些詞語反覆浮現——
        它們可能是你目前最在意的事物。
      </p>

      {/* 底部：資料透明度 */}
      <div
        className="sans"
        style={{
          fontSize: '10px',
          letterSpacing: '0.2em',
          color: 'var(--db-text-muted)',
          opacity: 0.4,
          textTransform: 'uppercase',
          display: 'flex',
          gap: '16px',
        }}
      >
        {keywords.map(kw => (
          <span key={kw.word}>
            {kw.word} ×{kw.count}
          </span>
        ))}
      </div>
    </Frame>
  );
};

const SemanticPill = ({ semantic, highlight }) => {
  const color = semanticToColor[semantic] || 'var(--db-text-muted)';
  return (
    <span
      className="serif"
      style={{
        padding: '6px 14px',
        background: highlight ? `${color}1A` : 'rgba(255,255,255,0.04)',
        color: highlight ? color : 'inherit',
        border: highlight
          ? `1px solid ${color}33`
          : '1px solid rgba(255,255,255,0.05)',
        borderRadius: '6px',
        boxShadow: highlight ? `0 0 14px ${color}40` : 'none',
        letterSpacing: '0.1em',
        fontSize: '13px',
        fontWeight: 300,
      }}
    >
      {semantic}
    </span>
  );
};

const NavButton = ({ active, isDark, onClick, icon, large }) => {
  const [hover, setHover] = useState(false);
  let bg = 'transparent';
  let color = isDark ? 'var(--db-text-muted)' : 'var(--ed-text-muted)';

  if (active) {
    if (isDark) {
      bg = 'rgba(255,255,255,0.06)';
      color = 'white';
    } else {
      bg = 'rgba(0,0,0,0.03)';
      color = '#1A1A1A';
    }
  } else if (hover) {
    color = isDark ? 'white' : 'var(--ed-text)';
  }

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        padding: large ? '20px' : '16px',
        borderRadius: '50%',
        background: bg,
        color,
        border: 'none',
        cursor: 'pointer',
        transition: 'all 0.5s',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: active && isDark ? '0 0 20px rgba(138, 180, 248, 0.1)' : 'none',
      }}
    >
      {icon}
    </button>
  );
};

export default App;
