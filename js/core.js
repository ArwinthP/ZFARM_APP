'use strict';
/* ================= CORE UTILITIES & STATE ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LX = { en: 0, si: 1, ta: 2 };
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
const addDays = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
const iso = d => { const z = new Date(d.getTime() - d.getTimezoneOffset() * 6e4); return z.toISOString().slice(0, 10); };

const haptic = (ms = 8) => {
  try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
};

const STATE_KEY = 'zf_state_v2';
function defaultState() {
  return {
    lang: store.get('zf_lang') || 'en',
    theme: store.get('zf_theme') || 'system',
    tab: 'market',
    stacks: { market: [{ p: 'home' }], equip: [{ p: 'equip' }], add: [{ p: 'add' }], cart: [{ p: 'cart' }], more: [{ p: 'more' }] },
    f: {},
    district: 'Colombo',
    role: 'buyer',
    user: { name: '', username: '', email: '', phone: '', provider: '', photo: '', googlePhoto: '' },
    accounts: [],
    authed: false,
    verif: 0,
    verifData: null,
    cart: [],
    wish: { p: [], e: [] },
    products: PRODUCTS.map(x => ({ ...x })),
    equip: EQUIP.map(x => ({ ...x })),
    sellers: SELLERS.map(x => ({ ...x })),
    cats: CATS.map(x => ({ ...x })),
    orders: [],
    bookings: [],
    addresses: [],
    chats: CHATS.map(c => ({ ...c, msgs: c.msgs.map(m => ({ ...m })) })),
    notifs: NOTIFS.map(x => ({ ...x })),
    pools: POOLS.map(x => ({ ...x, mine: 0 })),
    harvests: HARVESTS.map(x => ({ ...x })),
    gtrips: GTRIPS.map(x => ({ ...x, joined: 0 })),
    commission: 5,
    gross: 428500,
    withdrawn: 120000,
    wlog: [{ amt: 120000, ts: -9000 }],
    sOrders: SORDERS.map(x => ({ ...x })),
    eReqs: EREQS.map(x => ({ ...x, st: 0 })),
    eEarn: 96000,
    tReqs: TREQS.map(x => ({ ...x })),
    trips: [],
    wallet: {
      balance: 25000,
      hideBal: false,
      banks: [
        { id: 'b1', bank: 'Commercial Bank', holder: 'Kamal Perera', acc: '•••• 4821', branch: 'Colombo 03', isDefault: true }
      ],
      cards: [
        { id: 'c1', brand: 'Visa', last4: '3914', exp: '08/28', holder: 'Kamal Perera', isDefault: true }
      ],
      txns: [
        { id: 'WTX-1003', type: 'refund', dir: 'in', amt: 1500, title: ['Order refund', 'ඇණවුම් ආපසු ගෙවීම', 'ஆர்டர் பணம் திரும்ப'], ref: 'ZF-23984', method: 'wallet', note: '', ts: Date.now() - 86400e3 * 1 },
        { id: 'WTX-1002', type: 'order', dir: 'out', amt: 6500, title: ['Market purchase', 'වෙළඳපොළ මිලදී ගැනීම', 'சந்தை கொள்முதல்'], ref: 'ZF-23980', method: 'wallet', note: '', ts: Date.now() - 86400e3 * 3 },
        { id: 'WTX-1001', type: 'topup', dir: 'in', amt: 30000, title: ['Wallet top-up', 'පසුම්බියට මුදල් එක් කිරීම', 'பணப்பை நிரப்பல்'], ref: 'TOP-88210', method: 'card', note: 'Visa •••• 3914', ts: Date.now() - 86400e3 * 6 }
      ]
    },
    lowData: +(store.get('zf_low') || 0),
    notifPrefs: { orders: 1, prices: 1, weather: 1, promos: 0 },
    co: {},
    nextId: 100,
    drafts: [],
    sh: null
  };
}

const S = defaultState();

function saveState() {
  try {
    const snap = {
      lang: S.lang,
      theme: S.theme,
      district: S.district,
      role: S.role,
      user: S.user,
      accounts: S.accounts,
      authed: S.authed,
      verif: S.verif,
      verifData: S.verifData,
      cart: S.cart,
      wish: S.wish,
      customProducts: S.products.filter(p => p.seller === 'me'),
      productPatch: S.products.filter(p => p.seller !== 'me').reduce((m, p) => { m[p.id] = { stock: p.stock, live: p.live, soldOut: !!p.soldOut }; return m; }, {}),
      customEquip: S.equip.filter(e => e.owner === 'me'),
      orders: S.orders,
      bookings: S.bookings,
      addresses: S.addresses,
      chats: S.chats,
      notifs: S.notifs.slice(0, 40),
      pools: S.pools,
      harvests: S.harvests,
      gtrips: S.gtrips,
      commission: S.commission,
      gross: S.gross,
      withdrawn: S.withdrawn,
      wlog: S.wlog,
      sOrders: S.sOrders,
      eReqs: S.eReqs,
      eEarn: S.eEarn,
      tReqs: S.tReqs,
      trips: S.trips,
      wallet: S.wallet,
      lowData: S.lowData,
      notifPrefs: S.notifPrefs,
      nextId: S.nextId,
      drafts: S.drafts
    };
    const ok = store.set(STATE_KEY, JSON.stringify(snap));
    if (!ok) {
      // Fallback: strip base64 images if localStorage quota is tight
      snap.customProducts = snap.customProducts.map(p => ({ ...p, photo: '', photos: [] }));
      snap.customEquip = snap.customEquip.map(e => ({ ...e, photo: '' }));
      snap.drafts = snap.drafts.map(d => ({ ...d, f: { ...d.f, photo: '', photos: [] } }));
      if (snap.verifData) snap.verifData = { ...snap.verifData, front: '', back: '', selfie: '' };
      store.set(STATE_KEY, JSON.stringify(snap));
    }
  } catch (e) {}
}

function loadState() {
  const raw = store.get(STATE_KEY);
  if (!raw) return;
  try {
    const snap = JSON.parse(raw);
    if (!snap || typeof snap !== 'object') return;
    const keys = ['lang', 'theme', 'district', 'role', 'user', 'accounts', 'authed', 'verif', 'verifData', 'cart', 'wish', 'orders', 'bookings', 'addresses', 'chats', 'notifs', 'pools', 'harvests', 'gtrips', 'commission', 'gross', 'withdrawn', 'wlog', 'sOrders', 'eReqs', 'eEarn', 'tReqs', 'trips', 'wallet', 'lowData', 'notifPrefs', 'nextId', 'drafts'];
    keys.forEach(k => { if (snap[k] !== undefined) S[k] = snap[k]; });
    if (typeof S.commission !== 'number' || Number.isNaN(S.commission) || S.commission < 0 || S.commission > 50) S.commission = 5;
    syncMyVerified();
    if (Array.isArray(snap.customProducts)) {
      const others = S.products.filter(p => p.seller !== 'me');
      if (snap.productPatch) others.forEach(p => {
        const pt = snap.productPatch[p.id];
        if (pt == null) return;
        if (typeof pt === 'number') {
          p.stock = pt;
          if (p.stock <= 0) { p.live = false; p.soldOut = true; }
        } else {
          if (pt.stock != null) p.stock = pt.stock;
          if (pt.live !== undefined) p.live = pt.live;
          if (pt.soldOut !== undefined) p.soldOut = pt.soldOut;
        }
      });
      S.products = [...snap.customProducts, ...others];
    }
    if (Array.isArray(snap.customEquip)) {
      const othersE = S.equip.filter(e => e.owner !== 'me');
      S.equip = [...snap.customEquip, ...othersE];
    }
  } catch (e) {}
}

function resetAllData() {
  store.del(STATE_KEY);
  store.del('zf_seen');
  store.del('zf_lang');
  store.del('zf_theme');
  store.del('zf_low');
  const fresh = defaultState();
  Object.keys(fresh).forEach(k => { S[k] = fresh[k]; });
  syncMyVerified();
  applyTheme(S.theme);
  document.documentElement.lang = S.lang;
  render('');
  toast(t('resetDone'), 'check');
}

function applyTheme(mode) {
  S.theme = mode || 'system';
  store.set('zf_theme', S.theme);
  const root = document.documentElement;
  if (S.theme === 'dark' || S.theme === 'light') {
    root.setAttribute('data-theme', S.theme);
  } else {
    root.removeAttribute('data-theme');
  }
  const isDark = S.theme === 'dark' || (S.theme === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const meta = document.querySelector('meta[name="theme-color"]:not([media])') || document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', isDark ? '#000000' : '#f2f2f7');
}

const t = k => { const v = T[k]; return v ? (v[LX[S.lang]] || v[0]) : k; };
const tr = x => Array.isArray(x) ? (x[LX[S.lang]] || x[0]) : x;
const lkr = n => 'LKR ' + Math.round(n).toLocaleString('en-US');
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 97 + 3;
const LOC = () => ({ en: 'en-GB', si: 'si-LK', ta: 'ta-LK' }[S.lang]);
const fmtD = (s, o = { day: 'numeric', month: 'short' }) => { try { return new Date(s + 'T00:00:00').toLocaleDateString(LOC(), o); } catch (e) { return s; } };
const fmtT = ts => { const d = new Date(ts); return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
const ago = min => { const m = Math.round((Date.now() - min) / 6e4); return m < 1 ? t('now') : m < 60 ? m + ' ' + t('minAgo') : m < 1440 ? Math.round(m / 60) + ' ' + t('hrAgo') : Math.round(m / 1440) + ' ' + t('dayAgo'); };

/* ================= ICONS ================= */
const IC = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  market: '<path d="M4 9l1.6-5h12.8L20 9"/><path d="M4 9q2.5 3 5 0 2.5 3 5 0 2.5 3 5 0"/><path d="M5.5 12.5V20h13v-7.5"/><path d="M10 20v-4.5h4V20"/>',
  tractor: '<circle cx="7" cy="16.5" r="3.5"/><circle cx="18" cy="17.5" r="2.5"/><path d="M10.5 16.5h5M4 13V6h6l2 4.5h5.5a2.5 2.5 0 012.5 2.5v2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  cart: '<circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/><path d="M3 4h2.5l2 11h10.5l2-8H6.5"/>',
  more: '<circle cx="6" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="18" cy="12" r="1.5" fill="currentColor"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0112 7.5 4.2 4.2 0 0119.5 10c0 5.4-7.5 10-7.5 10z"/>',
  heartF: '<path fill="currentColor" d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0112 7.5 4.2 4.2 0 0119.5 10c0 5.4-7.5 10-7.5 10z"/>',
  chevR: '<path d="M9 5l7 7-7 7"/>',
  chevL: '<path d="M15 5l-7 7 7 7"/>',
  chevD: '<path d="M6 9l6 6 6-6"/>',
  bell: '<path d="M6 16v-5a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 004 0"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  star: '<path fill="currentColor" stroke="none" d="M12 3.5l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.9l6.1-.8z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  truck: '<path d="M2 6h11v10H2zM13 9h4.5l3 3.5V16H13"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>',
  leaf: '<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15"/><path d="M5 19c3-5 6-8 10-10"/>',
  cloud: '<path d="M7 18a4 4 0 010-8 5.5 5.5 0 0110.7 1.5A3.3 3.3 0 0117 18z"/>',
  rain: '<path d="M7 15a4 4 0 010-8 5.5 5.5 0 0110.7 1.5A3.3 3.3 0 0117 15z"/><path d="M8 18l-1 2.5M12 18l-1 2.5M16 18l-1 2.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 119.5 4a6.5 6.5 0 0010.5 10.5z"/>',
  chart: '<path d="M5 20V11M11 20V4M17 20v-6M21 20H3"/>',
  up: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
  dn: '<path d="M3 7l6 6 4-4 8 8M15 17h6v-6"/>',
  camera: '<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2.2 2.2L15 10"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.5M12 17v.5"/>',
  list: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 9h6M9 13h6M9 17h3"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  minus: '<path d="M5 12h14"/>',
  filter: '<path d="M4 7h16M7 12h10M10 17h4"/>',
  drop: '<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>',
  box: '<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18"/><circle cx="16.5" cy="14.5" r="1"/>',
  send: '<path d="M4 12l16-8-6 16-3-7z"/>',
  trash: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  users: '<circle cx="9" cy="9" r="3.2"/><path d="M3 19c.8-3.5 3-5 6-5s5.2 1.5 6 5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M17 14c2.3 0 3.6 1.3 4 4"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 016 0v2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/>',
  phone: '<path d="M6 3h4l1.5 4.5-2 1.5a11 11 0 006 6l1.5-2L21 14.5V19a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  image: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M3 17l5-4 4 3 3-2 6 4"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  wrench: '<path d="M14.5 6.5a4 4 0 005 5L10 21a2.1 2.1 0 01-3-3l9.5-9.5z"/>',
  book: '<path d="M5 4h10a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h10"/>',
  flag: '<path d="M5 21V4M5 5h12l-2 4 2 4H5"/>',
  logout: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>',
  download: '<path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14"/>',
  share: '<path d="M12 3v12m0-12L8 7m4-4l4 4"/><path d="M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/>',
  wifiOff: '<path d="M3 3l18 18"/><path d="M8.5 16.5a5 5 0 017 0M5 13a10 10 0 013.6-2.4M14 10.2A10 10 0 0119 13M2 9.5a14.5 14.5 0 013.2-2.2M10.5 5.4A14.5 14.5 0 0122 9.5"/><circle cx="12" cy="20" r="1" fill="currentColor"/>',
  refresh: '<path d="M20 12a8 8 0 11-2.3-5.7L20 8.5"/><path d="M20 4v4.5h-4.5"/>',
  eye: '<path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/>',
  eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.6A10.6 10.6 0 0112 5.5C18.2 5.5 22 12 22 12a17.7 17.7 0 01-3.2 4.1M6.3 6.3A17.7 17.7 0 002 12s3.8 6.5 10 6.5c1.7 0 3.2-.4 4.5-1"/><path d="M9.9 9.9a3 3 0 004.2 4.2"/>',
  arrowUp: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  arrowUpRight: '<path d="M7 17L17 7M9 7h8v8"/>',
  bank: '<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9 10v8M15 10v8M19 10v8"/><path d="M3 19h18"/>',
  card: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V5a2 2 0 012-2h8a2 2 0 012 2v1"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1"/>'
};
const ic = (n, s = 22) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;

