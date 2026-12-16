import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { BrowserRouter, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  AlertTriangle, ArrowLeft, Check, ExternalLink, FileText, Heart, Layers, Lightbulb, LogOut,
  MessageCircle, Maximize2, Minimize2, Moon, Plus, Search, Send, ShieldCheck, Sparkles, Sun, Trash2, X
} from 'lucide-react';
import { ADMIN_ROUTE, BACKEND_URL, GOOGLE_CLIENT_ID, socket } from './config/api';
import './index.css';
import LegalPolicy from './pages/LegalPolicy';

/* ==========================================================================
1. SITE CONTENT  (edit the words here, nothing else needs to change)
   ========================================================================== */
const SITE = {
  name: 'Venkata Pavan Kumar Amarthaluri',
  short: 'Venkata Pavan Kumar',
  role: 'Product Manager',
  headline: 'I find real problems and build products that fix them.',
  intro: 'I design the logic, the features and the user experience, and I direct AI as my engineering team. Three products are built this way, from the first problem to the live link.',
  availability: 'Open to Product Manager roles',
  url: 'https://subhamsnetworks.in',
  linkedin: 'https://www.linkedin.com/in/venkata-pavan-kumar-server',
  youtube: 'https://youtube.com/shorts/9GhIOfa2z4U'
};

const PRODUCTS = [
  {
    id: 'agent',
    name: 'Subhams Secure Agent',
    tone: 'ok',
    label: 'Live',
    url: 'https://agent.subhamsnetworks.in/',
    demo: {
      id: '9GhIOfa2z4U',
      title: 'Subhams Networks Secure Print Demo',
      duration: '1:24',
      url: 'https://www.youtube.com/shorts/9GhIOfa2z4U'
    },
    problem: 'Sensitive documents printed at local shops can be saved, leaked or misused.',
    features: [
      'Files delete automatically after printing, or after 10 minutes if untouched',
      'Blind preview: the shop owner only sees a blurred file',
      'A ghost watermark with the shop ID discourages screenshots and photos',
      'Malware blocking protects the shop owner',
      'AI hides personal details for typing jobs'
    ]
  },
  {
    id: 'pmms',
    name: 'PMMS',
    full: 'Personal Money Management System',
    tone: 'ok',
    label: 'Live',
    url: 'https://pmms.subhamsnetworks.in/',
    problem: 'UPI history shows what moved, but not why. People forget where their money went.',
    features: [
      'Manual entry, not linked to your bank, so it stays private',
      'Tracks income, expenses, pending money and balance',
      'Date-to-date interest calculator',
      'Share entries on WhatsApp in English or Telugu',
      'Smart budget warnings based on your habits'
    ]
  },
  {
    id: 'hub',
    name: 'Subhams Hub',
    tone: 'wip',
    label: 'Building v1',
    url: 'https://hub.subhamsnetworks.in/',
    problem: 'Local shops need an online presence without complicated apps, in their own language.',
    features: [
      'Discovery only: no buying or selling',
      'Five trust levels: Unverified, Blue, Green Hub Store, Gold and Red (blocked)',
      'Expo feed: verified shops post text, images and video, unverified shops post text only',
      'English and Telugu',
      'Admin controls to keep the platform safe'
    ],
    note: 'Paused on purpose: advanced booking, so that v1 ships first.'
  }
];

const PROBLEMS = [
  {
    id: 'upi-freeze',
    title: 'Innocent people get their whole bank account frozen',
    tone: 'open',
    label: 'Still open',
    who: 'Ordinary people who receive a UPI payment from a buyer, a friend or a stranger. If the sender is later reported for fraud, the receiver\u2019s account can be blocked too.',
    pain: 'The whole account stops, not just one payment. Getting it back often needs a No Objection Certificate (NOC), and the person usually cannot show why the money came.',
    approachLabel: 'What a product can do',
    approach: 'Help people keep a clear, dated record of who paid and why, written at the moment of payment, so they can explain it later. PMMS already lets you add a reason to every entry. The full solution is still being explored.',
    link: { id: 'pmms', text: 'See PMMS' }
  },
  {
    id: 'print-leaks',
    title: 'Private documents get saved at print shops',
    tone: 'ok',
    label: 'Solved',
    who: 'Anyone who prints ID proofs, bank papers or forms at a local shop.',
    pain: 'Shop computers can keep, share or misuse a file long after the print is done.',
    approachLabel: 'What I built',
    approach: 'Subhams Secure Agent: files delete after printing, the shop sees only a blurred preview, and a ghost watermark with the shop ID discourages screenshots.',
    link: { id: 'agent', text: 'Open Secure Agent' }
  },
  {
    id: 'money-memory',
    title: 'People forget where their money went',
    tone: 'ok',
    label: 'Solved',
    who: 'Anyone who pays and receives money by UPI every day.',
    pain: 'UPI apps show a list of amounts and names. They do not show the reason, so the story is gone in a week.',
    approachLabel: 'What I built',
    approach: 'PMMS: a private, manual tracker that is not linked to any bank. You write the reason once and it stays with the entry.',
    link: { id: 'pmms', text: 'Open PMMS' }
  },
  {
    id: 'local-shops',
    title: 'Local shops are missing from the internet',
    tone: 'wip',
    label: 'In progress',
    who: 'Small shops and service providers who are not comfortable with complex apps or English.',
    pain: 'Customers cannot find them online, and shop owners do not know where to start.',
    approachLabel: 'What I am building',
    approach: 'Subhams Hub: simple discovery in English and Telugu, with five trust levels so people can tell who is verified.',
    link: { id: 'hub', text: 'Open Subhams Hub' }
  }
];

const HOW_I_WORK = [
  { title: 'Find the problem', text: 'I start with a real person\u2019s pain, not with a list of features.' },
  { title: 'Design the logic', text: 'I decide the flow, the rules and how users will think and feel before anything is built.' },
  { title: 'Direct AI to build it', text: 'AI is my engineering team. I review, test, and decide what ships now and what waits.' }
];

const SUGGESTIONS = [
  'What is PMMS?',
  'What is Subhams Secure Agent?',
  'What is Subhams Hub?',
  'Why should we hire Pavan as a Product Manager?',
  'What problem does PMMS solve?',
  'How does Secure Agent protect my documents?',
  'How did Pavan build three products without a dev team?',
  'What is the 5-tier verification in Subhams Hub?',
  'Why did Pavan pause booking in Subhams Hub?',
  '\u0C24\u0C46\u0C32\u0C41\u0C17\u0C41\u0C32\u0C4B Subhams Hub \u0C17\u0C41\u0C30\u0C3F\u0C02\u0C1A\u0C3F \u0C1A\u0C46\u0C2A\u0C4D\u0C2A\u0C02\u0C21\u0C3F'
];

const ROTATING = [
  'What is PMMS?',
  'Why should we hire Pavan?',
  'How does Secure Agent protect documents?',
  'What is Subhams Hub?'
];

const NAV = [
  { id: 'ask', label: 'Ask', icon: Search },
  { id: 'work', label: 'Products', icon: Layers },
  { id: 'problems', label: 'Problems', icon: Lightbulb },
  { id: 'writing', label: 'Writing', icon: FileText },
  { id: 'contact', label: 'Chat', icon: MessageCircle }
];
const NAV_IDS = NAV.map(item => item.id);

const PERSON_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: SITE.name,
  jobTitle: SITE.role,
  url: SITE.url,
  sameAs: [SITE.linkedin]
};

/* ==========================================================================
2. STORAGE AND SMALL HELPERS
   ========================================================================== */
const VISITOR_SESSION_KEY = 'vpk_visitor_session';
const CHAT_KEY = 'vpk_chat_history';
const STRIKE_KEY = 'vpk_spam_strikes';
const THEME_KEY = 'vpk_theme';
const LIKED_KEY = 'vpk_liked_articles';
const ADMIN_TOKEN_KEY = 'vpk_admin_token';
const ADMIN_CHATS_KEY = 'admin_chats';
const DAY_MS = 24 * 60 * 60 * 1000;
const QUICK_REACTIONS = ['\u{1F44D}', '\u2764\uFE0F', '\u{1F602}', '\u{1F525}', '\u{1F440}'];
const EMOJIS = ['\u{1F44D}', '\u2764\uFE0F', '\u{1F602}', '\u{1F525}', '\u{1F440}', '\u2705', '\u{1F680}', '\u{1F4AF}'];

const store = {
  get(key, fallback = null) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch { return fallback; }
  },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* storage unavailable */ } },
  remove(key) { try { localStorage.removeItem(key); } catch { /* storage unavailable */ } }
};

const readJson = (key, fallback) => {
  try {
    const parsed = JSON.parse(store.get(key, 'null'));
    return parsed ?? fallback;
  } catch { return fallback; }
};

