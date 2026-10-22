import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { BrowserRouter, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  AlertTriangle, ArrowLeft, Check, ExternalLink, FileText, Heart, Layers, Lightbulb, LogOut,
  MessageCircle, Maximize2, Minimize2, Moon, Plus, Search, Send, ShieldCheck, Sparkles, Sun, Trash2, X
} from 'lucide-react';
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
  devto: 'https://dev.to/vpkstarspace',
  youtube: 'https://youtube.com/shorts/9GhIOfa2z4U'
};

const PRODUCTS = [
  {
    id: 'agent',
    name: 'Subhams Secure Agent',
    tone: 'ok',
    label: 'Live',
    url: 'https://agent.subhamsnetworks.in/',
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
  sameAs: [SITE.linkedin, SITE.devto]
};

/* ==========================================================================
   2. SETTINGS, STORAGE AND SMALL HELPERS
   ========================================================================== */
const getBackendUrl = () => {
  const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if (isLocal) return 'http://localhost:5001';
  return import.meta.env.VITE_BACKEND_URL || 'https://vpk-portfolio-backend.onrender.com';
};

const BACKEND_URL = getBackendUrl();
// Connects only after a token is ready (see the effects below)
const socket = io(BACKEND_URL, { autoConnect: false });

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

// Moves the soft light on glass panels to follow the pointer
const trackGlow = (event) => {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  el.style.setProperty('--my', `${event.clientY - rect.top}px`);
};

/* ==========================================================================
   3. MARKDOWN (used by AI answers and articles). Links are checked so that
   javascript: links can never run.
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
   4. SUBHAMS SHIELD: checks a chat message before it is sent.
   It no longer blocks normal text such as numbers (10000) or phrases such as
   "a bit chilly", so real visitors are not treated like spammers.
   ========================================================================== */
const ABUSIVE_PATTERNS = [
  /\bf+u+c+k+/i,
  /\bb+i+t+c+h+/i,
  /\bs+h+i+t+\b/i,
  /\ba+s+s+h+o+l+e+/i,
  /\bb+a+s+t+a+r+d+/i,
  /\b(ugly|trash|useless|idiot|stupid|fool|dummy)\b/i
];

const scanClientMessage = (text) => {
  const trimmed = (text || '').trim();
  if (!trimmed) return { safe: false, error: 'Message cannot be empty.' };

  const repeat = trimmed.match(/([a-z])\1{3,}/i);
  if (repeat) {
    return { safe: false, error: `Subhams Shield: the repeated letters \u201C${repeat[0]}\u201D look like spam. Please rewrite your message.` };
  }

  if (/<[^>]*>|javascript:|drop\s+table|select\s+\*\s+from/i.test(trimmed)) {
    return { safe: false, error: 'Subhams Shield: code or scripts cannot be sent in this chat.' };
  }

  // Words typed with separators ("f.u.c.k", "u g l y") are joined before checking
  const spaced = (trimmed.match(/\b(?:[a-z][\s._*-]+){2,}[a-z]\b/gi) || []).map(chunk => chunk.replace(/[\s._*-]+/g, ''));
  const hasAbuse = [trimmed, ...spaced].some(candidate => ABUSIVE_PATTERNS.some(pattern => pattern.test(candidate)));
  if (hasAbuse) {
    return { safe: false, error: 'Subhams Shield: abusive or offensive language is blocked. Please rewrite your message.' };
  }
  return { safe: true, text: trimmed };
};

const BAN_TEXT = 'Subhams Networks Privacy Policy: the words you typed are blocked. Please send a valid message about business, job opportunities or genuine questions.';

const loadStrikes = () => {
  const saved = readJson(STRIKE_KEY, null);
  if (saved && typeof saved === 'object' && Date.now() - saved.at < DAY_MS) return saved.count || 0;
  return 0; // strikes reset after 24 hours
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
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

function Backdrop() {
  return <div className="ambient" aria-hidden="true"><span /><span /><span /></div>;
}

/* ==========================================================================
   6. SMALL HOOKS
   ========================================================================== */
// Loads the articles. Until the server answers, the site shows a "waking up" message.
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
      } catch { /* server is still starting, try again */ }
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
   7. HOME PAGE
   ========================================================================== */
function Navigation() {
  const active = useActiveSection(NAV_IDS);
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner glass">
          <a href="#ask" className="brand" aria-label="Back to top">
            <span className="brand-mark" aria-hidden="true">PV</span>
            <span className="brand-name">{SITE.short}</span>
          </a>
          <nav className="nav-links" aria-label="Sections">
            {NAV.map(item => (
              <a key={item.id} href={`#${item.id}`} className="nav-link" aria-current={active === item.id ? 'true' : undefined}>{item.label}</a>
            ))}
          </nav>
          <ThemeToggle />
        </div>
      </header>
      <nav className="tabbar glass" aria-label="Sections">
        {NAV.map(({ id, label, icon: Icon }) => (
          <a key={id} href={`#${id}`} className="tab" aria-current={active === id ? 'true' : undefined}>
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </a>
        ))}
      </nav>
    </>
  );
}