/* ================= LOOKUPS & COMPONENT HELPERS ================= */
const dN = id => { const d = DIST.find(x => x.id === id); return d ? tr(d.n) : esc(id); };
const provN = code => PROV[code] ? tr(PROV[code]) : esc(code || '');
const findAddr = id => S.addresses.find(a => a.id === id);
const getDefaultAddr = () => S.addresses.find(a => a.isDefault) || S.addresses[0] || null;
const fmtPhone = p => {
  const digits = String(p || '').replace(/\D/g, '');
  let local = digits;
  if (local.startsWith('94')) local = local.slice(2);
  if (local.startsWith('0')) local = local.slice(1);
  if (local.length === 9) return `+94 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}`;
  return p ? `+94 ${local}` : '';
};
const isValidLkPhone = p => {
  const digits = String(p || '').replace(/\D/g, '');
  if (/^0?7\d{8}$/.test(digits)) return true;
  if (/^947\d{8}$/.test(digits)) return true;
  return false;
};
const isValidEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '').trim());
const normalizeUsername = u => String(u || '').trim().replace(/^@+/, '');
const isValidUsername = u => /^[a-zA-Z0-9._-]{3,24}$/.test(normalizeUsername(u));
const makeGoogleDp = (label, color = '#4285F4') => {
  const ch = String(label || 'G').trim().replace(/^@/, '')[0]?.toUpperCase() || 'G';
  const c1 = color;
  const c2 = color === '#34c759' ? '#1b7a33' : color === '#007aff' ? '#004999' : color === '#ff9500' ? '#c95c00' : color === '#af52de' ? '#6d28a8' : color === '#ff3b30' ? '#b31b12' : '#1b5fd1';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="128" height="128" rx="64" fill="url(#g)"/><circle cx="64" cy="48" r="22" fill="rgba(255,255,255,.22)"/><path d="M26 112c6-22 22-34 38-34s32 12 38 34" fill="rgba(255,255,255,.22)"/><text x="64" y="79" text-anchor="middle" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="52" font-weight="700" fill="#fff">${ch}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
};
const userAvatarHtml = (sizeCls = 'lg', iconSz = 30) => {
  const dp = S.user && S.user.photo;
  if (dp) return `<div class="avatar ${sizeCls} has-img"><img class="av-img" src="${esc(dp)}" alt=""></div>`;
  if (S.authed) return `<div class="avatar ${sizeCls}">${esc((S.user.username || S.user.name || 'Z')[0].toUpperCase())}</div>`;
  return `<div class="avatar ${sizeCls}">${ic('user', iconSz)}</div>`;
};
const syncUserPhotoToAccount = () => {
  if (!S.accounts || !S.user) return;
  const em = String(S.user.email || '').toLowerCase();
  const acc = S.accounts.find(a => (em && a.email === em) || (S.user.username && a.username === S.user.username));
  if (acc) {
    acc.photo = S.user.photo || '';
    if (S.user.googlePhoto) acc.googlePhoto = S.user.googlePhoto;
  }
};
const demoHash = s => {
  let h = 2166136261;
  const str = String(s || '');
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 'h_' + (h >>> 0).toString(36);
};
const normalizeNic = s => String(s || '').toUpperCase().replace(/[^0-9VX]/g, '');
const nicType = s => {
  const n = normalizeNic(s);
  if (/^\d{9}[VX]$/.test(n)) return 'old';
  if (/^\d{12}$/.test(n)) return 'new';
  return '';
};
const isValidLkNic = s => !!nicType(s);
const maskNic = s => {
  const n = normalizeNic(s);
  if (!n) return '';
  if (n.length <= 4) return n;
  return '•'.repeat(n.length - 4) + n.slice(-4);
};
const syncMyVerified = () => {
  const me = S.sellers.find(x => x.id === 'me');
  if (me) me.v = S.verif === 2 ? 1 : 0;
};
const vBadge = (size = 16) => `<span class="vbadge" title="${esc(t('verifiedBadge'))}" aria-label="${esc(t('verifiedBadge'))}">${ic('shield', size)}</span>`;
const cN = id => { const c = S.cats.find(x => x.id === id); return c ? tr(c.n) : esc(id); };
const ecN = id => { const c = ECATS.find(x => x.id === id); return c ? tr(c.n) : id; };
const uN = u => tr(UNITS[u] || u);
const findP = id => S.products.find(p => p.id == id);
const findE = id => S.equip.find(e => e.id == id);
const findS = id => S.sellers.find(s => s.id == id);
const pN = p => esc(tr(p.name));
const eN = e => esc(tr(e.name));
const sN = s => s ? esc(s.name) : '';
const dd = id => DIST.find(x => x.id === id);
function km(a, b) {
  const A = dd(a), B = dd(b);
  if (!A || !B) return 0;
  const R = 6371, r = x => x * Math.PI / 180;
  const dl = r(B.lat - A.lat), dn = r(B.lon - A.lon);
  const h = Math.sin(dl / 2) ** 2 + Math.cos(r(A.lat)) * Math.cos(r(B.lat)) * Math.sin(dn / 2) ** 2;
  return Math.max(3, Math.round(2 * R * Math.asin(Math.sqrt(h)) * 1.3));
}
S.products.forEach(p => { if (p.id <= 22 && p.unit === 'kg') p.ws = [50, Math.round(p.price * 0.92 / 5) * 5]; });
const isMarketLive = p => Boolean(p && p.live && p.stock > 0);
function setProductStock(p, nextStock) {
  if (!p) return { becameSoldOut: false, cameBack: false };
  const prev = p.stock;
  p.stock = Math.max(0, Math.round(nextStock));
  let becameSoldOut = false, cameBack = false;
  if (p.stock <= 0) {
    if (!p.soldOut || p.live) becameSoldOut = true;
    p.soldOut = true;
    p.live = false;
    // Remove sold-out items from cart automatically
    S.cart = S.cart.filter(c => c.id != p.id);
  } else {
    // Cap any existing cart quantity to the new remaining stock
    S.cart.forEach(c => { if (c.id == p.id && c.q > p.stock) c.q = p.stock; });
    if (prev <= 0 && p.soldOut) {
      p.soldOut = false;
      p.live = true;
      cameBack = true;
    }
  }
  return { becameSoldOut, cameBack };
}
const uPrice = (p, q) => p.ws && q >= p.ws[0] ? p.ws[1] : p.price;
const cartCount = () => S.cart.reduce((a, c) => a + c.q, 0);
const cartSub = () => S.cart.reduce((a, c) => { const p = findP(c.id); return a + (p ? uPrice(p, c.q) * c.q : 0); }, 0);
const _loadedImgs = new Set();
const _onImgLoad = el => {
  if (!el) return;
  const s = el.getAttribute('src');
  if (s) _loadedImgs.add(s);
  el.classList.add('loaded');
};
const art = (e, h, cls = '') => `<div class="art ${cls}" style="--h:${h}"><span>${e}</span></div>`;
const photoImg = (src, alt = '') => {
  const seen = _loadedImgs.has(src);
  return `<img src="${esc(src)}" alt="${esc(alt)}" ${seen ? 'class="loaded no-fade"' : 'loading="lazy"'} decoding="async" onload="_onImgLoad(this)" onerror="this.remove()">`;
};
const pPhoto = p => (p && (p.photo || (typeof ITEM_PHOTOS !== 'undefined' && ITEM_PHOTOS['p' + p.id]))) || '';
const ePhoto = e => (e && (e.photo || (typeof ITEM_PHOTOS !== 'undefined' && ITEM_PHOTOS[e.id]))) || '';
const pArt = (p, cls = '') => {
  const src = pPhoto(p);
  if (!src) return art(p.emoji, p.hue, cls);
  if (src.startsWith('data:')) return `<div class="art ph ${cls}" style="background-image:url(${src})"></div>`;
  return `<div class="art ${cls}" style="--h:${p.hue}"><span>${p.emoji}</span>${photoImg(src, tr(p.name))}</div>`;
};
const eArt = (e, cls = '') => {
  const src = ePhoto(e);
  if (!src) return art(e.emoji, e.hue, cls);
  if (src.startsWith('data:')) return `<div class="art ph ${cls}" style="background-image:url(${src})"></div>`;
  return `<div class="art ${cls}" style="--h:${e.hue}"><span>${e.emoji}</span>${photoImg(src, tr(e.name))}</div>`;
};
const CAT_PHOTO_ID = { veg: 'p2', fruit: 'p6', paddy: 'p9', grain: 'p10', spice: 'p11', plant: 'p36', fish: 'p14', live: 'p15', root: 'p49', flower: 'p52', input: 'p17', pack: 'p56' };
const catArt = c => {
  const src = typeof ITEM_PHOTOS !== 'undefined' && ITEM_PHOTOS[CAT_PHOTO_ID[c.id]];
  return src ? `<div class="art sq" style="--h:${c.hue}"><span>${c.e}</span>${photoImg(src, tr(c.n))}</div>` : art(c.e, c.hue, 'sq');
};
const stars = r => `<span style="color:#ff9f0a;display:inline-flex;align-items:center;gap:2px">${ic('star', 13)}<b style="color:var(--fg);font-size:13px">${r ? r.toFixed(1) : t('new')}</b></span>`;
const seg = (o, cur, key, act = 'setf') => `<div class="seg" role="tablist">${o.map(([v, l]) => `<button role="tab" aria-selected="${v == cur}" class="${v == cur ? 'on' : ''}" data-a="${act}" data-k="${key}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
const chips = (o, cur, key, act = 'setf') => `<div class="chips">${o.map(([v, l]) => `<button class="chip ${v == cur ? 'on' : ''}" data-a="${act}" data-k="${key}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;
const grp = r => `<div class="group">${r.join('')}</div>`;
const row = ({ i, c = 'var(--accent)', h, s, r, a, d = '', chev = true }) => `<div class="row ${a ? 'tap' : ''} ${i ? 'wi' : ''}" ${a ? `data-a="${a}" role="button" tabindex="0"` : ''} ${d}>${i ? `<span class="ibox" style="background:${c}">${ic(i, 18)}</span>` : ''}<div class="rt"><div class="r1">${h}</div>${s ? `<div class="r2">${s}</div>` : ''}</div>${r ? `<div class="rr">${r}</div>` : ''}${a && chev ? `<span class="chev">${ic('chevR', 16)}</span>` : ''}</div>`;
const sech = (h, a) => `<div class="sech"><h2>${h}</h2>${a || ''}</div>`;
const empty = (i, h, s, btn = '') => `<div class="empty"><span class="ibox">${ic(i, 30)}</span><b>${h}</b><span>${s}</span>${btn}</div>`;
const pill = (txt, c = 'info') => `<span class="pill ${c}">${txt}</span>`;
const fld = (l, inner) => `<label class="fld"><span>${l}</span>${inner}</label>`;
const bad = k => (S.f.err || []).includes(k) ? 'err' : '';
const inp = (k, ph = '', type = 'text', x = '') => `<input class="in ${bad(k)}" data-f="${k}" type="${type}" placeholder="${esc(ph)}" value="${esc(S.f[k] ?? '')}" ${x}>`;
const sel = (k, o, ph) => `<select class="in ${bad(k)}" data-f="${k}">${ph ? `<option value="">${esc(ph)}</option>` : ''}${o.map(([v, l]) => `<option value="${esc(v)}" ${S.f[k] == v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
const distSel = (k, ph, cur) => `<select class="in ${bad(k)}" data-f="${k}">${ph ? `<option value="">${esc(ph)}</option>` : ''}${Object.keys(PROV).map(pk => `<optgroup label="${esc(tr(PROV[pk]))}">${DIST.filter(d => d.prov === pk).map(d => `<option value="${d.id}" ${(S.f[k] ?? cur) == d.id ? 'selected' : ''}>${esc(tr(d.n))}</option>`).join('')}</optgroup>`).join('')}</select>`;
const switchRow = (label, on, a, d = '') => `<div class="row tap" data-a="${a}" ${d} role="switch" aria-checked="${!!on}"><div class="rt"><div class="r1">${label}</div></div><span class="switch ${on ? 'on' : ''}"></span></div>`;
const radioRow = (label, sub, on, a, d, right = '') => `<div class="row tap" data-a="${a}" ${d}><span class="radio ${on ? 'on' : ''}"></span><div class="rt"><div class="r1">${label}</div>${sub ? `<div class="r2">${sub}</div>` : ''}</div>${right ? `<div class="rr">${right}</div>` : ''}</div>`;
const clearBtn = (onAct, val) => val ? `<button class="s-clear" data-a="${onAct}" aria-label="${t('clear')}">${ic('close', 13)}</button>` : '';

/* ================= PRICING & WEATHER HELPERS ================= */
const pf = (p, d) => Math.round(p.price * (0.9 + ((hash(d) + p.id * 7) % 21) / 100) / 5) * 5;
const pSrc = (p, d) => ['ver', 'est', 'sel'][(hash(d) + p.id) % 3];
const ptrend = (p, d) => ((hash(d) * 3 + p.id * 11) % 17) - 8;
function weatherFor(id) {
  const d = dd(id) || DIST[8];
  const h = hash(id);
  const hill = ['Nuwara Eliya', 'Kandy', 'Badulla', 'Matale', 'Kegalle'].includes(id);
  const base = hill ? (id === 'Nuwara Eliya' ? 18 : 25) : (d.lat > 8.3 ? 32 : 30);
  const days = [0, 1, 2, 3, 4].map(i => {
    const r = (h * (i + 3)) % 100;
    const k = r > 70 ? 'rain' : r > 42 ? 'cloud' : 'sun';
    return { k, hi: base + ((h + i) % 3) - 1, lo: base - (hill ? 5 : 6) + ((h + i) % 2), mm: k === 'rain' ? 8 + (r % 32) : 0, pop: k === 'rain' ? 60 + (r % 35) : k === 'cloud' ? 25 + (r % 20) : 5, date: iso(addDays(i)) };
  });
  const rainy = days.filter(x => x.k === 'rain').length;
  return { days, alert: rainy >= 2 ? (days[0].mm > 20 || days[1].mm > 20 ? 'heavy' : 'rain') : null, hum: 58 + h % 32, now: days[0] };
}
const VEH = {
  bike: { n: ['Motorbike', 'යතුරුපැදිය', 'மோட்டார் சைக்கிள்'], base: 150, rate: 38, cap: '30 kg', i: '🏍️' },
  three: { n: ['Three-wheeler', 'ත්‍රීරෝද රථය', 'முச்சக்கர வண்டி'], base: 250, rate: 55, cap: '300 kg', i: '🛺' },
  mini: { n: ['Mini truck', 'කුඩා ට්‍රක් රථය', 'சிறிய லாரி'], base: 600, rate: 95, cap: '1.5 t', i: '🛻' },
  lorry: { n: ['Lorry', 'ලොරිය', 'லாரி'], base: 1500, rate: 160, cap: '5 t', i: '🚛' }
};
const fareOf = (v, k, grp_) => Math.round((VEH[v].base + VEH[v].rate * k) * (grp_ ? 0.7 : 1) / 10) * 10;

/* ================= NAVIGATION, SHEETS, ACTION SHEETS ================= */
const P = {}, A = {}, I = {};
const topP = () => { const st = S.stacks[S.tab]; return st[st.length - 1]; };
function go(p, params = {}) {
  haptic(6);
  S.stacks[S.tab].push({ p, ...params });
  S.f = {};
  render('push');
}
function back() {
  const st = S.stacks[S.tab];
  if (st.length > 1) {
    haptic(6);
    st.pop();
    S.f = {};
    render('pop');
  }
}
function setTab(k) {
  haptic(6);
  if (S.tab === k) {
    if (S.stacks[k].length > 1) {
      S.stacks[k].length = 1;
      S.f = {};
      render('pop');
    } else {
      const sc = $('.scroll');
      sc && sc.scrollTo({ top: 0, behavior: 'smooth' });
    }
    return;
  }
  S.tab = k;
  S.f = {};
  render('');
}
function refresh() {
  const cur = topP();
  const screen = $('#screen');
  const curEl = $('.cur-page', screen);
  if (!curEl) { render(''); return; }
  const sc = $('.scroll', curEl);
  const nv = $('.nav', curEl);
  const bodyEl = $('.body', curEl);
  if (!sc || !nv || !bodyEl) { render(''); return; }

  // Preserve vertical & horizontal scroll positions synchronously
  const y = sc.scrollTop;
  const hScrollers = $$('.hs, .chips, .gal', bodyEl);
  const hPos = hScrollers.map(el => el.scrollLeft);

  const st = S.stacks[S.tab];
  const canBack = st.length > 1;
  const pg = P[cur.p](cur);

  // Patch only changed slots inside the existing page DOM (zero full-screen wipe/flash)
  const leftHtml = pg.left !== undefined ? pg.left : (canBack ? `<button class="navbtn" data-a="back" aria-label="${t('back')}">${ic('chevL', 25)}<span>${t('back')}</span></button>` : '');
  const nl = $('.nl', nv), nt = $('.nt', nv), nr = $('.nr', nv);
  if (nl && nl.innerHTML !== leftHtml) nl.innerHTML = leftHtml;
  const newTitle = String(pg.title ?? '');
  if (nt && nt.textContent !== newTitle) nt.textContent = newTitle;
  const rightHtml = pg.right || '';
  if (nr && nr.innerHTML !== rightHtml) nr.innerHTML = rightHtml;
  nv.classList.toggle('always', !!pg.always);

  const lt = $('.lt', sc);
  if (pg.large === false) {
    if (lt) lt.remove();
  } else if (lt) {
    if (lt.textContent !== newTitle) lt.textContent = newTitle;
  } else {
    sc.insertAdjacentHTML('afterbegin', `<h1 class="lt">${esc(newTitle)}</h1>`);
  }

  const lsub = $('.lsub', sc);
  const subHtml = pg.sub || '';
  if (!subHtml) {
    if (lsub) lsub.remove();
  } else if (lsub) {
    if (lsub.innerHTML !== subHtml) lsub.innerHTML = subHtml;
  } else {
    const anchor = $('.lt', sc);
    if (anchor) anchor.insertAdjacentHTML('afterend', `<p class="lsub">${subHtml}</p>`);
  }

  // Remember already-complete images before replacing .body so zero images flicker
  $$('img', bodyEl).forEach(im => { if (im.complete && im.naturalWidth > 0) _loadedImgs.add(im.getAttribute('src')); });
  if (bodyEl.innerHTML !== pg.body) {
    bodyEl.innerHTML = pg.body;
  }

  // Patch footer (.pfoot / .composer) in-place if present or changed
  const oldFoot = $('.pfoot, .composer', curEl);
  const footHtml = pg.footer || '';
  if (!footHtml) {
    if (oldFoot) oldFoot.remove();
  } else if (oldFoot) {
    if (oldFoot.outerHTML !== footHtml) oldFoot.outerHTML = footHtml;
  } else {
    curEl.insertAdjacentHTML('beforeend', footHtml);
  }

  // Restore scroll positions synchronously before paint
  sc.scrollTop = y;
  const nextH = $$('.hs, .chips, .gal', bodyEl);
  for (let i = 0; i < Math.min(hPos.length, nextH.length); i++) {
    nextH[i].scrollLeft = hPos[i];
  }

  // Update large title collapse state
  const curLt = $('.lt', curEl);
  const thresh = pg.large === false ? 4 : 38;
  nv.classList.toggle('on', y > thresh);
  if (curLt) curLt.style.opacity = String(Math.max(0, Math.min(1, 1 - (y - 6) / 34)));

  if (cur.p === 'addrForm' && typeof initAddrMap === 'function') {
    setTimeout(initAddrMap, 40);
  }
  drawTabs();
  saveState();
}

function buildPageHtml(pg, isCur, anim, canBack) {
  const left = pg.left !== undefined ? pg.left : (canBack ? `<button class="navbtn" data-a="back" aria-label="${t('back')}">${ic('chevL', 25)}<span>${t('back')}</span></button>` : '');
  const ptr = pg.ptr ? `<div class="ptr" aria-hidden="true"><span class="ptr-ring"></span><span>${t('pullRefresh')}</span></div>` : '';
  return `<section class="page ${isCur ? 'cur-page' : 'prev-page'} ${anim ? 'a-' + anim : ''} ${canBack ? '' : 'no-shadow'}">
    <header class="nav ${pg.always ? 'always' : ''}"><div class="nl">${left}</div><div class="nt">${esc(pg.title)}</div><div class="nr">${pg.right || ''}</div></header>
    <div class="scroll">${ptr}${pg.large === false ? '' : `<h1 class="lt">${esc(pg.title)}</h1>`}${pg.sub ? `<p class="lsub">${pg.sub}</p>` : ''}<div class="body">${pg.body}</div></div>
    ${pg.footer || ''}
  </section>`;
}

function render(anim) {
  const cur = topP();
  // Clean up any active address map / GPS watch when navigating away from addrForm
  if (cur.p !== 'addrForm' && typeof destroyAddrMap === 'function') destroyAddrMap();
  const st = S.stacks[S.tab];
  const prev = st.length > 1 ? st[st.length - 2] : null;
  const screen = $('#screen');
  const pgObj = P[cur.p](cur);
  const canBack = st.length > 1;
  // Render previous page underneath for interactive swipe-back (skip pages with read side effects)
  const prevHtml = (prev && prev.p !== 'notifs' && prev.p !== 'chat') ? buildPageHtml(P[prev.p](prev), false, '', false) : '';
  screen.innerHTML = prevHtml + buildPageHtml(pgObj, true, anim, canBack);

  const curEl = $('.cur-page', screen);
  const sc = $('.scroll', curEl);
  const nv = $('.nav', curEl);
  const lt = $('.lt', curEl);

  const onScroll = () => {
    const y = sc.scrollTop;
    const thresh = pgObj.large === false ? 4 : 38;
    nv.classList.toggle('on', y > thresh);
    if (lt) {
      const o = Math.max(0, Math.min(1, 1 - (y - 6) / 34));
      lt.style.opacity = String(o);
    }
  };
  sc.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (pgObj.ptr) bindPullToRefresh(sc);
  if (st.length > 1) bindSwipeBack(curEl, sc);

  drawTabs();
  if (pgObj.init) pgObj.init(sc);
  saveState();
}

let _lastTabSig = '';
function drawTabs() {
  const n = cartCount();
  const sig = S.tab + ':' + n + ':' + S.lang;
  if (sig === _lastTabSig && $('#tabbar').children.length) return;
  const tabs = [['market', 'market'], ['equip', 'tractor'], ['add', 'plus'], ['cart', 'cart'], ['more', 'more']];
  const bar = $('#tabbar');
  // Fast in-place badge/active update without recreating tab buttons
  if (bar.children.length === tabs.length && _lastTabSig.endsWith(':' + S.lang)) {
    tabs.forEach(([k], i) => {
      const btn = bar.children[i];
      const isOn = S.tab === k;
      btn.classList.toggle('on', isOn);
      btn.setAttribute('aria-current', isOn ? 'page' : 'false');
      if (k === 'cart') {
        let b = $('.badge', btn);
        if (n) {
          if (!b) btn.insertAdjacentHTML('beforeend', `<b class="badge">${n}</b>`);
          else if (b.textContent !== String(n)) b.textContent = String(n);
        } else if (b) {
          b.remove();
        }
      }
    });
    _lastTabSig = sig;
    return;
  }
  bar.innerHTML = tabs.map(([k, i]) =>
    `<button class="tab ${S.tab === k ? 'on' : ''} ${k === 'add' ? 'add' : ''}" data-a="tab" data-k="${k}" aria-label="${t('nav_' + k)}" aria-current="${S.tab === k ? 'page' : 'false'}">${k === 'add' ? `<span class="plusb">${ic('plus', 22)}</span>` : ic(i, 24)}<span>${t('nav_' + k)}</span>${k === 'cart' && n ? `<b class="badge">${n}</b>` : ''}</button>`
  ).join('');
  _lastTabSig = sig;
}

/* Interactive iOS Swipe-from-left-edge Back Gesture */
function bindSwipeBack(pageEl, sc) {
  let sx = 0, sy = 0, dx = 0, active = false;
  pageEl.addEventListener('touchstart', e => {
    if (S.sh) return;
    const pt = e.touches[0];
    const rect = pageEl.getBoundingClientRect();
    if (pt.clientX - rect.left < 28) {
      sx = pt.clientX;
      sy = pt.clientY;
      dx = 0;
      active = true;
    }
  }, { passive: true });
  pageEl.addEventListener('touchmove', e => {
    if (!active) return;
    const pt = e.touches[0];
    dx = pt.clientX - sx;
    const dy = Math.abs(pt.clientY - sy);
    if (dy > 24 && dx < 18) { active = false; return; }
    if (dx > 0) {
      pageEl.style.transition = 'none';
      pageEl.style.transform = `translateX(${dx}px)`;
    }
  }, { passive: true });
  const end = () => {
    if (!active) return;
    active = false;
    const w = pageEl.offsetWidth || 380;
    if (dx > w * 0.30) {
      pageEl.style.transition = 'transform 0.24s cubic-bezier(0.32, 0.72, 0, 1)';
      pageEl.style.transform = `translateX(${w}px)`;
      setTimeout(() => {
        const st = S.stacks[S.tab];
        if (st.length > 1) { st.pop(); S.f = {}; render(''); }
      }, 220);
    } else {
      pageEl.style.transition = 'transform 0.24s cubic-bezier(0.32, 0.72, 0, 1)';
      pageEl.style.transform = '';
      setTimeout(() => { pageEl.style.transition = ''; }, 260);
    }
    dx = 0;
  };
  pageEl.addEventListener('touchend', end, { passive: true });
  pageEl.addEventListener('touchcancel', end, { passive: true });
}

/* Pull-to-refresh for Home / Market / Equipment */
function bindPullToRefresh(sc) {
  const ptr = $('.ptr', sc);
  if (!ptr) return;
  let sy = 0, pulling = false, dist = 0;
  sc.addEventListener('touchstart', e => {
    if (sc.scrollTop <= 0 && !S.sh) {
      sy = e.touches[0].clientY;
      pulling = true;
      dist = 0;
    }
  }, { passive: true });
  sc.addEventListener('touchmove', e => {
    if (!pulling) return;
    const d = e.touches[0].clientY - sy;
    if (d > 6 && sc.scrollTop <= 0) {
      dist = Math.min(72, d * 0.5);
      ptr.style.transition = 'none';
      ptr.style.height = dist + 'px';
      ptr.classList.toggle('spin', dist > 46);
    } else if (d < 0) {
      pulling = false;
    }
  }, { passive: true });
  sc.addEventListener('touchend', () => {
    if (!pulling) return;
    pulling = false;
    ptr.style.transition = '';
    if (dist > 46) {
      ptr.classList.add('spin');
      ptr.style.height = '44px';
      haptic(10);
      setTimeout(() => {
        ptr.style.height = '0px';
        ptr.classList.remove('spin');
        toast(t('refreshed'), 'refresh');
      }, 650);
    } else {
      ptr.style.height = '0px';
      ptr.classList.remove('spin');
    }
    dist = 0;
  }, { passive: true });
}

/* Toast */
let tt;
function toast(m, i = 'check') {
  const el = $('#toast');
  el.innerHTML = `${ic(i, 18)}<span>${esc(m)}</span>`;
  el.classList.add('on');
  clearTimeout(tt);
  tt = setTimeout(() => el.classList.remove('on'), 2600);
}

/* Bottom Sheet with drag-down-to-dismiss + background depth */
let _asActions = [];
function sheet(fn, opts) {
  S.sh = fn;
  const box = $('#sheets');
  const html = fn();
  const isFull = Boolean(opts && opts.full);
  const ex = $('.sheet', box);
  if (ex && box.classList.contains('open')) {
    if (isFull) ex.classList.add('full');
    const sb = $('.sbody', ex);
    const y = sb ? sb.scrollTop : 0;
    ex.innerHTML = '<div class="grab-zone"><div class="grab"></div></div>' + html;
    const nb = $('.sbody', ex);
    if (nb) nb.scrollTop = y;
    bindSheetDrag(ex);
    return;
  }
  box.innerHTML = `<div class="backdrop" data-a="sheetClose"></div><div class="sheet${isFull ? ' full' : ''}" role="dialog" aria-modal="true"><div class="grab-zone"><div class="grab"></div></div>${html}</div>`;
  const shEl = $('.sheet', box);
  bindSheetDrag(shEl);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    box.classList.add('open');
    $('#app').classList.add('sheet-open');
  }));
}