const readAdminSessionChats = () => {
  try {
    const parsed = JSON.parse(sessionStorage.getItem(ADMIN_CHATS_KEY) || 'null');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

let visitorSessionRequest;

const getVisitorSession = async (forceRefresh = false) => {
  if (forceRefresh) store.remove(VISITOR_SESSION_KEY);
  const stored = forceRefresh ? null : store.get(VISITOR_SESSION_KEY);
  if (stored) {
    try {
      const session = JSON.parse(stored);
      if (session.visitorId && session.token) return session;
    } catch {
      store.remove(VISITOR_SESSION_KEY);
    }
  }

  if (!visitorSessionRequest) {
    visitorSessionRequest = fetch(`${BACKEND_URL}/api/visitor/session`, { method: 'POST' })
      .then(async response => {
        if (!response.ok) throw new Error('Unable to create visitor session');
        const session = await response.json();
        if (!session.visitorId || !session.token) throw new Error('Invalid visitor session response');
        store.set(VISITOR_SESSION_KEY, JSON.stringify(session));
        return session;
      })
      .finally(() => { visitorSessionRequest = null; });
  }
  return visitorSessionRequest;
};

const fetchWithVisitorAuth = async (url, options = {}) => {
  let session = await getVisitorSession();
  const send = token => fetch(url, {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${token}` }
  });
  let response = await send(session.token);
  if (response.status === 401) {
    session = await getVisitorSession(true);
    response = await send(session.token);
  }
  return response;
};

const getCleanTime = () => {
  try {
    return new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date());
  } catch {
    return new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  }
};

const cleanTimestamp = (ts) => (ts ? ts.replace(/:(\d{2}):\d{2}/, ':$1') : getCleanTime());

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const makeExcerpt = (article) => {
  if (article.excerpt) return article.excerpt;
  const raw = typeof article.content === 'string' ? article.content : '';
  return raw.replace(/```[\s\S]*?```/g, ' ').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[#*`>_~]/g, '').replace(/\s+/g, ' ').trim().slice(0, 170);
};

const trackGlow = (event) => {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  el.style.setProperty('--my', `${event.clientY - rect.top}px`);
};

/* ==========================================================================
3. MARKDOWN (used by AI answers and articles)
   ========================================================================== */
const safeHref = (url) => (/^(https?:\/\/|mailto:|\/|#)/i.test(url) ? url : '#');

const parseInline = (text) => {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return tokens.map((part, i) => {
    if (!part) return null;
    if (part.length > 2 && part.startsWith('`') && part.endsWith('`')) return <code key={i} className="md-inline-code">{part.slice(1, -1)}</code>;
    if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) return <a key={i} href={safeHref(link[2])} target="_blank" rel="noopener noreferrer">{link[1]}</a>;
    return part;
  });
};

const toBlocks = (text) => {
  const lines = (text || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i += 1; continue; }

    if (line.startsWith('```')) {
      const code = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith('```')) { code.push(lines[i]); i += 1; }
      i += 1;
      blocks.push({ type: 'code', text: code.join('\n') });
      continue;
    }
    const heading = line.match(/^(#{1,3})\s+(.*)/);
    if (heading) { blocks.push({ type: `h${heading[1].length}`, text: heading[2] }); i += 1; continue; }
    if (line.startsWith('> ')) { blocks.push({ type: 'quote', text: line.slice(2) }); i += 1; continue; }
    if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) { items.push(lines[i].replace(/^[-*]\s+/, '')); i += 1; }
      blocks.push({ type: 'ul', items });
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) { items.push(lines[i].replace(/^\d+\.\s+/, '')); i += 1; }
      blocks.push({ type: 'ol', items });
      continue;
    }
    const paragraph = [line];
    i += 1;
    while (i < lines.length && lines[i].trim() && !/^(```|#{1,3}\s|>\s|[-*]\s|\d+\.\s)/.test(lines[i])) { paragraph.push(lines[i]); i += 1; }
    blocks.push({ type: 'p', text: paragraph.join(' ') });
  }
  return blocks;
};

function MarkdownView({ text, compact = false }) {
  const blocks = useMemo(() => toBlocks(text), [text]);
  return (
    <div className={`md${compact ? ' md-compact' : ''}`}>
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'h1': return <h2 key={i} className="md-h1">{parseInline(block.text)}</h2>;
          case 'h2': return <h3 key={i} className="md-h2">{parseInline(block.text)}</h3>;
          case 'h3': return <h4 key={i} className="md-h3">{parseInline(block.text)}</h4>;
          case 'quote': return <blockquote key={i}>{parseInline(block.text)}</blockquote>;
          case 'code': return <pre key={i}><code>{block.text}</code></pre>;
          case 'ul': return <ul key={i}>{block.items.map((item, j) => <li key={j}>{parseInline(item)}</li>)}</ul>;
          case 'ol': return <ol key={i}>{block.items.map((item, j) => <li key={j}>{parseInline(item)}</li>)}</ol>;
          default: return <p key={i}>{parseInline(block.text)}</p>;
        }
      })}
    </div>
  );
}

/* ==========================================================================
4. SUBHAMS SHIELD (Client pre-check: accurate, zero false positives)
   ========================================================================== */
const CLIENT_PHONETIC_ABUSE = new Set([
  'puka', 'puk', 'poka', 'puko', 'puku',
  'edava', 'vedava', 'yedava', 'lanja', 'lanjodaka', 'eripuka', 'eripoka',
  'dengu', 'denga', 'dengi', 'boku', 'howla', 'munda', 'kukka', 'kuka',
  'kojja', 'koja', 'sulli', 'gudda', 'modda', 'madda', 'nakodaka',
  'fuk', 'fck', 'bich', 'shit', 'asole', 'bastard'
]);

const ABUSIVE_PATTERNS = [
  /f+u+c+k+/i,
  /b+i+t+c+h+/i,
  /\bs+h+i+t+\b/i,
  /a+s+s+h+o+l+e+/i,
  /b+a+s+t+a+r+d+/i,
  /\bl+a+n+j+a+\b/i,
  /\be+r+r*i+p+[ou]+k+[a-z]*\b/i,
  /\bm+[oa]+d+d+a+\b/i,
  /\bd+h*e+n+g+[a-z]*\b/i,
  /\bv+e+d+h*a+v+a+\b/i,
  /\by+e+d+h*a+v+a+\b/i,
  /\be+d+h+a+v+a+\b/i,
  /(లంజ|పూక|మొడ్డ|మడ్డ|దెంగ|గుద్ద|సుల్లి|కొజ్జ|వెధవ|ఎధవ|బోకు|కుక్క)/,
  /\b(idiot|stupid|fool|loser|useless|trash)\b/i
];

const scanClientMessage = (text) => {
  const trimmed = (text || '').replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
  if (!trimmed) return { safe: false, severity: 'warn', error: 'Message cannot be empty.' };

  const repeat = trimmed.match(/([a-zA-Z\u0C00-\u0C7F])\1{5,}/);
  if (repeat) {
    return { safe: false, severity: 'warn', error: `Please shorten repeated letters \u201C${repeat[0]}\u201D before sending.` };
  }

  if (/<[^>]*>|javascript:|drop\s+table|select\s+\*\s+from/i.test(trimmed)) {
    return { safe: false, severity: 'abuse', error: 'Subhams Shield: code or scripts cannot be sent in this chat.' };
  }

  const normalized = trimmed.toLowerCase()
    .replace(/[@4]/g, 'a').replace(/[3]/g, 'e').replace(/[1!]/g, 'i')
    .replace(/[0]/g, 'o').replace(/[$5]/g, 's');

  const spaced = (normalized.match(/(?:^|\s)(?:[a-z][\s._*\-~]+){2,}[a-z](?=$|\s)/g) || [])
    .map(chunk => chunk.replace(/[^a-z]/g, ''));
  const tokens = [...normalized.split(/[\s,.;:!?/\\()[\]{}"']+/).filter(Boolean), ...spaced];

  const phoneticHit = tokens.some(t => CLIENT_PHONETIC_ABUSE.has(
    t.replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1').replace(/h/g, '')
  ));
  const patternHit = [trimmed, normalized, ...spaced].some(c => ABUSIVE_PATTERNS.some(p => p.test(c)));

  if (phoneticHit || patternHit) {
    return { safe: false, severity: 'abuse', error: 'Subhams Shield: abusive or offensive language (English/Telugu) is blocked. Please keep messages respectful.' };
  }
  return { safe: true, text: trimmed };
};
const BAN_TEXT = 'Subhams Networks Privacy Policy: the words you typed are blocked. Please send a valid message about business, job opportunities or genuine questions.';

const loadStrikes = () => {
  const saved = readJson(STRIKE_KEY, null);
  if (saved && typeof saved === 'object' && Date.now() - saved.at < DAY_MS) return saved.count || 0;
  return 0;
};

/* ==========================================================================
5. THEME
   ========================================================================== */
const ThemeContext = createContext({ dark: false, toggle: () => {} });
const useTheme = () => useContext(ThemeContext);

function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => {
    const saved = store.get(THEME_KEY);
    if (saved) return saved === 'dark';
    return window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)').matches : false;
  });

  useEffect(() => {
    document.body.classList.toggle('dark-theme', dark);
    store.set(THEME_KEY, dark ? 'dark' : 'light');
  }, [dark]);

  const toggle = useCallback(() => setDark(value => !value), []);
  const value = useMemo(() => ({ dark, toggle }), [dark, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

function ThemeToggle() {
  const { dark, toggle } = useTheme();
  return (
    <button type="button" className="icon-btn" onClick={toggle} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}>
      {dark ? <Sun size={18}/> : <Moon size={18}/>}
    </button>
  );
}

function Backdrop() {
  return <div className="ambient" aria-hidden="true"><span /><span /><span /></div>;
}

/* ==========================================================================
6. SMALL HOOKS
   ========================================================================== */
function useArticles() {
  const [articles, setArticles] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    let timer;
    const load = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/articles`);
        if (res.ok) {
          const data = await res.json();
          if (alive) { setArticles(Array.isArray(data) ? data : []); setReady(true); }
          return;
        }
      } catch { /* server is still waking up, retry */ }
      if (alive) timer = setTimeout(load, 5000);
    };
    load();
    return () => { alive = false; clearTimeout(timer); };
  }, []);

  return { articles, ready };
}

function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const elements = ids.map(id => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setActive(entry.target.id); });
    }, { rootMargin: '-35% 0px -55% 0px' });
    elements.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

/* ==========================================================================
7. HOME PAGE & PROGRESSIVE AI ADVOCATE
   ========================================================================== */
function Navigation() {
  const active = useActiveSection(NAV_IDS);
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner glass">
          <a href="#ask" className="brand" aria-label="Back to top">
            <span className="brand-mark" aria-hidden="true">PV</span>
            <span className="brand-name">Subhams</span>
          </a>
          <nav className="nav-links" aria-label="Sections">
            {NAV.map(item => (
              <a key={item.id} href={`#${item.id}`} className="nav-link" aria-current={active === item.id ? 'true' : undefined}>{item.label}</a>
            ))}
          </nav>
          <ThemeToggle/>
        </div>
      </header>
      <nav className="tabbar glass" aria-label="Sections">
        {NAV.map(({ id, label, icon: Icon }) => (
          <a key={id} href={`#${id}`} className="tab" aria-current={active === id ? 'true' : undefined}>
            <Icon aria-hidden="true" size={20}/>
            <span>{label}</span>
          </a>
        ))}
      </nav>
    </>
  );
}

const AI_QUOTA_KEY = 'vpk_ai_wave_quota_v3';
const AI_COOLDOWN_SEC = 4;
const CLIENT_WAVES = [
  { tokens: 3, nextWaitMs: 3 * 60 * 1000 },
  { tokens: 2, nextWaitMs: 3 * 60 * 1000 },
  { tokens: 1, nextWaitMs: 6 * 60 * 60 * 1000 },
  { tokens: 2, nextWaitMs: 0 }
];