function AskBox({ ready }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState(null);
  const [asked, setAsked] = useState([]);
  const [notice, setNotice] = useState('');
  const [tick, setTick] = useState(0);
  const boxRef = useRef(null);
  const inputRef = useRef(null);
  const slotRef = useRef(null);
  const cache = useRef(new Map());

  useEffect(() => {
    const id = setInterval(() => setTick(value => value + 1), 3200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onPointerDown = (event) => { if (boxRef.current && !boxRef.current.contains(event.target)) setOpen(false); };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  useEffect(() => {
    if ((answer || loading) && slotRef.current) slotRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [answer, loading]);

  const typed = query.trim().toLowerCase();
  const rows = useMemo(() => {
    const words = typed.split(/\s+/).filter(Boolean);
    const matches = (words.length ? SUGGESTIONS.filter(s => words.every(w => s.toLowerCase().includes(w))) : SUGGESTIONS).slice(0, 6);
    const list = matches.map(q => ({ q, custom: false }));
    if (typed && !SUGGESTIONS.some(s => s.toLowerCase() === typed)) list.push({ q: query.trim(), custom: true });
    return list;
  }, [typed, query]);

  const ask = useCallback(async (question) => {
    const q = question.trim();
    if (!q || loading) return;
    setQuery(q);
    setOpen(false);
    setActive(-1);
    if (inputRef.current) inputRef.current.blur();

    if (!ready) {
      setNotice('The server is waking up. The first visit can take up to a minute. Please ask again in a moment.');
      return;
    }
    setNotice('');

    const key = q.toLowerCase();
    if (cache.current.has(key)) {
      setAnswer({ q, text: cache.current.get(key) });
      return;
    }

    setLoading(true);
    setAnswer(null);
    try {
      const res = await fetch(`${BACKEND_URL}/api/gemini/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: q })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.response) {
        cache.current.set(key, data.response);
        setAnswer({ q, text: data.response });
        setAsked(prev => (prev.includes(q) ? prev : [...prev, q]));
      } else {
        setAnswer({ q, text: data.response || '### The AI could not answer\nPlease try again in a moment.' });
      }
    } catch {
      setAnswer({ q, text: '### Connection lost\nThe server could not be reached. Please check your internet and try again.' });
    } finally {
      setLoading(false);
    }
  }, [loading, ready]);

  const onKeyDown = (event) => {
    if (event.nativeEvent.isComposing) return; // keeps Telugu typing working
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

  const placeholder = `Ask anything, like \u201C${ROTATING[tick % ROTATING.length]}\u201D`;
  const related = SUGGESTIONS.filter(s => (!answer || s !== answer.q) && !asked.includes(s)).slice(0, 3);

  return (
    <div className="ask" ref={boxRef}>
      <div className={`ask-field glow${open ? ' is-open' : ''}`} onPointerMove={trackGlow}>
        <Search size={22} className="ask-icon" aria-hidden="true" />
        <input
          ref={inputRef}
          className="ask-input"
          type="text"
          role="combobox"
          aria-expanded={open && rows.length > 0}
          aria-controls="ask-list"
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `ask-opt-${active}` : undefined}
          aria-label="Ask my AI about Pavan and his work"
          placeholder={placeholder}
          value={query}
          maxLength={200}
          autoComplete="off"
          enterKeyHint="search"
          onChange={(event) => { setQuery(event.target.value); setOpen(true); setActive(-1); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        {query && (
          <button type="button" className="ask-clear" aria-label="Clear question" onClick={() => { setQuery(''); setActive(-1); if (inputRef.current) inputRef.current.focus(); }}>
            <X size={18} />
          </button>
        )}
        <button type="button" className="ask-go" onClick={() => ask(query)} disabled={!query.trim() || loading}>
          <Sparkles size={18} aria-hidden="true" />
          <span>Ask</span>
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
              <Search size={16} aria-hidden="true" />
              <span>{row.custom ? `Ask \u201C${row.q}\u201D` : row.q}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="ask-chips">
        {SUGGESTIONS.slice(0, 4).map(s => (
          <button key={s} type="button" className="chip" onClick={() => ask(s)}>{s}</button>
        ))}
      </div>

      <p className={`ask-note${ready ? '' : ' waiting'}`} role="status">
        <span className={`dot ${ready ? 'live' : 'wait'}`} aria-hidden="true" />
        {notice || (ready ? 'Answers come from my AI agent, powered by Gemini.' : 'Waking up the server. The first visit can take up to a minute.')}
      </p>

      <div ref={slotRef} className="answer-slot" aria-live="polite">
        {loading && (
          <div className="answer glass" aria-busy="true">
            <div className="answer-head"><Sparkles size={16} aria-hidden="true" /><span>Thinking about your question</span></div>
            <div className="skeleton"><i /><i /><i /></div>
          </div>
        )}
        {answer && !loading && (
          <div className="answer glass glow" onPointerMove={trackGlow}>
            <div className="answer-head">
              <Sparkles size={16} aria-hidden="true" />
              <span>Answer from my AI agent</span>
              <button type="button" className="ask-clear" aria-label="Close answer" onClick={() => setAnswer(null)}><X size={18} /></button>
            </div>
            <h2 className="answer-q">{answer.q}</h2>
            <MarkdownView text={answer.text} compact />
            {related.length > 0 && (
              <div className="related">
                <p className="related-title">People also ask</p>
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
        <img className="avatar" src="/profile.png" alt={SITE.name} width="64" height="64" />
        <div>
          <p className="hero-name">{SITE.name}</p>
          <p className="hero-meta"><span className="dot live" aria-hidden="true" />{SITE.availability}</p>
        </div>
      </div>
      <h1 className="hero-title">{SITE.headline}</h1>
      <p className="hero-intro">{SITE.intro}</p>
      <AskBox ready={ready} />
    </section>
  );
}

function SectionHead({ title, sub }) {
  return (
    <div className="section-head">
      <h2 className="section-title">{title}</h2>
      {sub && <p className="section-sub">{sub}</p>}
    </div>
  );
}

function ProductCard({ product }) {
  return (
    <article className="product glass glow" onPointerMove={trackGlow} data-product={product.id}>
      <div className="product-top">
        <span className={`status ${product.tone}`}>{product.label}</span>
      </div>
      <h3 className="product-name">{product.name}</h3>
      {product.full && <p className="product-full">{product.full}</p>}
      <p className="product-problem">{product.problem}</p>
      <ul className="feature-list">
        {product.features.map(feature => (
          <li key={feature}><Check size={16} aria-hidden="true" /><span>{feature}</span></li>
        ))}
      </ul>
      {product.note && <p className="product-note">{product.note}</p>}
      <a className="product-link" href={product.url} target="_blank" rel="noopener noreferrer">
        Open {product.name}
        <ExternalLink size={16} aria-hidden="true" />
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
            <ExternalLink size={16} aria-hidden="true" />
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
      {articles.map(article => (
        <Link key={article._id || article.slug} to={`/article/${article.slug}`} className="article-card glass glow" onPointerMove={trackGlow}>
          <span className="article-meta">{formatDate(article.createdAt)}</span>
          <h3 className="article-title">{article.title}</h3>
          <p className="article-excerpt">{makeExcerpt(article)}</p>
          <div className="article-stats">
            <span><Heart size={15} aria-hidden="true" /> {article.likes || 0}</span>
            <span><MessageCircle size={15} aria-hidden="true" /> {article.commentCount ?? article.comments?.length ?? 0}</span>
            <span className="article-read">Read article</span>
          </div>
        </Link>
      ))}
    </div>
  );
}

function SiteFooter() {
  return (
    <footer className="footer">
      <div className="footer-links">
        <a href={SITE.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href={SITE.devto} target="_blank" rel="noopener noreferrer">Dev.to</a>
        <a href={SITE.youtube} target="_blank" rel="noopener noreferrer">YouTube</a>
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
      <Backdrop />
      <Navigation />

      <main className="container">
        <Hero ready={ready} />

        <section id="work" className="section">
          <SectionHead title="Products I built" sub="Each one starts with a real problem. I wrote the logic, and I decided what to build and what to leave for later." />
          <div className="product-grid">
            {PRODUCTS.map(product => <ProductCard key={product.id} product={product} />)}
          </div>
        </section>

        <section id="problems" className="section">
          <SectionHead title="Problems I am working on" sub="What I have solved, what I am building, and what is still open. I keep this list honest." />
          <ProblemBoard />
        </section>

        <section className="section" aria-labelledby="how-title">
          <SectionHead title="How I work" />
          <HowIWork />
        </section>

        <section id="writing" className="section">
          <SectionHead title="Writing" sub="Notes on products, users and what I learn while building." />
          <ArticleList articles={articles} ready={ready} />
        </section>

        <section id="contact" className="section">
          <SectionHead title="Message me directly" sub="Hiring, a partnership, or a question about a product? Write here and I will reply in this chat." />
          <ContactChat />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

/* ==========================================================================
   8. DIRECT CHAT (visitor side)
   ========================================================================== */
function ContactChat() {
  const [visitorToken, setVisitorToken] = useState(null);
  const [message, setMessage] = useState('');
  const [chatLog, setChatLog] = useState(() => {
    const saved = readJson(CHAT_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });
  const [chatError, setChatError] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [menuFor, setMenuFor] = useState(null);
  const [connected, setConnected] = useState(false);

  const bodyRef = useRef(null);
  const strikes = useRef(loadStrikes());
  const errorTimer = useRef(null);
  const visitLogged = useRef(false);

  const showError = useCallback((text) => {
    setChatError(text);
    clearTimeout(errorTimer.current);
    errorTimer.current = setTimeout(() => setChatError(''), 8000);
  }, []);

  const registerViolation = useCallback((text) => {
    strikes.current += 1;
    store.set(STRIKE_KEY, JSON.stringify({ count: strikes.current, at: Date.now() }));
    showError(strikes.current >= 3 ? BAN_TEXT : text);
  }, [showError]);

  useEffect(() => () => clearTimeout(errorTimer.current), []);

  useEffect(() => {
    let alive = true;
    getVisitorSession()
      .then(session => { if (alive) setVisitorToken(session.token); })
      .catch(error => console.error('Unable to start visitor session:', error));
    return () => { alive = false; };
  }, []);

  // Full-screen chat: lock page scroll and close with Escape
  useEffect(() => {
    if (!expanded) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event) => { if (event.key === 'Escape') setExpanded(false); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = previous; document.removeEventListener('keydown', onKey); };
  }, [expanded]);

  useEffect(() => {
    store.set(CHAT_KEY, JSON.stringify(chatLog));
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight; // scrolls the chat only, not the page
  }, [chatLog]);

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
    const onDisconnect = (reason) => { setConnected(false); if (reason === 'io server disconnect') socket.connect(); };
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
        setChatLog(data.history.map(msg => ({
          _id: msg._id,
          type: msg.sender === 'Visitor' ? 'sent' : 'received',
          sender: msg.sender === 'Visitor' ? 'visitor' : 'admin',
          text: msg.message,
          time: cleanTimestamp(msg.timestamp),
          reaction: msg.reaction || null
        })));
      }
    };
    const onAdminMsg = (data) => {
      const isObj = typeof data === 'object' && data !== null;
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
        const index = [...prev].reverse().findIndex(msg => msg.type === 'sent' && msg.text === data.message && String(msg._id).startsWith('temp'));
        if (index === -1) return prev;
        const realIndex = prev.length - 1 - index;
        return prev.map((msg, i) => (i === realIndex ? { ...msg, _id: data._id, time: cleanTimestamp(data.timestamp) } : msg));
      });
    };
    const onReaction = (data) => {
      setChatLog(prev => prev.map(msg => (msg._id === data.messageId ? { ...msg, reaction: data.reaction } : msg)));
    };
    const onMessageRejected = (data) => {
      setChatLog(prev => prev.filter(msg => !String(msg._id).startsWith('temp')));
      registerViolation(data.error || 'This message was blocked by the server.');
    };
    const onSecurityAlert = (data) => showError(data.message);
    const onChatWiped = () => {
      setChatLog([]);
      showError('This conversation was ended and deleted by the administrator.');
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    socket.on('visitor_history_synced', onHistorySynced);
    socket.on('admin_msg_received', onAdminMsg);
    socket.on('bot_reply', onBotReply);
    socket.on('msg_saved_confirmation', onMsgSaved);
    socket.on('reaction_updated', onReaction);
    socket.on('message_rejected', onMessageRejected);
    socket.on('security_alert', onSecurityAlert);
    socket.on('chat_wiped_by_admin', onChatWiped);
    socket.connect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.off('visitor_history_synced', onHistorySynced);
      socket.off('admin_msg_received', onAdminMsg);
      socket.off('bot_reply', onBotReply);
      socket.off('msg_saved_confirmation', onMsgSaved);
      socket.off('reaction_updated', onReaction);
      socket.off('message_rejected', onMessageRejected);
      socket.off('security_alert', onSecurityAlert);
      socket.off('chat_wiped_by_admin', onChatWiped);
      socket.disconnect();
      socket.auth = {};
    };
  }, [visitorToken, registerViolation, showError]);

  const handleSend = (event) => {
    event.preventDefault();
    if (!message.trim()) return;
    if (!visitorToken || !socket.connected) {
      showError('Still connecting to the server. Please try again in a few seconds.');
      return;
    }
    const scan = scanClientMessage(message);
    if (!scan.safe) { registerViolation(scan.error); return; }

    setChatError('');
    socket.emit('stream_secure_msg', { message: scan.text });
    setChatLog(prev => [...prev, { _id: `temp_${Date.now()}`, type: 'sent', text: scan.text, time: getCleanTime(), reaction: null }]);
    setMessage('');
    setShowEmoji(false);
  };

  const handleReact = (messageId, reaction) => {
    if (!messageId || String(messageId).startsWith('temp')) return;
    socket.emit('react_to_msg', { messageId, reaction });
    setChatLog(prev => prev.map(msg => (msg._id === messageId ? { ...msg, reaction } : msg)));
    setMenuFor(null);
  };

  return (
    <div className={`chat${expanded ? ' expanded' : ''}`}>
      <div className="chat-head">
        <div className="chat-who">
          <div className="chat-avatar">
            <img src="/profile.png" alt="" width="44" height="44" />
            <span className={`dot ${connected ? 'live' : 'wait'}`} aria-hidden="true" />
          </div>
          <div>
            <strong>{SITE.short}</strong>
            <span className="chat-sub">{connected ? 'Connected' : 'Connecting to the server\u2026'}</span>
          </div>
        </div>
        <button type="button" className="icon-btn" onClick={() => setExpanded(value => !value)} aria-label={expanded ? 'Minimize chat' : 'Expand chat'}>
          {expanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </button>
      </div>

      <div className="chat-body" ref={bodyRef}>
        <p className="chat-hint"><ShieldCheck size={14} aria-hidden="true" /> Your messages are saved so you can continue this conversation later.</p>
        {chatLog.length === 0 && <p className="chat-empty">Say hello. Tell me who you are and what you would like to talk about.</p>}

        {chatLog.map((log, i) => {
          const mine = log.type === 'sent';
          const canReact = log._id && !String(log._id).startsWith('temp');
          const trigger = canReact && (
            <button type="button" className="react-trigger" aria-label="Add a reaction" onClick={() => setMenuFor(menuFor === log._id ? null : log._id)}>
              <Plus size={14} />
            </button>
          );
          return (
            <div key={log._id || i} className={`msg-wrap ${mine ? 'sent' : 'received'}${log.reaction ? ' has-reaction' : ''}`}>
              <div className="msg-row">
                {mine && trigger}
                <div className="msg">
                  {!mine && <span className="msg-author">{log.sender === 'bot' ? 'Subhams AI agent' : SITE.short}</span>}
                  {log.text}
                  <span className="msg-time">{log.time}</span>
                  {log.reaction && <span className="msg-reaction">{log.reaction}</span>}
                </div>
                {!mine && trigger}
              </div>
              {menuFor === log._id && canReact && (
                <div className="react-menu">
                  {QUICK_REACTIONS.map(emoji => (
                    <button key={emoji} type="button" onClick={() => handleReact(log._id, emoji)}>{emoji}</button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

<<<<<<< HEAD
          <section id="contact" style={{ display: 'flex', flexDirection: 'column', marginTop: '40px', paddingBottom: '40px' }}>
            <h2 style={{ color: isDarkMode ? '#f8fafc' : '#0f172a', fontSize: '1.4rem', fontWeight: '900', display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
              <span className="live-dot" style={{ background: isConnected ? '#22c55e' : '#f59e0b', display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', marginRight: '10px', boxShadow: isConnected ? '0 0 10px rgba(34, 197, 94, 0.5)' : 'none', animation: isConnected ? 'pulse 2s infinite' : 'none' }}></span>
              Direct Secure Line
            </h2>
            
            <div className={`wa-widget ${isChatExpanded ? 'expanded-chat' : ''}`}>
              <div className="wa-header">
                <div className="wa-avatar-container">
                  <img src="/profile.png" alt="Venkata Pavan Kumar" className="wa-avatar" />
                  <span className="status-dot" style={{ background: isConnected ? '#22c55e' : '#f59e0b', boxShadow: isConnected ? '0 0 8px rgba(34, 197, 94, 0.6)' : 'none' }}></span>
                </div>
                <div className="wa-header-text" style={{ minWidth: 0, flex: 1 }}>
                  <h3 style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', margin: 0, fontSize: '1rem' }}>
                    Venkata Pavan Kumar
                  </h3>
                  <p>
                    <span style={{ color: isConnected ? '#22c55e' : '#f59e0b', fontSize: '1.2rem' }}>•</span>
                    {isConnected ? 'System is Online' : 'Connecting to Server...'}
                  </p>
                </div>
                <button 
                  className="chat-expand-btn"
                  onClick={() => setIsChatExpanded(!isChatExpanded)} 
                  title={isChatExpanded ? "Minimize Chat" : "Expand Chat"}
                >
                  {isChatExpanded ? '✕' : '⛶'}
                </button>
              </div>

              <div className="wa-body">
                <div style={{ textAlign: 'center', marginBottom: '10px' }}>
                  <span style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8', padding: '6px 14px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600', letterSpacing: '0.5px' }}>
                    🔒 End-to-end encrypted connection
                  </span>
                </div>
                
                {chatLog.length === 0 && <div style={{ textAlign: 'center', color: '#64748b', fontSize: '0.95rem', marginTop: '30px', fontWeight: '500' }}>Send a message to connect securely.</div>}
                
                {chatLog.map((log, i) => (
                  <div 
                    key={i} 
                    className="bubble-wrapper"
                    style={{ display: 'flex', flexDirection: 'column', width: '100%', position: 'relative', cursor: 'pointer' }}
                    onMouseEnter={() => setHoveredMsgId(log._id)}
                    onMouseLeave={() => setHoveredMsgId(null)}
                    onClick={() => setHoveredMsgId(hoveredMsgId === log._id ? null : log._id)}
                  >
                    <div className={`wa-bubble ${log.type === 'sent' ? 'wa-sent' : 'wa-received'}`}>
                        {log._id && !log._id.includes('temp') && (
                            <button 
                                className="msg-emoji-trigger" 
                                style={{ [log.type === 'sent' ? 'left' : 'right']: '-40px' }}
                                onClick={(e) => { e.stopPropagation(); setHoveredMsgId(hoveredMsgId === log._id ? null : log._id); }}
                            >
                                +
                            </button>
                        )}

                        {hoveredMsgId === log._id && log._id && !log._id.includes('temp') && (
                            <div className="reaction-menu" style={{ [log.type === 'sent' ? 'right' : 'left']: '10px', top: '-40px' }}>
                                {quickReactions.map(emoji => (
                                    <button key={emoji} onClick={(e) => { e.stopPropagation(); handleReact(log._id, emoji); }}>{emoji}</button>
                                ))}
                            </div>
                        )}

                      {log.type === 'received' && (
                        <div style={{ fontSize: '0.7rem', color: '#60a5fa', fontWeight: '900', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                          {log.sender === 'bot' ? 'Subhams AI Agent' : 'Venkata Pavan Kumar'}
                        </div>
                      )}
                      {log.text}
                      <span className="wa-time">{log.time}</span>

                      {log.reaction && (
                          <div className="msg-reaction" style={{ [log.type === 'sent' ? 'right' : 'left']: '5px', position: 'absolute', bottom: '-12px', background: '#0f172a', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '50%', padding: '4px 6px', fontSize: '0.85rem' }}>
                              {log.reaction}
                          </div>
                      )}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              <div className="wa-footer" style={{ position: 'relative', flexDirection: 'column' }}>
                
                {/* 🔴 RED SECURITY WARNING BANNER */}
                {chatError && (
                    <div style={{ 
                      position: 'absolute', 
                      top: '-65px', 
                      left: '10px', 
                      right: '10px', 
                      background: 'rgba(220, 38, 38, 0.98)', 
                      color: 'white', 
                      padding: '12px 16px', 
                      borderRadius: '12px', 
                      fontSize: '0.85rem', 
                      fontWeight: 'bold', 
                      boxShadow: '0 8px 25px rgba(220, 38, 38, 0.5)', 
                      zIndex: 99, 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '10px', 
                      border: '1px solid #ef4444', 
                      animation: 'popIn 0.3s forwards',
                      lineHeight: '1.4'
                    }}>
                        <AlertTriangle size={24} color="#fff" style={{ flexShrink: 0 }} />
                        <span>{chatError}</span>
                    </div>
                )}

                <div style={{ display: 'flex', width: '100%', gap: '12px' }}>
                  <button 
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)} 
                    style={{ background: 'transparent', border: 'none', fontSize: '1.5rem', cursor: 'pointer', outline: 'none', padding: '0 5px' }}
                    title="Insert Emoji"
                  >
                    +
                  </button>

                  {showEmojiPicker && (
                    <div style={{ position: 'absolute', bottom: '75px', left: '20px', background: 'rgba(15,23,42,0.95)', padding: '12px', borderRadius: '16px', display: 'flex', gap: '12px', border: '1px solid rgba(255,255,255,0.2)', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', zIndex: 100 }}>
                      {['👍', '❤️', '😂', '🔥', '👀', '✅', '🚀', '💯'].map(emoji => (
                        <button key={emoji} onClick={() => insertEmoji(emoji)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', transition: '0.2s' }}>
                          {emoji}
                        </button>
                      ))}
                    </div>
                  )}

                  <input 
                    className="wa-input" 
                    value={message} 
                    onChange={e => {
                      setMessage(e.target.value);
                      if (chatError) setChatError('');
                    }} 
                    placeholder="Type a message to Pavan..." 
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()} 
                    style={chatError ? { border: '2px solid #ef4444', background: 'rgba(239,68,68,0.1)' } : {}}
                  />
                  <button onClick={handleSendMessage} className="wa-btn">➤</button>
                </div>
              </div>
            </div>
          </section>

          <div style={{ textAlign: 'center', marginTop: '40px', paddingBottom: '30px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '10px' }}>
              <span style={{ animation: 'float-sparkle 2s ease-in-out infinite', fontSize: '13px' }}>✨</span>
              <p style={{ fontSize: '10px', color: '#64748b', fontWeight: '800', margin: 0, letterSpacing: '1.5px' }}>POWERED BY <span className="subhams-brand-text">SUBHAMS</span></p>
              <span style={{ animation: 'float-sparkle 2s ease-in-out infinite 1s', fontSize: '13px' }}>✨</span>
            </div>
            
            <div style={{ marginTop: '10px' }}>
                <Link to="/legal" style={{ fontSize: '11px', color: '#64748b', textDecoration: 'none', fontWeight: '600', transition: 'color 0.2s' }} onMouseOver={(e) => e.target.style.color = '#3b82f6'} onMouseOut={(e) => e.target.style.color = '#64748b'}>
                  Privacy Policy & Terms
                </Link>
            </div>

            <div style={{ height: '3px', width: '30px', background: 'linear-gradient(90deg, transparent, #3b82f6, #a855f7, transparent)', margin: '8px auto 0 auto', borderRadius: '10px', animation: 'line-breathe 3s ease-in-out infinite' }}></div>
=======
      <div className="chat-foot">
        {chatError && (
          <div className="chat-alert" role="alert">
            <AlertTriangle size={20} aria-hidden="true" />
            <span>{chatError}</span>
>>>>>>> 16f63c3 (add futers)
          </div>
        )}
        {showEmoji && (
          <div className="emoji-row">
            {EMOJIS.map(emoji => (
              <button key={emoji} type="button" className="emoji-btn" onClick={() => setMessage(prev => prev + emoji)}>{emoji}</button>
            ))}
          </div>
        )}
        <form className="chat-form" onSubmit={handleSend}>
          <button type="button" className="icon-btn ghost" onClick={() => setShowEmoji(value => !value)} aria-label="Insert emoji"><Plus size={18} /></button>
          <input
            className={`chat-input${chatError ? ' is-error' : ''}`}
            value={message}
            onChange={(event) => { setMessage(event.target.value); if (chatError) setChatError(''); }}
            placeholder={'Write to Pavan\u2026'}
            aria-label="Your message"
            maxLength={1000}
            autoComplete="off"
            enterKeyHint="send"
          />
          <button type="submit" className="send-btn" aria-label="Send message"><Send size={18} /></button>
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
        <Backdrop />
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
      <Backdrop />

      <div className="article-bar">
        <button type="button" className="back-btn glass" onClick={() => navigate('/')}><ArrowLeft size={18} aria-hidden="true" /> Back to portfolio</button>
        <ThemeToggle />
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
              <Heart size={18} aria-hidden="true" /> {article.likes || 0}
              <span className="sr-only">{liked ? 'Liked' : 'Like this article'}</span>
            </button>
          </div>
        </header>

        <MarkdownView text={article.content} />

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
      <SiteFooter />
    </div>
  );
}

/* ==========================================================================
   10. ADMIN DASHBOARD (chats and writing)
   ========================================================================== */
export function AdminDashboard() {
  const [adminView, setAdminView] = useState('chats');
  const [adminToken, setAdminToken] = useState(() => sessionStorage.getItem(ADMIN_TOKEN_KEY) || '');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [analytics, setAnalytics] = useState({ visits: 0, clicks: 0, searches: 0 });
  const [conversations, setConversations] = useState(() => {
    const saved = readJson(ADMIN_CHATS_KEY, {});
    return saved && typeof saved === 'object' ? saved : {};
  });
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

  useEffect(() => { activeRoomRef.current = activeRoom; }, [activeRoom]);

  useEffect(() => {
    if (chatRef.current && adminView === 'chats') chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [conversations, activeRoom, adminView]);

  useEffect(() => { store.set(ADMIN_CHATS_KEY, JSON.stringify(conversations)); }, [conversations]);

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
        setLoginError('Your admin session expired. Please sign in again.');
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
      setConversations(prev => ({
        ...prev,
        [data.roomId]: [...(prev[data.roomId] || []), { _id: data._id, sender: 'visitor', text: data.message, time: cleanTimestamp(data.timestamp), reaction: data.reaction }]
      }));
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
      socket.disconnect();
      socket.auth = {};
    };
  }, [adminToken]);

  const handleAdminLogin = async (event) => {
    event.preventDefault();
    setIsLoggingIn(true);
    setLoginError('');
    try {
      const response = await fetch(`${BACKEND_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPassword })
      });
      if (!response.ok) {
        setLoginError(response.status === 429 ? 'Too many attempts. Try again later.' : 'Invalid password.');
        return;
      }
      const { token } = await response.json();
      if (!token) throw new Error('Missing admin session token');
      sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
      setAdminToken(token);
      setAdminPassword('');
    } catch (error) {
      console.error('Admin login failed:', error);
      setLoginError('Unable to sign in. Check the connection and try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleAdminLogout = () => {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    setAdminToken('');
    setConversations({});
    setActiveRoom(null);
  };

  const sendReply = (event, roomId) => {
    event.preventDefault();
    const text = replyInputs[roomId];
    if (!text || !text.trim() || !adminToken) return;
    socket.emit('admin_reply', { targetRoom: roomId, message: text });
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
    return (
      <main className="admin-login">
        <form onSubmit={handleAdminLogin} className="admin-login-card">
          <h1>Admin sign in</h1>
          <label htmlFor="admin-password">Admin password</label>
          <input id="admin-password" type="password" autoComplete="current-password" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} required />
          {loginError && <p role="alert" className="form-error">{loginError}</p>}
          <button type="submit" disabled={isLoggingIn} className="ad-btn primary wide">{isLoggingIn ? 'Signing in\u2026' : 'Sign in'}</button>
        </form>
      </main>
    );
  }

  const rooms = Object.keys(conversations);
  const mobileMain = Boolean(activeRoom) || adminView === 'write';
  const roomName = (id) => id.replace('user_', 'User ');

  return (
    <div className="admin" data-mobile-main={mobileMain ? 'true' : 'false'}>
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
                <button type="button" className="ad-btn ghost" onClick={handleAdminLogout}><LogOut size={14} aria-hidden="true" /> Sign out</button>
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
                      <span className="ad-room-last">{last?.sender === 'admin' ? 'You: ' : ''}{last?.text}</span>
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
            <button type="button" className="ad-btn ghost ad-back" onClick={() => setAdminView('chats')}><ArrowLeft size={16} aria-hidden="true" /> Back to chats</button>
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
                <button type="button" className="icon-btn ad-back" onClick={() => setActiveRoom(null)} aria-label="Back to chat list"><ArrowLeft size={18} /></button>
                <span className="ad-avatar" aria-hidden="true">{roomName(activeRoom).slice(-2)}</span>
                <div><strong>{roomName(activeRoom)}</strong><span className="ad-live">Active chat</span></div>
              </div>
              <div className="ad-head-actions">
                <button type="button" className="ad-btn danger" onClick={() => wipeConversation(activeRoom)}><Trash2 size={15} aria-hidden="true" /> Delete chat</button>
                <button type="button" className="ad-btn ghost" onClick={() => setActiveRoom(null)}><X size={15} aria-hidden="true" /> Close</button>
              </div>
            </div>

            <div className="chat-body ad-window" ref={chatRef}>
              {conversations[activeRoom].map((m, i) => {
                const mine = m.sender === 'admin';
                const canReact = m._id && !String(m._id).startsWith('temp');
                const trigger = canReact && (
                  <button type="button" className="react-trigger" aria-label="Add a reaction" onClick={() => setMenuFor(menuFor === m._id ? null : m._id)}><Plus size={14} /></button>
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
                <button type="button" className="icon-btn ghost" onClick={() => setShowEmoji(value => !value)} aria-label="Insert emoji"><Plus size={18} /></button>
                <input className="chat-input" value={replyInputs[activeRoom] || ''} onChange={(e) => setReplyInputs(prev => ({ ...prev, [activeRoom]: e.target.value }))} placeholder={'Message the visitor\u2026'} aria-label="Reply" />
                <button type="submit" className="send-btn" aria-label="Send reply"><Send size={18} /></button>
              </form>
            </div>
          </div>
        ) : (
          <div className="ad-empty">
            <ShieldCheck size={40} aria-hidden="true" />
            <h2>Admin hub</h2>
            <p>Select a chat on the left to start replying.</p>
          </div>
        )}
      </main>
    </div>
  );
}

/* ==========================================================================
   11. ROUTES
   ========================================================================== */
function NotFound() {
  return (
    <div className="page state-page">
      <Backdrop />
      <div className="glass state-card">
        <h1>Page not found</h1>
        <p>This page does not exist. Let us take you back home.</p>
        <Link to="/" className="ad-btn primary">Go to the portfolio</Link>
      </div>
    </div>
  );
}

export default function App() {
  const adminPath = import.meta.env.VITE_ADMIN_ROUTE || '/fallback-admin-route';
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ArchitectPortfolio />} />
          <Route path="/article/:slug" element={<ArticleView />} />
          <Route path={adminPath} element={<AdminDashboard />} />
          <Route path="/legal" element={<LegalPolicy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}