function actionSheet({ title, message, actions }) {
  haptic(8);
  _asActions = actions;
  S.sh = () => '';
  const box = $('#sheets');
  const btns = actions.map((a, i) => `<button class="as-btn ${a.destructive ? 'destr' : ''}" data-a="asRun" data-i="${i}">${esc(a.label)}</button>`).join('');
  box.innerHTML = `<div class="backdrop" data-a="sheetClose"></div>
    <div class="actionsheet" role="alertdialog" aria-modal="true">
      <div class="as-group">
        ${title || message ? `<div class="as-title">${title ? `<b>${esc(title)}</b>` : ''}${message ? `<span>${esc(message)}</span>` : ''}</div>` : ''}
        ${btns}
      </div>
      <button class="as-btn cancel" data-a="sheetClose">${t('cancel')}</button>
    </div>`;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    box.classList.add('open');
    $('#app').classList.add('sheet-open');
  }));
}

A.asRun = d => {
  const act = _asActions[+d.i];
  sheetClose();
  if (act && act.run) setTimeout(act.run, 200);
};

function bindSheetDrag(shEl) {
  const zone = $('.grab-zone', shEl);
  if (!zone) return;
  let sy = 0, dy = 0, dragging = false;
  const start = y => { sy = y; dy = 0; dragging = true; shEl.classList.add('dragging'); };
  const move = y => {
    if (!dragging) return;
    dy = Math.max(0, y - sy);
    shEl.style.transform = `translateY(${dy}px)`;
  };
  const end = () => {
    if (!dragging) return;
    dragging = false;
    shEl.classList.remove('dragging');
    if (dy > 110) {
      sheetClose();
    } else {
      shEl.style.transform = '';
    }
    dy = 0;
  };
  zone.addEventListener('touchstart', e => start(e.touches[0].clientY), { passive: true });
  zone.addEventListener('touchmove', e => move(e.touches[0].clientY), { passive: true });
  zone.addEventListener('touchend', end, { passive: true });
  zone.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') {
      start(e.clientY);
      const pm = ev => move(ev.clientY);
      const pu = () => { end(); window.removeEventListener('pointermove', pm); window.removeEventListener('pointerup', pu); };
      window.addEventListener('pointermove', pm);
      window.addEventListener('pointerup', pu);
    }
  });
}