const normalizePrompt = (text) => (text || '')
  .toLowerCase()
  .replace(/[?!.,'"\u201C\u201D\u2018\u2019]+/g, '')
  .replace(/\s+/g, ' ')
  .trim();

const INSTANT_SUGGESTIONS = new Set([
  ...SUGGESTIONS.map(normalizePrompt),
  ...ROTATING.map(normalizePrompt),
  'pmms', 'secure agent', 'subhams secure agent', 'subhams hub',
  'why is it named subhams', 'what is subhams', 'why subhams',
  'why is it called subhams', 'what is subhams networks'
]);

const createClientQuota = (now) => ({
  wave: 1,
  tokensLeft: 3,
  waveSize: 3,
  nextWaveTokens: 2,
  nextRefillAt: 0,
  suggestOnly: false,
  used: 0,
  limit: 8,
  resetAt: now + DAY_MS
});

const readAiQuota = () => {
  const now = Date.now();
  const saved = readJson(AI_QUOTA_KEY, null);
  if (!saved || !saved.resetAt || saved.resetAt <= now || typeof saved.tokensLeft !== 'number') {
    return createClientQuota(now);
  }
  if (!saved.suggestOnly && saved.tokensLeft === 0 && saved.nextRefillAt > 0 && now >= saved.nextRefillAt) {
    const nextIdx = saved.wave;
    const updated = nextIdx < CLIENT_WAVES.length
      ? {
          ...saved,
          wave: nextIdx + 1,
          tokensLeft: CLIENT_WAVES[nextIdx].tokens,
          waveSize: CLIENT_WAVES[nextIdx].tokens,
          nextWaveTokens: CLIENT_WAVES[nextIdx + 1]?.tokens || 0,
          nextRefillAt: 0
        }
      : { ...saved, suggestOnly: true, nextRefillAt: saved.resetAt };
    store.set(AI_QUOTA_KEY, JSON.stringify(updated));
    return updated;
  }
  return saved;
};

const formatCountdown = (targetMs) => {
  if (!targetMs) return '';
  const diffSec = Math.max(0, Math.ceil((targetMs - Date.now()) / 1000));
  if (diffSec < 60) return `${diffSec}s`;
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  if (mins < 60) return `${mins}m ${secs}s`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hrs}h ${remMins}m`;
};

function AskBox({ ready }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState(null);
  const [asked, setAsked] = useState([]);
  const [notice, setNotice] = useState('');
  const [tick, setTick] = useState(0);
  const [cooldown, setCooldown] = useState(0);
  const [aiQuota, setAiQuota] = useState(() => readAiQuota());
  const [, setClockTick] = useState(0);
  const boxRef = useRef(null);
  const inputRef = useRef(null);
  const slotRef = useRef(null);
  const cache = useRef(new Map());

  useEffect(() => {
    const id = setInterval(() => setTick(value => value + 1), 3200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const id = setTimeout(() => setCooldown(c => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  useEffect(() => {
    if (!aiQuota.nextRefillAt) return undefined;
    const id = setInterval(() => {
      setAiQuota(readAiQuota());
      setClockTick(t => t + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [aiQuota.nextRefillAt]);

  useEffect(() => {
    const onPointerDown = (event) => { if (boxRef.current && !boxRef.current.contains(event.target)) setOpen(false); };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  useEffect(() => {
    if ((answer || loading) && slotRef.current) slotRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [answer, loading]);

  const typed = query.trim().toLowerCase();
  const remainingTokens = aiQuota.tokensLeft;
  const waitingRefill = !aiQuota.suggestOnly && remainingTokens === 0 && aiQuota.nextRefillAt > Date.now();
  const customBlocked = aiQuota.suggestOnly || waitingRefill;

  const rows = useMemo(() => {
    const words = typed.split(/\s+/).filter(Boolean);
    const matches = (words.length ? SUGGESTIONS.filter(s => words.every(w => s.toLowerCase().includes(w))) : SUGGESTIONS).slice(0, 6);
    const list = matches.map(q => ({ q, custom: false }));
    if (typed && !customBlocked && !SUGGESTIONS.some(s => s.toLowerCase() === typed)) {
      list.push({ q: query.trim(), custom: true });
    }
    return list;
  }, [typed, query, customBlocked]);

  const syncQuota = useCallback((quotaFromServer) => {
    if (!quotaFromServer || typeof quotaFromServer.tokensLeft !== 'number') return;
    store.set(AI_QUOTA_KEY, JSON.stringify(quotaFromServer));
    setAiQuota(quotaFromServer);
  }, []);

  const ask = useCallback(async (question) => {
    const q = question.trim();
    if (!q || loading) return;
    setQuery(q);
    setOpen(false);
    setActive(-1);
    if (inputRef.current) inputRef.current.blur();

    if (!ready) {
      setNotice('Subhams server is waking up. First visit can take up to a minute.');
      return;
    }

    if (socket.connected) socket.emit('log_event', { type: 'search' });

    const key = normalizePrompt(q);
    const isInstantChoice = INSTANT_SUGGESTIONS.has(key) || cache.current.has(key);

    if (cache.current.has(key)) {
      setNotice('');
      setAnswer({ q, text: cache.current.get(key), source: 'instant' });
      setAsked(prev => (prev.includes(q) ? prev : [...prev, q]));
      return;
    }

    const freshQuota = readAiQuota();
    setAiQuota(freshQuota);
    const isRefillWait = !freshQuota.suggestOnly && freshQuota.tokensLeft === 0 && freshQuota.nextRefillAt > Date.now();

    if (!isInstantChoice && (freshQuota.suggestOnly || isRefillWait)) {
      const waitText = formatCountdown(freshQuota.nextRefillAt);
      setNotice(
        freshQuota.suggestOnly
          ? 'Suggest-Only Mode is active to prevent AI over-drain. Tap any Instant summary below.'
          : `Refilling +${freshQuota.nextWaveTokens} token(s) in ${waitText}. Instant summaries stay open.`
      );
      setAnswer({
        q,
        source: 'guard',
        text: freshQuota.suggestOnly
          ? '### Suggest-Only Mode Active\nCustom AI generation is **intentionally paused by Pavan to prevent API over-drain**.\n\n- **Still open for you:** Tap any **Instant summary** below.\n- **Want a direct reply?** Open the **Subhams Direct Chat** app.'
          : `### Token Refill Cooldown\nYour current AI wave is complete. **+${freshQuota.nextWaveTokens} more token(s)** unlock automatically in **${waitText}**.\n\nWhile waiting, all **Instant summaries** below stay open with zero wait.`
      });
      return;
    }

    if (!isInstantChoice && cooldown > 0) {
      setNotice(`Subhams AI cooldown: wait ${cooldown}s before the next custom search.`);
      return;
    }

    setNotice('');
    setLoading(true);
    setAnswer(null);
    try {
      const res = await fetch(`${BACKEND_URL}/api/gemini/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: q })
      });
      const data = await res.json().catch(() => ({}));

      if (data.quota) syncQuota(data.quota);

      if (res.ok && data.response) {
        cache.current.set(key, data.response);
        setAnswer({ q, text: data.response, source: data.instant || data.cached ? 'instant' : 'live' });
        setAsked(prev => (prev.includes(q) ? prev : [...prev, q]));
        if (!data.instant && !data.cached) setCooldown(AI_COOLDOWN_SEC);
      } else {
        if (data.cooldown) setCooldown(AI_COOLDOWN_SEC);
        setAnswer({
          q,
          source: data.limitReached || data.refillWait ? 'guard' : 'live',
          text: data.response || '### The AI could not answer\nPlease try again in a moment.'
        });
      }
    } catch {
      setAnswer({ q, source: 'guard', text: '### Connection lost\nThe server could not be reached. Please check your internet and try again.' });
    } finally {
      setLoading(false);
    }
  }, [loading, ready, cooldown, syncQuota]);

  const onKeyDown = (event) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActive(prev => (rows.length ? (prev + 1) % rows.length : -1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive(prev => (rows.length ? (prev <= 0 ? rows.length - 1 : prev - 1) : -1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      ask(active >= 0 && rows[active] ? rows[active].q : query);
    } else if (event.key === 'Escape') {
      setOpen(false);
      setActive(-1);
    }
  };

  const currentText = ROTATING[tick % ROTATING.length];
  const related = SUGGESTIONS.filter(s => (!answer || s !== answer.q) && !asked.includes(s)).slice(0, 4);
  const typedIsInstant = INSTANT_SUGGESTIONS.has(normalizePrompt(query)) || cache.current.has(normalizePrompt(query));
  const askDisabled = !query.trim() || loading || (!typedIsInstant && (customBlocked || cooldown > 0));
  const waveSize = Math.max(1, aiQuota.waveSize || 3);
  const aiPercent = cooldown > 0
    ? ((AI_COOLDOWN_SEC - cooldown) / AI_COOLDOWN_SEC) * 100
    : (remainingTokens / waveSize) * 100;

  return (
    <div className="ask" ref={boxRef}>
      <p className="ask-top-label">
        <Sparkles aria-hidden="true" size={15}/>
        <span>Ask anything about my products &amp; work</span>
      </p>

      <div className={`ask-field glow${open ? ' is-open' : ''}${customBlocked ? ' is-capped' : ''}`} onPointerMove={trackGlow}>
        <Search aria-hidden="true" className="ask-icon" size={22}/>
        <div className="ask-input-wrap">
     <input
            ref={inputRef}
            className="ask-input"
            type="search"
            name="portfolio_query"
            inputMode="search"
            role="combobox"
            aria-expanded={open && rows.length > 0}
            aria-controls="ask-list"
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? `ask-opt-${active}` : undefined}
            aria-label="Ask my AI about Pavan and his work"
            value={query}
            maxLength={200}
            autoComplete="off"
            autoCorrect="off"
            spellCheck="false"
            enterKeyHint="search"
            onChange={(event) => { setQuery(event.target.value); setOpen(true); setActive(-1); }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
          />
          {!query && (
            <span className="ask-ai-placeholder" aria-hidden="true">
              <span className="ai-voice">
                <i /><i /><i /><i />
              </span>
              <span key={tick} className="ask-ai-word">
                {aiQuota.suggestOnly
                  ? 'Suggest-Only \u00B7 Tap below'
                  : waitingRefill
                    ? `Refilling in ${formatCountdown(aiQuota.nextRefillAt)}`
                    : currentText}
              </span>
            </span>
          )}
        </div>
        {query && (
          <button type="button" className="ask-clear" aria-label="Clear question" onClick={() => { setQuery(''); setActive(-1); if (inputRef.current) inputRef.current.focus(); }}>
            <X size={18}/>
          </button>
        )}
        <button type="button" className="ask-go" onClick={() => ask(query)} disabled={askDisabled}>
          <Sparkles aria-hidden="true" size={18}/>
          <span>{cooldown > 0 && !typedIsInstant ? `${cooldown}s` : customBlocked && !typedIsInstant ? 'Wait' : 'Ask'}</span>
        </button>
      </div>

      {open && rows.length > 0 && (
        <ul id="ask-list" className="ask-list glass" role="listbox" aria-label="Suggested questions">
          {rows.map((row, i) => (
            <li
              key={`${row.custom ? 'custom' : 'sug'}-${row.q}`}
              id={`ask-opt-${i}`}
              role="option"
              aria-selected={i === active}
              className={`ask-row${i === active ? ' active' : ''}`}
              onMouseDown={(event) => { event.preventDefault(); ask(row.q); }}
              onMouseEnter={() => setActive(i)}
            >
              <Search aria-hidden="true" size={16}/>
              <span>{row.custom ? `Ask \u201C${row.q}\u201D` : row.q}</span>
              {!row.custom && <em className="ask-row-tag">Instant</em>}
            </li>
          ))}
        </ul>
      )}

      {customBlocked ? (
        <div className={`ai-guard-box${aiQuota.suggestOnly ? ' is-suggest-only' : ''}`} role="status">
          <div className="ai-guard-head">
            <ShieldCheck aria-hidden="true" size={16}/>
            <strong>{aiQuota.suggestOnly ? 'Suggest-Only Mode Active' : `Wave ${aiQuota.wave} Complete`}</strong>
            <span className="ai-guard-badge">
              {aiQuota.suggestOnly
                ? `Resets in ${formatCountdown(aiQuota.resetAt)}`
                : `+${aiQuota.nextWaveTokens} token${aiQuota.nextWaveTokens > 1 ? 's' : ''} in ${formatCountdown(aiQuota.nextRefillAt)}`}
            </span>
          </div>
          <p className="ai-guard-text">
            {aiQuota.suggestOnly
              ? 'Custom AI is intentionally paused to prevent over-drain. All Instant summaries below stay open, or '
              : 'Smart anti-drain pacing unlocks more custom tokens automatically. While waiting, tap any Instant summary below or '}
            <Link className="ai-guard-link" to="/chat">open Subhams Direct Chat</Link>.
          </p>
        </div>
      ) : (
        <div className={`ai-status-bar${!ready || cooldown > 0 ? ' is-warn' : ''}`} role="status">
          <div className="ai-status-row">
            <span className={`dot ${!ready || cooldown > 0 ? 'wait' : 'live'}`} aria-hidden="true" />
            <span className="ai-status-text">
              {notice
                ? notice
                : !ready
                  ? 'Subhams Server waking up\u2026'
                  : cooldown > 0
                    ? `Subhams AI cooldown \u00B7 ready in ${cooldown}s`
                    : `Subhams AI \u00B7 ${remainingTokens}/${waveSize} wave tokens`}
            </span>
            {ready && cooldown === 0 && (
              <span className="token-dots" aria-hidden="true">
                {Array.from({ length: waveSize }).map((_, idx) => (
                  <i key={idx} className={idx < remainingTokens ? 'is-on' : ''} />
                ))}
              </span>
            )}
          </div>
          <div className="limit-track" aria-hidden="true">
            <span
              className={`limit-fill${cooldown > 0 ? ' is-cool' : ''}`}
              style={{ width: `${Math.max(8, aiPercent)}%` }}
            />
          </div>
        </div>
      )}

      <div className="ask-chips-wrap">
        <p className="ask-chips-label">
          {customBlocked ? 'Instant summaries \u00B7 Always open' : 'Most searched \u00B7 Instant answers'}
        </p>
        <div className="ask-chips">
          {(customBlocked ? SUGGESTIONS.slice(0, 6) : SUGGESTIONS.slice(0, 4)).map(s => (
            <button key={s} type="button" className="chip" onClick={() => ask(s)}>{s}</button>
          ))}
        </div>
      </div>

      <div ref={slotRef} className="answer-slot" aria-live="polite">
        {loading && (
          <div className="answer glass" aria-busy="true">
            <div className="answer-head"><Sparkles aria-hidden="true" size={16}/><span>Thinking about your question</span></div>
            <div className="skeleton"><i /><i /><i /></div>
          </div>
        )}
        {answer && !loading && (
          <div className="answer glass glow" onPointerMove={trackGlow}>
            <div className="answer-head">
              <Sparkles aria-hidden="true" size={16}/>
              <span>
                {answer.source === 'instant'
                  ? 'Instant Smart Summary \u00B7 Zero AI tokens used'
                  : answer.source === 'guard'
                    ? 'Subhams Anti-Drain Guard'
                    : 'Live Answer from Subhams AI'}
              </span>
              <button type="button" className="ask-clear" aria-label="Close answer" onClick={() => setAnswer(null)}><X size={18}/></button>
            </div>
            <h2 className="answer-q">{answer.q}</h2>
            <MarkdownView compact text={answer.text}/>
            {related.length > 0 && (
              <div className="related">
                <p className="related-title">People also ask (Instant summaries)</p>
                <div className="related-list">
                  {related.map(s => <button key={s} type="button" className="chip" onClick={() => ask(s)}>{s}</button>)}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Hero({ ready }) {
  return (
    <section id="ask" className="hero">
      <div className="hero-top">
        <div className="hero-id">
          <img className="avatar" src="/profile.png" alt={SITE.name} width="64" height="64" />
          <div>
            <p className="hero-name">{SITE.name}</p>
            <p className="hero-meta"><span className="dot live" aria-hidden="true" />{SITE.availability}</p>
          </div>
        </div>
        <div className="hero-theme">
          <ThemeToggle/>
        </div>
      </div>
      <h1 className="hero-title">{SITE.headline}</h1>
      <p className="hero-intro">{SITE.intro}</p>
      <AskBox ready={ready}/>
    </section>
  );
}

function SectionHead({ id, title, sub }) {
  return (
    <div className="section-head">
      <h2 id={id} className="section-title">{title}</h2>
      {sub && <p className="section-sub">{sub}</p>}
    </div>
  );
}

function ProductCard({ product }) {
  const embedSrc = product.demo
    ? `https://www.youtube.com/embed/${product.demo.id}?autoplay=1&mute=1&loop=1&playlist=${product.demo.id}&playsinline=1&rel=0&controls=1`
    : '';

  return (
    <article className="product glass glow" onPointerMove={trackGlow} data-product={product.id}>
      <div className="product-top">
        <span className={`status ${product.tone}`}>{product.label}</span>
      </div>
      <h3 className="product-name">{product.name}</h3>
      {product.full && <p className="product-full">{product.full}</p>}
      <p className="product-problem">{product.problem}</p>

      {product.demo && (
        <div className="demo-inline">
          <iframe
            src={embedSrc}
            title={product.demo.title}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="autoplay; accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
          <span className="demo-badge">Auto-playing muted &middot; Tap video for sound</span>
        </div>
      )}

      <ul className="feature-list">
        {product.features.map(feature => (
          <li key={feature}><Check aria-hidden="true" size={16} /><span>{feature}</span></li>
        ))}
      </ul>
      {product.note && <p className="product-note">{product.note}</p>}
      <a className="product-link" href={product.url} target="_blank" rel="noopener noreferrer">
        Open {product.name}
        <ExternalLink aria-hidden="true" size={16} />
      </a>
    </article>
  );
}

function ProblemBoard() {
  const [activeId, setActiveId] = useState(PROBLEMS[0].id);
  const active = PROBLEMS.find(problem => problem.id === activeId) || PROBLEMS[0];
  const linked = active.link ? PRODUCTS.find(product => product.id === active.link.id) : null;

  const onKeyDown = (event) => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const index = PROBLEMS.findIndex(problem => problem.id === activeId);
    const step = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1;
    const next = PROBLEMS[(index + step + PROBLEMS.length) % PROBLEMS.length];
    setActiveId(next.id);
    const button = document.getElementById(`problem-tab-${next.id}`);
    if (button) button.focus();
  };

  return (
    <div className="board glass">
      <div className="board-list" role="tablist" aria-label="Problems" onKeyDown={onKeyDown}>
        {PROBLEMS.map(problem => (
          <button
            key={problem.id}
            id={`problem-tab-${problem.id}`}
            type="button"
            role="tab"
            aria-selected={problem.id === activeId}
            aria-controls="problem-panel"
            tabIndex={problem.id === activeId ? 0 : -1}
            className={`board-tab${problem.id === activeId ? ' active' : ''}`}
            onClick={() => setActiveId(problem.id)}
          >
            <span className={`status ${problem.tone}`}>{problem.label}</span>
            <span className="board-tab-title">{problem.title}</span>
          </button>
        ))}
      </div>
      <div className="board-panel" id="problem-panel" role="tabpanel" aria-labelledby={`problem-tab-${active.id}`}>
        <span className={`status ${active.tone}`}>{active.label}</span>
        <h3 className="board-title">{active.title}</h3>
        <dl className="facts">
          <div className="fact"><dt>Who it hurts</dt><dd>{active.who}</dd></div>
          <div className="fact"><dt>Why it matters</dt><dd>{active.pain}</dd></div>
          <div className="fact"><dt>{active.approachLabel}</dt><dd>{active.approach}</dd></div>
        </dl>
        {linked && (
          <a className="product-link" href={linked.url} target="_blank" rel="noopener noreferrer">
            {active.link.text}
            <ExternalLink aria-hidden="true" size={16}/>
          </a>
        )}
      </div>
    </div>
  );
}

