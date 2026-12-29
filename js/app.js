'use strict';
/* ================= BOOTSTRAP & PWA LIFECYCLE ================= */
loadState();
applyTheme(S.theme);
document.documentElement.lang = S.lang;

// Live OS light/dark sync when Appearance is set to Auto
if (window.matchMedia) {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const onMq = () => { if (S.theme === 'system') applyTheme('system'); };
  if (mq.addEventListener) mq.addEventListener('change', onMq);
  else if (mq.addListener) mq.addListener(onMq);
}

// Offline status banner
function syncOnline(announce = false) {
  const bar = $('#offline-bar');
  const online = navigator.onLine !== false;
  if (bar) {
    bar.classList.toggle('on', !online);
    bar.innerHTML = `${ic('wifiOff', 15)}<span>${t('offlineBanner')}</span>`;
  }
  if (announce && online) toast(t('backOnline'), 'check');
}
window.addEventListener('online', () => syncOnline(true));
window.addEventListener('offline', () => syncOnline(false));
syncOnline(false);

// Android / Desktop Chromium install prompt
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredInstall = e;
  if (topP().p === 'home' || topP().p === 'settings') refresh();
});
window.addEventListener('appinstalled', () => {
  deferredInstall = null;
  toast(t('installedNote'), 'check');
  refresh();
});

// Deep-link hash routing for PWA Home Screen shortcuts
function applyHashRoute() {
  const h = (location.hash || '').replace(/^#/, '').toLowerCase();
  if (!h) return;
  if (['market', 'equip', 'add', 'cart', 'more'].includes(h)) {
    S.tab = h;
  } else if (['wallet', 'disease', 'prices', 'weather', 'pool', 'harvest', 'bulk', 'services', 'guides', 'hub', 'orders', 'bookings', 'wish', 'messages', 'settings'].includes(h)) {
    S.tab = 'market';
    S.stacks.market = [{ p: 'home' }, { p: h }];
  }
}
applyHashRoute();

// Register Service Worker over HTTP/HTTPS (gracefully skipped on file://)
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// Live-sync changes pushed from admin.html (commission, products, wallet, NIC, broadcasts)
window.addEventListener('storage', e => {
  if (e.key === STATE_KEY) {
    loadState();
    applyTheme(S.theme);
    refresh();
  }
});

// Initial render
render('');
if (!store.get('zf_seen')) drawLogin();