const reSheet = () => { if (S.sh) sheet(S.sh); };
function sheetClose() {
  const box = $('#sheets');
  box.classList.remove('open');
  $('#app').classList.remove('sheet-open');
  S.sh = null;
  setTimeout(() => { if (!S.sh) box.innerHTML = ''; }, 360);
}
const shead = h => `<div class="sh-head"><b>${esc(h)}</b><button class="navbtn" data-a="sheetClose">${t('close')}</button></div>`;

function compress(file, max = (S.lowData ? 480 : 720)) {
  return new Promise(res => {
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.width, im.height));
        const c = document.createElement('canvas');
        c.width = Math.round(im.width * k);
        c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', 0.72));
      };
      im.onerror = () => res(null);
      im.src = r.result;
    };
    r.onerror = () => res(null);
    r.readAsDataURL(file);
  });
}

const notify = (ic_, c, tx) => {
  S.notifs.unshift({ id: 'n' + S.nextId++, ic: ic_, c, t: tx, ts: Date.now(), read: 0 });
  saveState();
};

/* ================= PWA INSTALL STATE ================= */
let deferredInstall = null;
const isStandalone = () => (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
const isIosSafari = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && !isStandalone();

A.promptInstall = async () => {
  if (deferredInstall) {
    deferredInstall.prompt();
    try { await deferredInstall.userChoice; } catch (e) {}
    deferredInstall = null;
    refresh();
  } else {
    sheet(() => shead(t('installIosTitle')) + `<div class="sbody">
      <div style="text-align:center;padding:6px 0">
        <img src="icons/apple-touch-icon.png" alt="ZFARM" style="width:72px;height:72px;border-radius:18px;box-shadow:0 8px 20px rgba(27,122,51,.25)">
        <p class="ftr" style="padding:10px 8px 0">${t('installSub')}</p>
      </div>
      ${grp([
        `<div class="ios-step"><span class="ios-num">1</span><div class="rt"><div class="r1" style="font-size:15.5px">${t('installIosStep1')}</div></div>${ic('share', 20)}</div>`,
        `<div class="ios-step"><span class="ios-num">2</span><div class="rt"><div class="r1" style="font-size:15.5px">${t('installIosStep2')}</div></div>${ic('plus', 20)}</div>`,
        `<div class="ios-step"><span class="ios-num">3</span><div class="rt"><div class="r1" style="font-size:15.5px">${t('installIosStep3')}</div></div>${ic('check', 20)}</div>`
      ])}
      <button class="btn" data-a="sheetClose">${t('close')}</button>
    </div>`);
  }
};

/* ================= GLOBAL EVENTS ================= */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const f = A[el.dataset.a];
  if (f) f(el.dataset, el, e);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && S.sh) { sheetClose(); return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.row.tap[data-a]')) {
    e.preventDefault();
    e.target.click();
  }
});
['input', 'change'].forEach(ev => document.addEventListener(ev, e => {
  const el = e.target;
  if (el.dataset && el.dataset.f) { S.f[el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value; }
  if (el.dataset && el.dataset.on && I[el.dataset.on]) I[el.dataset.on](el, e);
}));

Object.assign(A, {
  tab: d => setTab(d.k),
  back,
  sheetClose,
  go: d => { const { a, p, ...rest } = d; go(p, rest); },
  setf: d => { S.f[d.k] = d.v; refresh(); },
  setp: d => { topP()[d.k] = d.v; refresh(); },
  setfs: d => { S.f[d.k] = d.v; reSheet(); },
  wishP: d => {
    haptic(10);
    const w = S.wish.p, id = +d.id, i = w.indexOf(id);
    const on = i < 0;
    on ? w.push(id) : w.splice(i, 1);
    saveState();
    if (topP().p === 'wish') { refresh(); return; }
    $$(`[data-a="wishP"][data-id="${id}"]`).forEach(btn => {
      btn.classList.toggle('on', on);
      const isNav = btn.classList.contains('navbtn');
      if (isNav) btn.style.color = on ? 'var(--red)' : '';
      btn.innerHTML = ic(on ? 'heartF' : 'heart', isNav ? 23 : 17);
    });
  },
  wishE: d => {
    haptic(10);
    const w = S.wish.e, id = d.id, i = w.indexOf(id);
    const on = i < 0;
    on ? w.push(id) : w.splice(i, 1);
    saveState();
    if (topP().p === 'wish') { refresh(); return; }
    $$(`[data-a="wishE"][data-id="${id}"]`).forEach(btn => {
      btn.classList.toggle('on', on);
      const isNav = btn.classList.contains('navbtn');
      if (isNav) btn.style.color = on ? 'var(--red)' : '';
      btn.innerHTML = ic(on ? 'heartF' : 'heart', isNav ? 23 : 17);
    });
  },
  addCart: d => { addToCart(+d.id, 1); },
  openSearch: () => go('list', { focus: 1 }),
  clearQ: () => {
    topP().q = '';
    const q = $('#q'); if (q) { q.value = ''; q.focus(); }
    const clr = $('#qclr'); if (clr) clr.hidden = true;
    const r = $('#res'); if (r && typeof results === 'function') r.innerHTML = results(topP());
  },
  clearQE: () => {
    topP().q = '';
    const q = $('[data-on="qe"]'); if (q) { q.value = ''; q.focus(); }
    const clr = $('#qeclr'); if (clr) clr.hidden = true;
    if (typeof updateEquipList === 'function') updateEquipList(topP());
    else refresh();
  },
  clearQP: () => {
    S.f.q = '';
    const q = $('[data-on="qp"]'); if (q) { q.value = ''; q.focus(); }
    const clr = $('#qpclr'); if (clr) clr.hidden = true;
    if (typeof I.qp === 'function' && q) I.qp(q);
    else refresh();
  },
  pickDistrict: () => sheet(() => shead(t('chooseDistrict')) + `<div class="sbody">${Object.keys(PROV).map(pk => `<div><div class="ftr" style="padding:0 4px 6px">${esc(tr(PROV[pk]))}</div>${grp(DIST.filter(x => x.prov === pk).map(x => radioRow(esc(tr(x.n)), '', S.district === x.id, 'setDist', `data-id="${x.id}"`)))}</div>`).join('')}</div>`),
  setDist: d => { S.district = d.id; S.co.district = d.id; sheetClose(); refresh(); toast(dN(d.id), 'pin'); },
  pickDistFilter: () => sheet(() => shead(t('district')) + `<div class="sbody">${grp([radioRow(t('allDistricts'), '', !(topP().dist) || topP().dist === 'all', 'setDF', 'data-id="all"'), ...DIST.map(x => radioRow(esc(tr(x.n)), esc(tr(PROV[x.prov])), topP().dist === x.id, 'setDF', `data-id="${x.id}"`))])}</div>`),
  setDF: d => { topP().dist = d.id; sheetClose(); refresh(); }
});

function addToCart(id, q = 1) {
  const p = findP(id);
  if (!p) return;
  if (!isMarketLive(p)) {
    S.cart = S.cart.filter(c => c.id != id);
    drawTabs();
    saveState();
    toast(t('soldOut'), 'info');
    return;
  }
  haptic(10);
  const c = S.cart.find(x => x.id == id);
  if (c) { c.q = Math.min(p.stock, c.q + q); } else S.cart.push({ id, q });
  drawTabs();
  saveState();
  toast(tr(p.name) + ' · ' + t('addedCart'), 'cart');
}