function HowIWork() {
  return (
    <div className="how glass">
      {HOW_I_WORK.map((step, i) => (
        <div className="how-step" key={step.title}>
          <span className="how-num" aria-hidden="true">{i + 1}</span>
          <h3 className="how-title">{step.title}</h3>
          <p className="how-text">{step.text}</p>
        </div>
      ))}
    </div>
  );
}

function BuiltInHighlights() {
  return (
    <div className="built-in">
      <div className="built-in-head">
        <span className="status ok">Live on this portfolio</span>
        <p>Two interactive systems engineered directly into this site to show how I design cost control, privacy, and abuse prevention:</p>
      </div>
      <div className="built-in-grid">
        <a href="#ask" className="built-card glass glow" onPointerMove={trackGlow}>
          <div className="built-card-top">
            <Sparkles aria-hidden="true" size={18}/>
            <strong>Subhams AI Product Advocate</strong>
            <span className="built-go">Try AI &rarr;</span>
          </div>
          <p>
            Multi-model Gemini fallback with <strong>progressive wave tokens (3 &rarr; 2 &rarr; 1 &rarr; Suggest-Only)</strong>, live refill timer, and zero-token instant summaries in English &amp; Telugu.
          </p>
        </a>

        <Link className="built-card glass glow" onPointerMove={trackGlow} to="/chat">
          <div className="built-card-top">
            <MessageCircle aria-hidden="true" size={18}/>
            <strong>Subhams Direct Chat App</strong>
            <span className="built-go">Open App &rarr;</span>
          </div>
          <p>
            No-login, privacy-first WhatsApp-style messenger with <strong>English/Telugu Subhams Shield</strong>, 3-message anti-spam gate, two-way typing animation, and instant full-screen app mode.
          </p>
        </Link>
      </div>
    </div>
  );
}

function ArticleList({ articles, ready }) {
  if (!ready) {
    return (
      <div className="article-list" aria-busy="true">
        <div className="article-card glass skeleton-card"><div className="skeleton"><i /><i /><i /></div></div>
      </div>
    );
  }
  if (!articles.length) return <p className="empty glass">No articles yet. The first one is on its way.</p>;

  return (
    <div className="article-list">
      {articles.map(article => {
        const itemKey = article._id || article.slug;
        const itemUrl = `/article/${article.slug}`;
        return (
          <Link className="article-card glass glow" key={itemKey} onPointerMove={trackGlow} to={itemUrl}>
            <span className="article-meta">{formatDate(article.createdAt)}</span>
            <h3 className="article-title">{article.title}</h3>
            <p className="article-excerpt">{makeExcerpt(article)}</p>
            <div className="article-stats">
              <span><Heart aria-hidden="true" size={15}/> {article.likes || 0}</span>
              <span><MessageCircle aria-hidden="true" size={15}/> {article.commentCount ?? article.comments?.length ?? 0}</span>
              <span className="article-read">Read article</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

function SiteFooter() {
  return (
    <footer className="footer">
      <div className="footer-links">
        <a href={SITE.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href={SITE.youtube} target="_blank" rel="noopener noreferrer">YouTube</a>
        <Link to="/chat">Direct Chat App</Link>
        <Link to="/legal">Privacy policy and terms</Link>
      </div>
      <p className="footer-note">{'\u00A9'} {new Date().getFullYear()} {SITE.name}. Powered by <span className="brand-text">Subhams</span></p>
    </footer>
  );
}

export function ArchitectPortfolio() {
  const { articles, ready } = useArticles();

  return (
    <div className="page">
      <Helmet>
        <title>{`${SITE.name} | ${SITE.role}`}</title>
        <meta name="description" content="Product Manager who finds real problems and builds products that fix them. See three live products, the problems behind them, and ask my AI anything." />
        <link rel="canonical" href={`${SITE.url}/`} />
        <meta property="og:title" content={`${SITE.name} | ${SITE.role}`} />
        <meta property="og:description" content="Three products built end to end: Secure Agent, PMMS and Subhams Hub. Ask my AI anything." />
        <meta property="og:url" content={`${SITE.url}/`} />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify(PERSON_SCHEMA)}</script>
      </Helmet>
      <a className="skip-link" href="#work">Skip to products</a>
      <Backdrop/>
      <Navigation/>

      <main className="container">
        <Hero ready={ready}/>

        <section id="work" className="section">
          <SectionHead sub="Each one starts with a real problem. I wrote the logic, and I decided what to build and what to leave for later." title="Products I built"/>
          <div className="product-grid">
            {PRODUCTS.map(product => <ProductCard key={product.id} product={product}/>)}
          </div>
          <BuiltInHighlights/>
        </section>

        <section id="problems" className="section">
          <SectionHead sub="What I have solved, what I am building, and what is still open. I keep this list honest." title="Problems I am working on"/>
          <ProblemBoard/>
        </section>

        <section className="section" aria-labelledby="how-title">
          <SectionHead id="how-title" title="How I work"/>
          <HowIWork/>
        </section>

        <section id="writing" className="section">
          <SectionHead sub="Notes on products, users and what I learn while building." title="Writing"/>
          <ArticleList articles={articles} ready={ready}/>
        </section>

        <section id="contact" className="section">
          <SectionHead sub="Hiring, a partnership, or a question about a product? Write here and I will reply in this chat." title="Message me directly"/>
          <ContactChat/>
        </section>
      </main>

      <SiteFooter/>
    </div>
  );
}

/* ==========================================================================
8. DIRECT CHAT (Visitor Side — Embedded & Standalone /chat App Mode)
   ========================================================================== */
const MAX_CHAT_WORDS = 45;
const MAX_CHAT_CHARS = 300;
const MAX_UNANSWERED_MSGS = 3;

const CHAT_STARTERS = [
  'Hi Pavan, reaching out about a Product Manager role.',
  'I tried your products and have quick feedback.',
  'Interested in collaborating with Subhams Networks.'
];

function ContactChat({ standalone = false }) {
  const navigate = useNavigate();
  const [visitorToken, setVisitorToken] = useState(null);
  const [message, setMessage] = useState('');
  const [chatLog, setChatLog] = useState(() => {
    const saved = readJson(CHAT_KEY, []);
    return Array.isArray(saved)
      ? saved.filter(msg => msg && !String(msg._id).startsWith('temp'))
      : [];
  });
  const [chatReason, setChatReason] = useState(null);
  const [serverLocked, setServerLocked] = useState(false);
  const [isBanned, setIsBanned] = useState(() => loadStrikes() >= 3);
  const [adminTyping, setAdminTyping] = useState(false);
  const [repliedPing, setRepliedPing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [menuFor, setMenuFor] = useState(null);
  const [connected, setConnected] = useState(false);

  const bodyRef = useRef(null);
  const strikes = useRef(loadStrikes());
  const isBannedRef = useRef(isBanned);
  const errorTimer = useRef(null);
  const pingTimer = useRef(null);
  const visitorTypingTimer = useRef(null);
  const visitLogged = useRef(false);

  const isAppFull = standalone || expanded;

  const unansweredCount = useMemo(() => {
    let count = 0;
    for (let i = chatLog.length - 1; i >= 0; i -= 1) {
      const entry = chatLog[i];
      if (entry.sender === 'bot') continue;
      if (entry.type === 'sent') count += 1;
      else break;
    }
    return count;
  }, [chatLog]);

  const waitingForReply = unansweredCount >= MAX_UNANSWERED_MSGS || serverLocked;
  const inputLocked = waitingForReply || isBanned;

  const wordCount = useMemo(() => {
    const trimmed = message.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [message]);

  const overWordLimit = wordCount > MAX_CHAT_WORDS;

  const showReason = useCallback((tone, title, detail, persist = false) => {
    setChatReason({ tone, title, detail });
    clearTimeout(errorTimer.current);
    if (!persist) {
      errorTimer.current = setTimeout(() => setChatReason(null), 9000);
    }
  }, []);

  const registerViolation = useCallback((title, detail) => {
    strikes.current += 1;
    store.set(STRIKE_KEY, JSON.stringify({ count: strikes.current, at: Date.now() }));
    if (strikes.current >= 3) {
      isBannedRef.current = true;
      setIsBanned(true);
      showReason('banned', 'Chat access blocked (3/3 strikes)', BAN_TEXT, true);
    } else {
      showReason('strike', title || `Subhams Shield Warning (Strike ${strikes.current}/3)`, detail);
    }
  }, [showReason]);

  useEffect(() => () => {
    clearTimeout(errorTimer.current);
    clearTimeout(pingTimer.current);
    clearTimeout(visitorTypingTimer.current);
  }, []);

  useEffect(() => {
    let alive = true;
    getVisitorSession()
      .then(session => { if (alive) setVisitorToken(session.token); })
      .catch(error => console.error('Unable to start visitor session:', error));
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!expanded || standalone) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event) => { if (event.key === 'Escape') setExpanded(false); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = previous; document.removeEventListener('keydown', onKey); };
  }, [expanded, standalone]);

  useEffect(() => {
    const confirmed = chatLog.filter(msg => !String(msg._id).startsWith('temp'));
    store.set(CHAT_KEY, JSON.stringify(confirmed));
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [chatLog, adminTyping]);

  useEffect(() => {
    const scrollToBottom = () => {
      if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    };
    window.addEventListener('resize', scrollToBottom);
    window.visualViewport?.addEventListener('resize', scrollToBottom);
    return () => {
      window.removeEventListener('resize', scrollToBottom);
      window.visualViewport?.removeEventListener('resize', scrollToBottom);
    };
  }, []);

  useEffect(() => {
    const trackClick = () => { if (socket.connected) socket.emit('log_event', { type: 'click' }); };
    document.addEventListener('click', trackClick);
    return () => document.removeEventListener('click', trackClick);
  }, []);

  useEffect(() => {
    if (!visitorToken) return undefined;
    socket.auth = { token: visitorToken };
    if (socket.connected) socket.disconnect();

    const onConnect = () => {
      setConnected(true);
      socket.emit('join_visitor');
      if (!visitLogged.current) { visitLogged.current = true; socket.emit('log_event', { type: 'visit' }); }
    };
    const onDisconnect = (reason) => {
      setConnected(false);
      setAdminTyping(false);
      if (reason === 'io server disconnect' && !isBannedRef.current) socket.connect();
    };
    const onConnectError = (error) => {
      setConnected(false);
      if (error.message === 'Invalid or expired credentials') {
        getVisitorSession(true)
          .then(session => setVisitorToken(session.token))
          .catch(refreshError => console.error('Unable to renew visitor session:', refreshError));
      }
    };

    const onHistorySynced = (data) => {
      if (data.status === 'success' && Array.isArray(data.history)) {
        const synced = data.history.map(msg => ({
          _id: msg._id,
          type: msg.sender === 'Visitor' ? 'sent' : 'received',
          sender: msg.sender === 'Visitor' ? 'visitor' : 'admin',
          text: msg.message,
          time: cleanTimestamp(msg.timestamp),
          reaction: msg.reaction || null
        }));
        setServerLocked(false);
        setChatLog(synced);

        const last = synced[synced.length - 1];
        if (!last || last.sender === 'admin') {
          setChatReason(prev => (prev?.tone === 'banned' ? prev : null));
        }
      }
    };
    const onAdminTyping = (data) => setAdminTyping(Boolean(data?.typing));
    const onAdminMsg = (data) => {
      const isObj = typeof data === 'object' && data !== null;
      setAdminTyping(false);
      setServerLocked(false);
      strikes.current = 0;
      store.remove(STRIKE_KEY);
      isBannedRef.current = false;
      setIsBanned(false);
      setChatReason(null);
      setRepliedPing(true);
      clearTimeout(pingTimer.current);
      pingTimer.current = setTimeout(() => setRepliedPing(false), 6000);

      setChatLog(prev => [...prev, {
        _id: isObj ? data._id : `msg_${Date.now()}`,
        type: 'received',
        sender: 'admin',
        text: isObj ? data.message : data,
        time: cleanTimestamp(isObj ? data.timestamp : getCleanTime()),
        reaction: isObj ? data.reaction : null
      }]);
    };
    const onBotReply = (data) => {
      setChatLog(prev => [...prev, {
        _id: data._id || `bot_${Date.now()}`,
        type: 'received',
        sender: 'bot',
        text: data.message,
        time: cleanTimestamp(data.timestamp || getCleanTime()),
        reaction: null
      }]);
    };
    const onMsgSaved = (data) => {
      setChatLog(prev => {
        const reversed = [...prev].reverse();
        let revIdx = reversed.findIndex(
          msg => msg.type === 'sent' && msg.text === data.message && String(msg._id).startsWith('temp')
        );
        if (revIdx === -1) {
          revIdx = reversed.findIndex(msg => msg.type === 'sent' && String(msg._id).startsWith('temp'));
        }
        if (revIdx === -1) return prev;
        const realIndex = prev.length - 1 - revIdx;
        return prev.map((msg, i) => (
          i === realIndex
            ? { ...msg, _id: data._id, text: data.message, time: cleanTimestamp(data.timestamp) }
            : msg
        ));
      });
    };
    const onReaction = (data) => {
      setChatLog(prev => prev.map(msg => (msg._id === data.messageId ? { ...msg, reaction: data.reaction } : msg)));
    };
    const onMessageRejected = (data) => {
      setChatLog(prev => prev.filter(msg => !String(msg._id).startsWith('temp')));
      const errText = data?.error || '';
      const isWait = data?.code === 'waiting_for_reply' || /3 messages|wait for pavan/i.test(errText);
      if (isWait || /limit|words|characters|too fast|cooldown/i.test(errText)) {
        if (isWait) setServerLocked(true);
        showReason('limit', data?.title || 'Message paused', errText || 'Please wait for Pavan to reply.', isWait);
        return;
      }
      registerViolation(data?.title, errText || 'This message was blocked by Subhams Shield.');
    };
    const onChatNotice = (data) => {
      setChatLog(prev => prev.filter(msg => !String(msg._id).startsWith('temp')));
      const isWait = data?.code === 'waiting_for_reply' || /3 messages|wait for pavan/i.test(data?.error || '');
      if (isWait) setServerLocked(true);
      showReason('limit', data?.title || 'Message paused', data?.error || 'Please wait before sending another message.', isWait);
    };
    const onChatError = (data) => {
      setChatLog(prev => prev.filter(msg => !String(msg._id).startsWith('temp')));
      showReason('info', 'Could not send', data?.error || 'Unable to send message right now.');
    };
    const onSecurityAlert = (data) => {
      setChatLog(prev => prev.filter(msg => !String(msg._id).startsWith('temp')));
      isBannedRef.current = true;
      setIsBanned(true);
      showReason('banned', data?.title || 'Chat access blocked', data?.message || BAN_TEXT, true);
    };
    const onChatWiped = () => {
      setChatLog([]);
      setServerLocked(false);
      setAdminTyping(false);
      strikes.current = 0;
      store.remove(STRIKE_KEY);
      isBannedRef.current = false;
      setIsBanned(false);
      showReason('info', 'Conversation cleared', 'This conversation was ended and cleared by Pavan.');
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    socket.on('visitor_history_synced', onHistorySynced);
    socket.on('admin_typing_status', onAdminTyping);
    socket.on('admin_msg_received', onAdminMsg);
    socket.on('bot_reply', onBotReply);
    socket.on('msg_saved_confirmation', onMsgSaved);
    socket.on('reaction_updated', onReaction);
    socket.on('message_rejected', onMessageRejected);
    socket.on('chat_notice', onChatNotice);
    socket.on('chat_error', onChatError);
    socket.on('security_alert', onSecurityAlert);
    socket.on('chat_wiped_by_admin', onChatWiped);
    socket.connect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.off('visitor_history_synced', onHistorySynced);
      socket.off('admin_typing_status', onAdminTyping);
      socket.off('admin_msg_received', onAdminMsg);
      socket.off('bot_reply', onBotReply);
      socket.off('msg_saved_confirmation', onMsgSaved);
      socket.off('reaction_updated', onReaction);
      socket.off('message_rejected', onMessageRejected);
      socket.off('chat_notice', onChatNotice);
      socket.off('chat_error', onChatError);
      socket.off('security_alert', onSecurityAlert);
      socket.off('chat_wiped_by_admin', onChatWiped);
      socket.disconnect();
      socket.auth = {};
    };
  }, [visitorToken, registerViolation, showReason]);

  const sendText = (rawText) => {
    const trimmed = (rawText || '').trim();
    if (!trimmed) return;

    if (isBanned) {
      showReason('banned', 'Chat access blocked', 'Your session is blocked due to repeated policy violations.', true);
      return;
    }
    if (waitingForReply) {
      showReason('limit', '3/3 messages sent \u00B7 Waiting for Pavan', 'To prevent spam, messaging pauses after 3 unanswered notes and unlocks automatically when Pavan replies.', true);
      return;
    }
    if (trimmed.length > MAX_CHAT_CHARS) {
      showReason('limit', 'Character limit reached', `Please keep messages under ${MAX_CHAT_CHARS} characters.`);
      return;
    }
    if (trimmed.split(/\s+/).length > MAX_CHAT_WORDS) {
      showReason('limit', 'Word limit reached', `Please keep messages under ${MAX_CHAT_WORDS} words.`);
      return;
    }
    if (!visitorToken || !socket.connected) {
      showReason('info', 'Connecting\u2026', 'Still connecting to Subhams Server. Please try again in a few seconds.');
      return;
    }

    const scan = scanClientMessage(trimmed);
    if (!scan.safe) {
      if (scan.severity === 'abuse') {
        registerViolation('Subhams Shield Blocked', scan.error);
      } else {
        showReason('info', 'Please edit your message', scan.error);
      }
      return;
    }

    setChatReason(null);
    clearTimeout(visitorTypingTimer.current);
    socket.emit('visitor_typing', { typing: false });
    socket.emit('stream_secure_msg', { message: scan.text });
    setChatLog(prev => [...prev, { _id: `temp_${Date.now()}`, type: 'sent', sender: 'visitor', text: scan.text, time: getCleanTime(), reaction: null }]);
    setMessage('');
    setShowEmoji(false);
    setMenuFor(null);
  };

  const handleSend = (event) => {
    event.preventDefault();
    sendText(message);
  };

  const handleReact = (messageId, reaction) => {
    if (!messageId || String(messageId).startsWith('temp')) return;
    socket.emit('react_to_msg', { messageId, reaction });
    setChatLog(prev => prev.map(msg => (msg._id === messageId ? { ...msg, reaction } : msg)));
    setMenuFor(null);
  };

  const shownCount = Math.min(MAX_UNANSWERED_MSGS, serverLocked ? MAX_UNANSWERED_MSGS : unansweredCount);

  return (
    <div className={`chat wa-chat wa-ai-premium${isAppFull ? ' expanded' : ''}${standalone ? ' is-standalone' : ''}`}>
      <div className="chat-head wa-head">
        <div className="chat-who">
          {standalone && (
            <button type="button" className="wa-back-btn" onClick={() => navigate('/')} aria-label="Back to portfolio">
              <ArrowLeft size={19} />
            </button>
          )}
          <div className="chat-avatar">
            <img src="/profile.png" alt="" width="44" height="44" />
            <span className={`dot ${isBanned ? 'bad' : connected ? 'live' : 'wait'}`} aria-hidden="true" />
          </div>
          <div className="wa-who-text">
            <div className="wa-name-row">
              <strong>{SITE.short}</strong>
              <span className="wa-shield-tag"><ShieldCheck aria-hidden="true" size={11} /> Shield</span>
            </div>
            <span className={`chat-sub${adminTyping ? ' is-typing' : repliedPing ? ' is-replied' : ''}`}>
              {isBanned
                ? 'Blocked by Subhams Shield'
                : adminTyping
                  ? 'typing\u2026'
                  : repliedPing
                    ? 'Online \u00B7 Replied'
                    : connected
                      ? 'Online \u00B7 No-login private chat'
                      : 'Connecting\u2026'}
            </span>
          </div>
        </div>

        <div className="wa-head-actions">
          {!standalone && (
            <Link aria-label="Open standalone Direct Chat app" className="wa-expand-btn is-app-link" to="/chat">
              <Sparkles aria-hidden="true" size={14} />
              <span>Open App</span>
            </Link>
          )}
          {!standalone && (
            <button
              type="button"
              className="wa-expand-btn"
              onClick={() => setExpanded(value => !value)}
              aria-label={expanded ? 'Close full screen chat' : 'Open full screen chat'}
            >
              {expanded ? <Minimize2 aria-hidden="true" size={15} /> : <Maximize2 aria-hidden="true" size={15} />}
              <span>{expanded ? 'Close' : 'Expand'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="chat-body wa-body" ref={bodyRef} onClick={() => setMenuFor(null)}>
        <p className="wa-encrypt-pill">
          <ShieldCheck aria-hidden="true" size={13} />
          <span>No phone or email login &middot; Protected by Subhams Shield</span>
        </p>

        {chatLog.length === 0 && (
          <div className="wa-empty">
            <span className="wa-empty-badge"><Sparkles aria-hidden="true" size={13} /> Direct Secure Line</span>
            <strong>Message {SITE.short} directly</strong>
            <span>Private session stored only on this device. Tap a starter or write below:</span>
            <div className="wa-starters">
              {CHAT_STARTERS.map(starter => (
                <button
                  key={starter}
                  type="button"
                  className="wa-starter-btn"
                  disabled={inputLocked || !connected}
                  onClick={() => sendText(starter)}
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>
        )}

        {chatLog.map((log, i) => {
          const mine = log.type === 'sent';
          const isTemp = !log._id || String(log._id).startsWith('temp');
          const canReact = !isTemp && log.sender !== 'bot';

          return (
            <div
              key={log._id || i}
              className={`msg-wrap wa-wrap ${mine ? 'sent' : 'received'}${log.reaction ? ' has-reaction' : ''}`}
            >
              <div className="msg-row wa-row">
                <div
                  className={`msg wa-bubble${log.sender === 'admin' ? ' is-admin-grow' : ''}${canReact ? ' is-reactable' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (canReact) setMenuFor(menuFor === log._id ? null : log._id);
                  }}
                >
                  {!mine && log.sender === 'bot' && (
                    <span className="msg-author is-bot">Subhams AI</span>
                  )}
                  <span className="wa-text">{log.text}</span>
                  <span className="wa-meta">
                    <span className="wa-time">{log.time}</span>
                    {mine && (
                      <span
                        className={`wa-ticks${isTemp ? '' : ' is-delivered'}`}
                        aria-label={isTemp ? 'Sending' : 'Delivered'}
                      >
                        {isTemp ? '\u2713' : '\u2713\u2713'}
                      </span>
                    )}
                  </span>
                  {log.reaction && <span className="msg-reaction wa-reaction">{log.reaction}</span>}
                </div>
              </div>

              {menuFor === log._id && canReact && (
                <div className="react-menu wa-react-menu" onClick={(e) => e.stopPropagation()}>
                  {QUICK_REACTIONS.map(emoji => (
                    <button key={emoji} type="button" onClick={() => handleReact(log._id, emoji)}>
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {adminTyping && (
          <div className="msg-wrap wa-wrap received">
            <div className="msg wa-bubble typing-bubble" role="status" aria-live="polite">
              <span className="typing-dots" aria-label="Pavan is typing">
                <i /><i /><i />
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="chat-foot wa-foot">
        <div className={`chat-limit-bar wa-limit${inputLocked || overWordLimit ? ' is-locked' : repliedPing ? ' is-unlocked' : ''}`}>
          <div className="chat-limit-top">
            <span>
              {isBanned
                ? 'Blocked \u00B7 Policy violations'
                : waitingForReply
                  ? '3/3 sent \u00B7 Waiting for Pavan'
                  : repliedPing
                    ? 'Pavan replied \u00B7 Chat unlocked'
                    : `${shownCount}/${MAX_UNANSWERED_MSGS} before reply`}
            </span>
            <span className={overWordLimit ? 'is-over' : ''}>
              {wordCount}/{MAX_CHAT_WORDS} words
            </span>
          </div>
          <div className="limit-track dark" aria-hidden="true">
            <span
              className={`limit-fill${inputLocked ? ' is-empty' : ''}`}
              style={{ width: `${isBanned ? 100 : (shownCount / MAX_UNANSWERED_MSGS) * 100}%` }}
            />
          </div>
        </div>

        {(chatReason || (waitingForReply && !isBanned)) && (
          <div
            className={`chat-reason-card tone-${chatReason?.tone || 'limit'}`}
            role="alert"
          >
            <AlertTriangle aria-hidden="true" size={17} />
            <div>
              <strong>{chatReason?.title || '3-message limit reached \u00B7 Waiting for Pavan'}</strong>
              <p>
                {chatReason?.detail || 'You sent 3 unanswered messages. Chat unlocks automatically as soon as Pavan replies.'}
              </p>
            </div>
          </div>
        )}

        {showEmoji && !inputLocked && (
          <div className="emoji-row wa-emojis">
            {EMOJIS.map(emoji => (
              <button
                key={emoji}
                type="button"
                className="emoji-btn"
                onClick={() => setMessage(prev => prev + emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <form className="chat-form wa-form" onSubmit={handleSend}>
          <div className={`wa-input-pill${chatReason || overWordLimit ? ' is-error' : ''}${inputLocked ? ' is-disabled' : ''}`}>
            <button
              type="button"
              className="wa-emoji-toggle"
              disabled={inputLocked}
              onClick={() => setShowEmoji(value => !value)}
              aria-label="Insert emoji"
            >
              <Plus size={19} />
            </button>
            <input
              className="wa-input"
              value={message}
              disabled={inputLocked}
              onFocus={() => {
                setTimeout(() => {
                  if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
                }, 280);
              }}
              onChange={(event) => {
                const val = event.target.value;
                setMessage(val);
                if (chatReason && chatReason.tone !== 'banned') setChatReason(null);
                if (socket.connected && !inputLocked) {
                  socket.emit('visitor_typing', { typing: Boolean(val.trim()) });
                  clearTimeout(visitorTypingTimer.current);
                  visitorTypingTimer.current = setTimeout(() => {
                    socket.emit('visitor_typing', { typing: false });
                  }, 2200);
                }
              }}
              placeholder={
                isBanned
                  ? 'Blocked by Subhams Shield'
                  : waitingForReply
                    ? 'Waiting for Pavan to reply\u2026'
                    : 'Message'
              }
              aria-label="Your message"
              maxLength={MAX_CHAT_CHARS}
              autoComplete="off"
              enterKeyHint="send"
            />
          </div>
          <button
            type="submit"
            className="wa-send-btn"
            disabled={inputLocked || !message.trim() || overWordLimit}
            aria-label="Send message"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}

/* ==========================================================================
9. ARTICLE PAGE
   ========================================================================== */
export function ArticleView() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [state, setState] = useState('loading');
  const [isLiking, setIsLiking] = useState(false);
  const [liked, setLiked] = useState(() => readJson(LIKED_KEY, []).includes(slug));
  const [commentName, setCommentName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [commentError, setCommentError] = useState('');

  useEffect(() => {
    let alive = true;
    setState('loading');
    fetch(`${BACKEND_URL}/api/articles/${slug}`)
      .then(async res => {
        if (!res.ok) throw new Error('missing');
        return res.json();
      })
      .then(data => { if (alive) { setArticle(data); setState('ready'); window.scrollTo(0, 0); } })
      .catch(() => { if (alive) setState('missing'); });
    return () => { alive = false; };
  }, [slug]);

  const handleLike = async () => {
    if (isLiking || liked) return;
    setIsLiking(true);
    try {
      const res = await fetchWithVisitorAuth(`${BACKEND_URL}/api/articles/${slug}/like`, { method: 'POST' });
      if (res.status === 409) {
        setLiked(true);
      } else if (!res.ok) {
        throw new Error(`Like failed with status ${res.status}`);
      } else {
        const data = await res.json();
        setArticle(prev => ({ ...prev, likes: data.likes }));
        setLiked(true);
        store.set(LIKED_KEY, JSON.stringify([...new Set([...readJson(LIKED_KEY, []), slug])]));
      }
    } catch (error) {
      console.error('Unable to like article:', error);
    } finally {
      setIsLiking(false);
    }
  };

  const handleCommentSubmit = async (event) => {
    event.preventDefault();
    if (!commentText.trim()) return;
    setIsSubmitting(true);
    setCommentError('');
    try {
      const res = await fetchWithVisitorAuth(`${BACKEND_URL}/api/articles/${slug}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: commentName, text: commentText })
      });
      if (res.status === 429) throw new Error('You have posted too many comments. Please try again later.');
      if (!res.ok) throw new Error('The comment could not be posted. Please try again.');
      const updated = await res.json();
      setArticle(prev => ({ ...prev, comments: updated }));
      setCommentText('');
    } catch (error) {
      setCommentError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (state !== 'ready') {
    return (
      <div className="page state-page">
        <Backdrop/>
        <div className="glass state-card">
          <h1>{state === 'loading' ? 'Loading the article\u2026' : 'Article not found'}</h1>
          <p>{state === 'loading' ? 'The server may take a moment to wake up.' : 'This link may be old or mistyped.'}</p>
          <button type="button" className="ad-btn primary" onClick={() => navigate('/')}>Back to the portfolio</button>
        </div>
      </div>
    );
  }

  const plain = (article.content || '').replace(/<[^>]*>?/gm, '');
  const description = plain.replace(/[#*`>_~]/g, '').replace(/\s+/g, ' ').trim().slice(0, 150) || 'Read this article on my portfolio.';
  const minutes = Math.max(1, Math.round(plain.split(/\s+/).filter(Boolean).length / 200));
  const url = `${SITE.url}/article/${slug}`;

  return (
    <div className="page">
      <Helmet>
        <title>{`${article.title} | ${SITE.short}`}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={`${article.title} | ${SITE.short}`} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="article" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={article.title} />
        <meta name="twitter:description" content={description} />
      </Helmet>
      <Backdrop/>

      <div className="article-bar">
        <button type="button" className="back-btn glass" onClick={() => navigate('/')}><ArrowLeft aria-hidden="true" size={18}/> Back to portfolio</button>
        <ThemeToggle/>
      </div>

      <article className="reader glass">
        <header className="reader-head">
          <h1 className="reader-title">{article.title}</h1>
          <div className="byline-row">
            <div className="byline">
              <img src="/profile.png" alt="" className="byline-avatar" width="48" height="48" />
              <div>
                <strong>{SITE.short}</strong>
                <span>{formatDate(article.createdAt)}, {minutes} min read</span>
              </div>
            </div>
            <button type="button" onClick={handleLike} disabled={isLiking} className={`like-btn${liked ? ' liked' : ''}`} aria-pressed={liked}>
              <Heart aria-hidden="true" size={18}/> {article.likes || 0}
              <span className="sr-only">{liked ? 'Liked' : 'Like this article'}</span>
            </button>
          </div>
        </header>

        <MarkdownView text={article.content}/>

        <section className="comments" aria-labelledby="comments-title">
          <h2 id="comments-title" className="comments-title">Discussion ({article.comments?.length || 0})</h2>
          <form onSubmit={handleCommentSubmit} className="comment-form">
            <input className="field" type="text" placeholder="Your name (optional)" aria-label="Your name" value={commentName} maxLength={80} onChange={(e) => setCommentName(e.target.value)} />
            <textarea className="field" placeholder="Add to the discussion" aria-label="Your comment" value={commentText} maxLength={2000} required onChange={(e) => setCommentText(e.target.value)} />
            {commentError && <p className="form-error" role="alert">{commentError}</p>}
            <button type="submit" className="ad-btn primary" disabled={isSubmitting}>{isSubmitting ? 'Posting\u2026' : 'Post comment'}</button>
          </form>

          <div className="comment-list">
            {(article.comments || []).map((c, i) => (
              <div key={i} className="comment">
                <div className="comment-avatar" aria-hidden="true">{(c.name || 'A').charAt(0).toUpperCase()}</div>
                <div className="comment-body">
                  <div className="comment-top"><strong>{c.name}</strong><span>{formatDate(c.createdAt)}</span></div>
                  <p>{c.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </article>
      <SiteFooter/>
    </div>
  );
}

/* ==========================================================================
10. ADMIN DASHBOARD (Strict Google Sign-In, Chats, and Writing)
   ========================================================================== */
export function AdminDashboard() {
  const [typingRooms, setTypingRooms] = useState({});
  const [adminView, setAdminView] = useState('chats');
  const [adminToken, setAdminToken] = useState(() => sessionStorage.getItem(ADMIN_TOKEN_KEY) || '');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const [analytics, setAnalytics] = useState({ visits: 0, clicks: 0, searches: 0 });
  const [conversations, setConversations] = useState(readAdminSessionChats);
  const [activeRoom, setActiveRoom] = useState(null);
  const [replyInputs, setReplyInputs] = useState({});
  const [isConnected, setIsConnected] = useState(false);
  const [menuFor, setMenuFor] = useState(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const [articleTitle, setArticleTitle] = useState('');
  const [articleTags, setArticleTags] = useState('');
  const [articleContent, setArticleContent] = useState('');
  const [publishMsg, setPublishMsg] = useState('');
  const chatRef = useRef(null);
  const activeRoomRef = useRef(null);
  const typingTimer = useRef(null);
  const googleBtnRef = useRef(null);

  useEffect(() => () => clearTimeout(typingTimer.current), []);
  useEffect(() => { activeRoomRef.current = activeRoom; }, [activeRoom]);

  useEffect(() => {
    if (chatRef.current && adminView === 'chats') chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [conversations, activeRoom, adminView, typingRooms]);

  useEffect(() => {
    try {
      sessionStorage.setItem(ADMIN_CHATS_KEY, JSON.stringify(conversations));
    } catch { /* session storage unavailable */ }
  }, [conversations]);

  const handleGoogleCredential = useCallback(async (response) => {
    const credential = response?.credential;
    if (!credential) {
      setLoginError('Google sign-in did not return a valid credential.');
      return;
    }
    setIsLoggingIn(true);
    setLoginError('');
    try {
      const res = await fetch(`${BACKEND_URL}/api/admin/google-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setLoginError(data.error || (res.status === 429 ? 'Too many attempts. Try again later.' : 'Access denied.'));
        return;
      }
      if (!data.token) throw new Error('Missing admin session token');
      sessionStorage.setItem(ADMIN_TOKEN_KEY, data.token);
      setAdminToken(data.token);
    } catch (error) {
      console.error('Google admin login failed:', error);
      setLoginError('Unable to reach server. Please check connection and try again.');
    } finally {
      setIsLoggingIn(false);
    }
  }, []);

  useEffect(() => {
    if (adminToken || !GOOGLE_CLIENT_ID) return undefined;
    let cancelled = false;
    let timer;

    const mountGoogleButton = () => {
      if (cancelled) return;
      const gsi = window.google?.accounts?.id;
      if (!gsi || !googleBtnRef.current) {
        timer = setTimeout(mountGoogleButton, 250);
        return;
      }
      gsi.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredential,
        auto_select: false,
        cancel_on_tap_outside: true
      });
      googleBtnRef.current.innerHTML = '';
      gsi.renderButton(googleBtnRef.current, {
        theme: 'filled_black',
        size: 'large',
        shape: 'pill',
        text: 'signin_with',
        width: 280
      });
      setGoogleReady(true);
    };

    mountGoogleButton();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [adminToken, handleGoogleCredential]);

  useEffect(() => {
    if (!adminToken) {
      socket.disconnect();
      socket.auth = {};
      return undefined;
    }
    socket.auth = { token: adminToken };
    if (socket.connected) socket.disconnect();

    const onConnect = () => { setIsConnected(true); socket.emit('join_admin'); };
    const onDisconnect = (reason) => { setIsConnected(false); if (reason === 'io server disconnect') socket.connect(); };
    const onConnectError = (error) => {
      if (error.message === 'Invalid or expired credentials') {
        sessionStorage.removeItem(ADMIN_TOKEN_KEY);
        setAdminToken('');
        setLoginError('Your admin session expired. Please sign in with Google again.');
      } else {
        setLoginError('Unable to connect to the admin service.');
      }
    };
    const onAdminConfirmation = (payload) => {
      if (payload && payload.offlineHistory) {
        const next = {};
        Object.keys(payload.offlineHistory).forEach((roomId) => {
          next[roomId] = payload.offlineHistory[roomId].map(msg => ({
            _id: msg._id,
            sender: msg.sender === 'Visitor' ? 'visitor' : 'admin',
            text: msg.message,
            time: cleanTimestamp(msg.timestamp),
            reaction: msg.reaction
          }));
        });
        setConversations(next);
      }
    };
    const onNewVisitorMsg = (data) => {
      setTypingRooms(prev => ({ ...prev, [data.roomId]: false }));
      setConversations(prev => ({
        ...prev,
        [data.roomId]: [...(prev[data.roomId] || []), { _id: data._id, sender: 'visitor', text: data.message, time: cleanTimestamp(data.timestamp), reaction: data.reaction }]
      }));
    };
    const onVisitorTyping = (data) => {
      if (!data?.roomId) return;
      setTypingRooms(prev => ({ ...prev, [data.roomId]: Boolean(data.typing) }));
    };
    const onReaction = (data) => {
      setConversations(prev => {
        const room = prev[data.roomId];
        if (!room) return prev;
        return { ...prev, [data.roomId]: room.map(msg => (msg._id === data.messageId ? { ...msg, reaction: data.reaction } : msg)) };
      });
    };
    const onAdminSaved = (data) => {
      setConversations(prev => {
        const room = prev[data.targetRoom];
        if (!room) return prev;
        const index = [...room].reverse().findIndex(msg => msg.sender === 'admin' && msg.text === data.message && String(msg._id).startsWith('temp'));
        if (index === -1) return prev;
        const realIndex = room.length - 1 - index;
        return { ...prev, [data.targetRoom]: room.map((msg, i) => (i === realIndex ? { ...msg, _id: data._id, time: cleanTimestamp(data.timestamp) } : msg)) };
      });
    };
    const onAnalyticsUpdate = (data) => setAnalytics(data);
    const onChatDeletedSuccess = (data) => {
      setConversations(prev => { const next = { ...prev }; delete next[data.roomId]; return next; });
      setReplyInputs(prev => { const next = { ...prev }; delete next[data.roomId]; return next; });
      setTypingRooms(prev => { const next = { ...prev }; delete next[data.roomId]; return next; });
      if (activeRoomRef.current === data.roomId) setActiveRoom(null);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    socket.on('admin_joined_confirmation', onAdminConfirmation);
    socket.on('new_visitor_msg', onNewVisitorMsg);
    socket.on('reaction_updated', onReaction);
    socket.on('admin_msg_saved', onAdminSaved);
    socket.on('analytics_update', onAnalyticsUpdate);
    socket.on('chat_deleted_success', onChatDeletedSuccess);
    socket.on('visitor_typing_status', onVisitorTyping);
    socket.connect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.off('admin_joined_confirmation', onAdminConfirmation);
      socket.off('new_visitor_msg', onNewVisitorMsg);
      socket.off('reaction_updated', onReaction);
      socket.off('admin_msg_saved', onAdminSaved);
      socket.off('analytics_update', onAnalyticsUpdate);
      socket.off('chat_deleted_success', onChatDeletedSuccess);
      socket.off('visitor_typing_status', onVisitorTyping);
      socket.disconnect();
      socket.auth = {};
    };
  }, [adminToken]);

  const handleAdminLogout = () => {
    window.google?.accounts?.id?.disableAutoSelect();
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    sessionStorage.removeItem(ADMIN_CHATS_KEY);
    setAdminToken('');
    setConversations({});
    setActiveRoom(null);
  };

  const sendReply = (event, roomId) => {
    event.preventDefault();
    const text = (replyInputs[roomId] || '').trim();
    if (!text || !adminToken) return;
    socket.emit('admin_reply', { targetRoom: roomId, message: text });
    clearTimeout(typingTimer.current);
    socket.emit('admin_typing', { targetRoom: roomId, typing: false });
    setConversations(prev => ({
      ...prev,
      [roomId]: [...(prev[roomId] || []), { _id: `temp_${Date.now()}`, sender: 'admin', text, time: getCleanTime(), reaction: null }]
    }));
    setReplyInputs(prev => ({ ...prev, [roomId]: '' }));
    setShowEmoji(false);
  };

  const wipeConversation = (roomId) => {
    if (window.confirm('Permanently delete this chat from the database? This cannot be undone.')) {
      socket.emit('delete_conversation', { roomId });
    }
  };

  const handleReact = (messageId, reaction, roomId) => {
    if (!messageId || String(messageId).startsWith('temp')) return;
    socket.emit('react_to_msg', { messageId, reaction, roomId });
    setConversations(prev => {
      const room = prev[roomId];
      if (!room) return prev;
      return { ...prev, [roomId]: room.map(msg => (msg._id === messageId ? { ...msg, reaction } : msg)) };
    });
    setMenuFor(null);
  };

  const handlePublishArticle = async (event) => {
    event.preventDefault();
    setPublishMsg('');
    if (!articleTitle.trim() || !articleContent.trim()) { setPublishMsg('Title and content are required.'); return; }
    const tags = articleTags.split(',').map(tag => tag.trim()).filter(Boolean);
    try {
      const response = await fetch(`${BACKEND_URL}/api/articles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ title: articleTitle, content: articleContent, ...(tags.length ? { tags } : {}) })
      });
      if (response.ok) {
        setArticleTitle(''); setArticleTags(''); setArticleContent('');
        setPublishMsg('Published. The article is live on the portfolio.');
      } else {
        const data = await response.json().catch(() => ({}));
        setPublishMsg(data.error || 'Could not publish. Please check the fields and try again.');
      }
    } catch {
      setPublishMsg('Failed to publish. Check the connection.');
    }
  };

  if (!adminToken) {
    const isLanIp = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(window.location.hostname);
    return (
      <main className="admin-login">
        <Helmet>
          <title>Admin Access | Subhams Networks</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <div className="admin-login-card">
          <span className="admin-badge"><ShieldCheck aria-hidden="true" size={14}/> Owner-Only Google Access</span>
          <h1>Subhams Admin Hub</h1>
          <p className="admin-login-sub">
            Password login is disabled. Sign in with the authorized owner Google account to access chats and publishing.
          </p>

          {!GOOGLE_CLIENT_ID ? (
            <p role="alert" className="form-error">Missing VITE_GOOGLE_CLIENT_ID in frontend environment variables.</p>
          ) : isLanIp ? (
            <p role="alert" className="form-error">
              Google Sign-In requires localhost or HTTPS. Open on http://localhost:5173 (laptop) or [https://subhamsnetworks.in](https://subhamsnetworks.in) (phone).
            </p>
          ) : (
            <div className="google-btn-slot">
              <div ref={googleBtnRef} />
              {!googleReady && <span className="admin-login-sub">Loading Google Sign-In&hellip;</span>}
            </div>
          )}

          {isLoggingIn && <p className="ad-msg" role="status">Verifying Google identity&hellip;</p>}
          {loginError && <p role="alert" className="form-error">{loginError}</p>}
        </div>
      </main>
    );
  }

  const rooms = Object.keys(conversations);
  const mobileMain = Boolean(activeRoom) || adminView === 'write';
  const roomName = (id) => id.replace('user_', 'User ');

  return (
    <div className="admin" data-mobile-main={mobileMain ? 'true' : 'false'}>
      <Helmet>
        <title>Admin Hub | Subhams Networks</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <aside className="ad-side">
        <div className="ad-tabs">
          <button type="button" className={`ad-tab${adminView === 'chats' ? ' active' : ''}`} onClick={() => setAdminView('chats')}>Live chats</button>
          <button type="button" className={`ad-tab${adminView === 'write' ? ' active' : ''}`} onClick={() => { setAdminView('write'); setActiveRoom(null); }}>Write article</button>
        </div>

        {adminView === 'chats' && (
          <>
            <div className="ad-bar">
              <h2>Active chats</h2>
              <div className="ad-bar-actions">
                <span className={`dot ${isConnected ? 'live' : 'bad'}`} title={isConnected ? 'Online' : 'Offline'} />
                <button type="button" className="ad-btn ghost" onClick={handleAdminLogout}><LogOut aria-hidden="true" size={14}/> Sign out</button>
              </div>
            </div>
            <div className="ad-stats">
              <span title="Total visits">Visits {analytics.visits}</span>
              <span title="Total clicks">Clicks {analytics.clicks}</span>
              <span title="AI searches">Searches {analytics.searches}</span>
            </div>
            <div className="ad-rooms">
              {rooms.length === 0 ? (
                <p className="ad-empty-note">No active visitors yet.</p>
              ) : rooms.map(roomId => {
                const last = conversations[roomId][conversations[roomId].length - 1];
                return (
                  <button key={roomId} type="button" className={`ad-room${activeRoom === roomId ? ' active' : ''}`} onClick={() => setActiveRoom(roomId)}>
                    <span className="ad-avatar" aria-hidden="true">{roomName(roomId).slice(-2)}</span>
                    <span className="ad-room-text">
                      <span className="ad-room-top"><strong>{roomName(roomId)}</strong><span>{last?.time}</span></span>
                      <span className={`ad-room-last${typingRooms[roomId] ? ' is-typing' : ''}`}>
                        {typingRooms[roomId] ? 'typing\u2026' : `${last?.sender === 'admin' ? 'You: ' : ''}${last?.text || ''}`}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </aside>

      <main className="ad-main">
        {adminView === 'write' ? (
          <div className="ad-write">
            <button type="button" className="ad-btn ghost ad-back" onClick={() => setAdminView('chats')}><ArrowLeft aria-hidden="true" size={16}/> Back to chats</button>
            <h2>Write a new article</h2>
            <form onSubmit={handlePublishArticle} className="ad-write-form">
              <input className="ad-title-input" value={articleTitle} onChange={(e) => setArticleTitle(e.target.value)} placeholder="Article title" aria-label="Article title" maxLength={180} />
              <input className="ad-tags-input" value={articleTags} onChange={(e) => setArticleTags(e.target.value)} placeholder="Tags, separated by commas (optional)" aria-label="Tags" />
              <textarea className="ad-content" value={articleContent} onChange={(e) => setArticleContent(e.target.value)} placeholder={'Write in Markdown, for example:\n## Introduction'} aria-label="Article content" />
              {publishMsg && <p className="ad-msg" role="status">{publishMsg}</p>}
              <button type="submit" className="ad-btn primary wide">Publish to the portfolio</button>
            </form>
          </div>
        ) : activeRoom && conversations[activeRoom] ? (
          <div className="ad-chat">
            <div className="ad-head">
              <div className="ad-head-who">
                <button type="button" className="icon-btn ad-back" onClick={() => setActiveRoom(null)} aria-label="Back to chat list"><ArrowLeft size={18}/></button>
                <span className="ad-avatar" aria-hidden="true">{roomName(activeRoom).slice(-2)}</span>
                <div>
                  <strong>{roomName(activeRoom)}</strong>
                  <span className={`ad-live${typingRooms[activeRoom] ? ' is-typing' : ''}`}>
                    {typingRooms[activeRoom] ? 'typing\u2026' : 'Active chat'}
                  </span>
                </div>
              </div>
              <div className="ad-head-actions">
                <button type="button" className="ad-btn danger" onClick={() => wipeConversation(activeRoom)}><Trash2 aria-hidden="true" size={15}/> Delete chat</button>
                <button type="button" className="ad-btn ghost" onClick={() => setActiveRoom(null)}><X aria-hidden="true" size={15}/> Close</button>
              </div>
            </div>

            <div className="chat-body ad-window" ref={chatRef}>
              {conversations[activeRoom].map((m, i) => {
                const mine = m.sender === 'admin';
                const canReact = m._id && !String(m._id).startsWith('temp');
                const trigger = canReact && (
                  <button type="button" className="react-trigger" aria-label="Add a reaction" onClick={() => setMenuFor(menuFor === m._id ? null : m._id)}><Plus size={14}/></button>
                );
                return (
                  <div key={m._id || i} className={`msg-wrap ${mine ? 'sent' : 'received'}${m.reaction ? ' has-reaction' : ''}`}>
                    <div className="msg-row">
                      {mine && trigger}
                      <div className="msg">
                        {!mine && <span className="msg-author">Visitor</span>}
                        {m.text}
                        <span className="msg-time">{m.time}</span>
                        {m.reaction && <span className="msg-reaction">{m.reaction}</span>}
                      </div>
                      {!mine && trigger}
                    </div>
                    {menuFor === m._id && canReact && (
                      <div className="react-menu">
                        {QUICK_REACTIONS.map(emoji => <button key={emoji} type="button" onClick={() => handleReact(m._id, emoji, activeRoom)}>{emoji}</button>)}
                      </div>
                    )}
                  </div>
                );
              })}

              {typingRooms[activeRoom] && (
                <div className="msg-wrap received">
                  <div className="msg typing-bubble" role="status" aria-live="polite">
                    <span className="typing-dots" aria-label="Visitor is typing">
                      <i /><i /><i />
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="ad-foot">
              {showEmoji && (
                <div className="emoji-row">
                  {EMOJIS.map(emoji => (
                    <button key={emoji} type="button" className="emoji-btn" onClick={() => setReplyInputs(prev => ({ ...prev, [activeRoom]: (prev[activeRoom] || '') + emoji }))}>{emoji}</button>
                  ))}
                </div>
              )}
              <form className="chat-form" onSubmit={(event) => sendReply(event, activeRoom)}>
                <button type="button" className="icon-btn ghost" onClick={() => setShowEmoji(value => !value)} aria-label="Insert emoji"><Plus size={18}/></button>
                <input
                  className="chat-input"
                  value={replyInputs[activeRoom] || ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    setReplyInputs(prev => ({ ...prev, [activeRoom]: val }));
                    socket.emit('admin_typing', { targetRoom: activeRoom, typing: Boolean(val.trim()) });
                    clearTimeout(typingTimer.current);
                    typingTimer.current = setTimeout(() => {
                      socket.emit('admin_typing', { targetRoom: activeRoom, typing: false });
                    }, 2200);
                  }}
                  placeholder={'Message the visitor\u2026'}
                  aria-label="Reply"
                />
                <button type="submit" className="send-btn" aria-label="Send reply"><Send size={18}/></button>
              </form>
            </div>
          </div>
        ) : (
          <div className="ad-empty">
            <ShieldCheck aria-hidden="true" size={40}/>
            <h2>Admin hub</h2>
            <p>Select a chat on the left to start replying.</p>
          </div>
        )}
      </main>
    </div>
  );
}

/* ==========================================================================
11. STANDALONE DIRECT CHAT APP & ROUTES
   ========================================================================== */
function DirectChatApp() {
  return (
    <main className="wa-app-shell">
      <Helmet>
        <title>{`Subhams Direct Chat | ${SITE.short}`}</title>
        <meta name="description" content="No-login, privacy-first direct messenger protected by Subhams Shield." />
      </Helmet>
      <ContactChat standalone/>
    </main>
  );
}

function NotFound() {
  return (
    <div className="page state-page">
      <Backdrop/>
      <div className="glass state-card">
        <h1>Page not found</h1>
        <p>This page does not exist. Let us take you back home.</p>
        <Link className="ad-btn primary" to="/">Go to the portfolio</Link>
      </div>
    </div>
  );
}

export default function App() {
  useEffect(() => {
    const isField = (el) => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');
    const onFocusIn = (e) => {
      if (isField(e.target)) document.body.classList.add('kb-open');
    };
    const onFocusOut = () => {
      setTimeout(() => {
        if (!isField(document.activeElement)) document.body.classList.remove('kb-open');
      }, 120);
    };
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      document.body.classList.remove('kb-open');
    };
  }, []);

  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ArchitectPortfolio />} />
          <Route path="/chat" element={<DirectChatApp />} />
          <Route path="/article/:slug" element={<ArticleView />} />
          <Route path={ADMIN_ROUTE} element={<AdminDashboard />} />
          <Route path="/legal" element={<LegalPolicy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}