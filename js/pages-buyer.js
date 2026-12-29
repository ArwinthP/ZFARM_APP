'use strict';
/* ================= BUYER PAGES ================= */
const prodCard = p => {
  const on = S.wish.p.includes(p.id);
  const sl = findS(p.seller);
  const low = p.stock > 0 && p.stock < 25;
  const stockTxt = p.stock > 0
    ? `<span style="${low ? 'color:var(--warn);font-weight:600' : ''}">${p.stock.toLocaleString('en-US')} ${uN(p.unit)} ${t('left')}</span>`
    : `<span style="color:var(--red);font-weight:600">${t('soldOut')}</span>`;
  return `<div class="pc tap" data-a="go" data-p="product" data-id="${p.id}" role="button" tabindex="0">
    ${pArt(p)}
    <button class="hrt ${on ? 'on' : ''}" data-a="wishP" data-id="${p.id}" aria-label="${t('wishlist')}">${ic(on ? 'heartF' : 'heart', 17)}</button>
    <div class="pn">${pN(p)}</div>
    <div class="pm">${ic('pin', 12)}<span>${dN(p.district)}</span>${sl && sl.v ? `<span style="color:var(--ok);display:inline-flex;margin-inline-start:3px">${ic('shield', 13)}</span>` : ''}</div>
    <div class="pm">${stockTxt}</div>
    <div class="pp"><b>${lkr(p.price)}</b><small>/${uN(p.unit)}</small><button class="addb" data-a="addCart" data-id="${p.id}" aria-label="${t('addCart')}">${ic('plus', 17)}</button></div>
  </div>`;
};

const defaultRentKey = e => {
  if (!e || !e.rent) return '';
  if ((e.cat === 'tractor' || e.cat === 'harvest') && e.rent.acre) return 'acre';
  return e.rent.day ? 'day' : e.rent.acre ? 'acre' : Object.keys(e.rent)[0] || '';
};
const eqRate = e => {
  const k = defaultRentKey(e);
  return k ? lkr(e.rent[k]) + '/' + uN(k) : '';
};

const eqCard = e => {
  const o = findS(e.owner), rp = eqRate(e);
  return `<div class="ec tap" data-a="go" data-p="eq" data-id="${e.id}" role="button" tabindex="0">
    ${eArt(e)}
    <div class="ecb">
      <div class="pn">${eN(e)}</div>
      <div class="pm">${esc(e.brand)} · ${e.year} · ${t('cond_' + e.cond)}</div>
      <div class="tags">${e.sale ? `<span class="tag">${t('forSale')}</span>` : ''}${rp ? `<span class="tag g">${t('forRent')}</span>` : ''}${e.operator ? `<span class="tag b">${t('operator')}</span>` : ''}</div>
      <div class="pp"><b>${e.sale ? lkr(e.sale) : rp}</b></div>
      ${e.sale && rp ? `<div class="pm">${t('rentFrom')} ${rp}</div>` : ''}
      <div class="pm">${ic('pin', 12)}<span>${dN(e.district)}</span>${o && o.v ? `<span style="color:var(--ok);display:flex;margin-inline-start:4px">${ic('shield', 13)}</span>` : ''}</div>
    </div>
  </div>`;
};

/* ---- Home / Market ---- */
P.home = () => {
  const d = S.district, w = weatherFor(d);
  const feat = S.products.filter(p => isMarketLive(p) && p.seller !== 'me').slice(0, 8);
  const near = S.sellers.filter(s => s.id !== 'me' && s.id[0] === 's').sort((a, b) => km(a.district, d) - km(b.district, d)).slice(0, 4);
  const priceIds = [1, 2, 3, 8, 13, 14];
  const tiles = [
    ['disease', 'spark', '#34c759', t('cropDoctor')],
    ['prices', 'chart', '#007aff', t('prices')],
    ['weather', 'sun', '#ff9500', t('weather')],
    ['pool', 'users', '#af52de', t('pool')],
    ['harvest', 'leaf', '#30b0c7', t('harvest')],
    ['bulk', 'box', '#ff3b30', t('bulk')],
    ['services', 'wrench', '#8e8e93', t('services')],
    ['guides', 'book', '#5856d6', t('guides')]
  ];
  const wi = { sun: 'sun', cloud: 'cloud', rain: 'rain' };
  const showInstall = !isStandalone() && (deferredInstall || isIosSafari());

  return {
    title: 'ZFARM',
    large: false,
    always: true,
    ptr: true,
    left: `<button class="loc" data-a="pickDistrict" aria-label="${t('chooseDistrict')}">${ic('pin', 15)}<span>${dN(d)}</span>${ic('chevD', 13)}</button>`,
    right: `<button class="navbtn ib" data-a="go" data-p="hub" aria-label="${t('allServices')}">${ic('grid', 22)}</button><button class="navbtn ib" data-a="go" data-p="notifs" aria-label="${t('notifications')}">${ic('bell', 22)}${S.notifs.some(n => !n.read) ? '<i class="dot"></i>' : ''}</button><button class="navbtn ib" data-a="go" data-p="wish" aria-label="${t('wishlist')}">${ic('heart', 22)}</button>`,
    body: `<div class="search tap" data-a="openSearch" role="button" tabindex="0">${ic('search', 18)}<span>${t('search')}</span></div>
    <div class="hero"><div><h2>${t('hero1')}</h2><p>${t('hero2')}</p><button class="btn sm light" data-a="tab" data-k="add">${t('sellHarvest')}</button></div><div class="hero-art" aria-hidden="true">🌾</div></div>
    ${showInstall ? `<div class="install-card"><img src="icons/apple-touch-icon.png" alt="ZFARM"><div style="flex:1;min-width:0"><b style="font-size:15px">${t('installApp')}</b><div class="r2" style="font-size:12.5px">${t('installSub')}</div></div><button class="btn sm" data-a="promptInstall">${t('installBtn')}</button></div>` : ''}
    <section>${sech(t('categories'), `<button data-a="go" data-p="list">${t('seeAll')}</button>`)}<div class="hs">${S.cats.map(c => `<button class="cat" data-a="go" data-p="list" data-cat="${c.id}">${catArt(c)}<span>${esc(cN(c.id))}</span></button>`).join('')}</div></section>
    <section>${sech(t('allServices'), `<button data-a="go" data-p="hub">${t('seeAll')}</button>`)}<div class="tiles">${tiles.map(([p, i, c, l]) => `<button class="tile" data-a="go" data-p="${p}"><span class="ibox" style="background:${c}">${ic(i, 24)}</span><span>${l}</span></button>`).join('')}</div></section>
    ${walletHomeCard()}
    <div class="card tap" data-a="go" data-p="weather" role="button" tabindex="0" style="display:flex;align-items:center;gap:14px"><span style="color:${w.now.k === 'rain' ? 'var(--info)' : '#ff9500'}">${ic(wi[w.now.k], 38)}</span><div style="flex:1;min-width:0"><b style="font-size:22px">${w.now.hi - 1}°C</b> <span style="color:var(--fg2);font-size:14px">${dN(d)}</span><div style="font-size:14px;color:var(--fg2)">${w.alert ? `<span style="color:var(--warn);font-weight:600">${t(w.alert === 'heavy' ? 'alertHeavy' : 'alertRain')}</span>` : t('wx_' + w.now.k)}</div></div>${ic('chevR', 16)}</div>
    <section>${sech(t('prices'), `<button data-a="go" data-p="prices">${t('seeAll')}</button>`)}<div class="hs">${priceIds.map(id => { const p = findP(id), tr_ = ptrend(p, d), ps = pPhoto(p); return `<div class="card price-card tap" data-a="go" data-p="prices" role="button" tabindex="0">${ps ? `<img class="price-ph" src="${esc(ps)}" alt="${pN(p)}" loading="lazy">` : `<div style="font-size:26px;line-height:1">${p.emoji}</div>`}<div class="pn" style="-webkit-line-clamp:1">${pN(p)}</div><b>${lkr(pf(p, d))}</b><small style="color:var(--fg2)">/${uN(p.unit)}</small><div style="color:${tr_ >= 0 ? 'var(--ok)' : 'var(--red)'};font-size:13px;font-weight:600;display:flex;align-items:center;gap:3px">${ic(tr_ >= 0 ? 'up' : 'dn', 14)}${Math.abs(tr_)}%</div></div>`; }).join('')}</div><p class="ftr" style="padding-top:8px">${t('priceNote')}</p></section>
    <section>${sech(t('offers'))}<div class="hs">${OFFERS.map(o => `<button class="offer" style="background:linear-gradient(135deg,${o.c.split(',')[0]},${o.c.split(',')[1]})" data-a="go" data-p="list" data-cat="${o.cat}"><b>${tr(o.t)}</b><span>${tr(o.s)}</span></button>`).join('')}</div></section>
    <section>${sech(t('nearby'))}${grp(near.map(s => row({ h: `<span style="display:inline-flex;align-items:center;gap:5px;max-width:100%"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${sN(s)}</span>${s.v ? `<span style="color:var(--ok);display:inline-flex;flex:none">${ic('shield', 15)}</span>` : ''}</span>`, s: `${dN(s.district)} · ${km(s.district, d)} km`, r: stars(s.r), a: 'go', d: `data-p="seller" data-id="${s.id}"` })))}</section>
    <section>${sech(t('featured'), `<button data-a="go" data-p="list">${t('seeAll')}</button>`)}<div class="grid">${feat.map(prodCard).join('')}</div></section>
    <section>${sech(t('popEquip'), `<button data-a="tab" data-k="equip">${t('seeAll')}</button>`)}<div class="hs">${S.equip.filter(e => e.owner !== 'me').slice(0, 5).map(e => `<div class="eqm tap" data-a="go" data-p="eq" data-id="${e.id}" role="button" tabindex="0">${eArt(e)}<div class="pn" style="-webkit-line-clamp:2">${eN(e)}</div><div class="pm">${dN(e.district)}</div><b style="font-size:14px">${e.sale ? lkr(e.sale) : eqRate(e)}</b></div>`).join('')}</div></section>`
  };
};

/* ---- List / Search ---- */
const norm = s => String(s).toLowerCase();
function results(c) {
  const q = norm(c.q || '').trim();
  let L = S.products.filter(p => isMarketLive(p));
  if (c.cat && c.cat !== 'all') L = L.filter(p => p.cat === c.cat);
  if (c.dist && c.dist !== 'all') L = L.filter(p => p.district === c.dist);
  if (q) L = L.filter(p => (Array.isArray(p.name) ? p.name.join(' ') : p.name).toLowerCase().includes(q) || norm(cN(p.cat)).includes(q));
  const s = c.sort || 'rel';
  if (s === 'plow') L.sort((a, b) => a.price - b.price);
  else if (s === 'phigh') L.sort((a, b) => b.price - a.price);
  else if (s === 'near') L.sort((a, b) => km(a.district, S.district) - km(b.district, S.district));
  else L.sort((a, b) => b.rating - a.rating);
  return L.length ? `<div class="grid">${L.map(prodCard).join('')}</div>` : empty('search', t('noResults'), t('noResultsSub'));
}
I.q = el => {
  const c = topP();
  c.q = el.value;
  const r = $('#res');
  if (r) r.innerHTML = results(c);
  const clr = $('#qclr');
  if (clr) clr.hidden = !el.value;
};
I.sort = el => { topP().sort = el.value; refresh(); };
P.list = c => ({
  title: c.cat && c.cat !== 'all' ? cN(c.cat) : t('allProducts'),
  body: `<div class="search sticky">${ic('search', 18)}<input id="q" data-on="q" value="${esc(c.q || '')}" placeholder="${t('search')}" autocomplete="off" aria-label="${t('search')}"><button id="qclr" class="s-clear" data-a="clearQ" aria-label="${t('clear')}" ${c.q ? '' : 'hidden'}>${ic('close', 13)}</button></div>
  ${chips([['all', t('all')], ...S.cats.map(x => [x.id, tr(x.n)])], c.cat || 'all', 'cat', 'setp')}
  <div class="frow"><button class="chip sm" data-a="pickDistFilter">${ic('pin', 14)} ${c.dist && c.dist !== 'all' ? dN(c.dist) : t('allDistricts')}</button><select class="chip sm" data-on="sort" aria-label="${t('sort')}"><option value="rel" ${c.sort === 'rel' || !c.sort ? 'selected' : ''}>${t('sortRel')}</option><option value="near" ${c.sort === 'near' ? 'selected' : ''}>${t('sortNear')}</option><option value="plow" ${c.sort === 'plow' ? 'selected' : ''}>${t('sortLow')}</option><option value="phigh" ${c.sort === 'phigh' ? 'selected' : ''}>${t('sortHigh')}</option></select></div>
  <div id="res">${results(c)}</div>`,
  init() { if (c.focus) { const i = $('#q'); i && i.focus(); c.focus = 0; } }
});

/* ---- Product Detail (bug-fixed bulk unit pricing!) ---- */
P.product = c => {
  const p = findP(c.id);
  if (!p) return { title: '', body: '' };
  const sl = findS(p.seller);
  const on = S.wish.p.includes(p.id);
  const q = Math.max(1, Math.min(S.f.q || 1, p.stock || 1));
  const effPrice = uPrice(p, q);
  const isWs = p.ws && q >= p.ws[0];
  const seeded = p.id <= 22, mp = seeded ? pf(p, p.district) : 0;
  const rv = [0, 1, 2].slice(0, p.n ? 3 : 0);

  return {
    title: tr(p.name),
    large: false,
    right: `<button class="navbtn ib" data-a="wishP" data-id="${p.id}" aria-label="${t('wishlist')}" style="${on ? 'color:var(--red)' : ''}">${ic(on ? 'heartF' : 'heart', 23)}</button>`,
    body: `${p.photos && p.photos.length > 1 ? `<div class="gal">${p.photos.map(u => `<div class="art big ph" style="background-image:url(${u})"></div>`).join('')}</div>` : pArt(p, 'big')}
    <div><h1 style="font-size:26px;line-height:1.2;letter-spacing:-.35px">${pN(p)}</h1>
      <div style="display:flex;gap:8px;align-items:center;margin-top:6px;flex-wrap:wrap">${stars(p.rating)}<span class="pm" style="font-size:14px">(${p.n} ${t('reviews').toLowerCase()})</span>${pill(cN(p.cat), 'info')}${p.grade ? pill(t('pf_grade') + ' ' + p.grade, 'ok') : ''}</div>
      <div style="margin-top:10px;display:flex;align-items:baseline;gap:6px;flex-wrap:wrap"><b id="pd-price" style="font-size:30px;letter-spacing:-.5px">${lkr(effPrice)}</b><span style="color:var(--fg2)">/ ${uN(p.unit)}</span><span id="pd-ws" ${isWs ? '' : 'hidden'}>${pill(t('wsSavings'), 'ok')}</span></div>
      ${p.ws ? `<div class="pm" style="margin-top:4px;font-size:13.5px;color:var(--ok)">${ic('box', 14)} ${t('wsLine').replace('{q}', p.ws[0]).replace('{u}', uN(p.unit))} <b>${lkr(p.ws[1])}</b>/${uN(p.unit)}</div>` : ''}
      ${seeded ? `<div class="pm" style="margin-top:4px;font-size:13.5px">${ic('chart', 14)} ${t('marketHere')} ${dN(p.district)}: <b style="color:var(--fg)">${lkr(mp)}</b> · ${t('src_' + pSrc(p, p.district))}</div>` : ''}
    </div>
    <div class="card" style="display:flex;align-items:center;gap:12px"><div style="flex:1"><b>${t('quantity')}</b><div class="pm" style="font-size:13.5px">${p.stock > 0 ? `${p.stock.toLocaleString('en-US')} ${uN(p.unit)} ${t('inStock')}` : `<span style="color:var(--red);font-weight:600">${t('soldOut')}</span>`}${p.stock > 0 && p.stock < 25 ? ` · <span style="color:var(--warn)">${t('lowStock')}</span>` : ''}</div></div><div class="stepper"><button data-a="qty" data-n="-1" aria-label="-">${ic('minus', 18)}</button><input class="step-in" type="number" inputmode="numeric" min="1" max="${p.stock || 1}" value="${q}" data-on="qtyIn" data-id="${p.id}" onfocus="this.select()" aria-label="${t('quantity')}" ${p.stock <= 0 ? 'disabled' : ''}><button data-a="qty" data-n="1" aria-label="+">${ic('plus', 18)}</button></div></div>
    <div class="btns"><button class="btn gray" data-a="startChat" data-sid="${p.seller}" data-pid="${p.id}">${ic('chat', 20)}${t('chat')}</button><button id="pd-add" class="btn" data-a="addCartQ" data-id="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>${p.stock <= 0 ? t('soldOut') : `${ic('cart', 20)}${t('addCart')} · ${lkr(effPrice * q)}`}</button></div>
    ${grp([row({ h: `<span style="display:flex;align-items:center;gap:6px">${sN(sl)}${sl.v ? `<span style="color:var(--ok);display:flex">${ic('shield', 16)}</span>` : ''}</span>`, s: `${dN(sl.district)} · ${sl.v ? t('verified') : t('unverified')}`, r: stars(sl.r), a: 'go', d: `data-p="seller" data-id="${sl.id}"` })])}
    ${grp([row({ i: 'pin', c: '#ff9500', h: t('location'), r: dN(p.district) + (p.town ? ', ' + esc(p.town) : ''), chev: false }), row({ i: 'box', c: '#007aff', h: t('unit'), r: uN(p.unit), chev: false }), row({ i: 'box', c: '#34c759', h: t('bulk'), s: t('bulkSub'), a: 'bulkSheet', d: `data-id="${p.id}"` })])}
    ${p.desc ? `<div class="card"><p>${esc(p.desc)}</p></div>` : ''}
    ${p.n ? `<section>${sech(t('reviews'))}${grp(rv.map(i => row({ h: `<b style="font-size:15px">${REVNAMES[i]}</b> <span style="color:#ff9f0a">★★★★★</span>`, s: tr(REVIEWS[i]), chev: false })))}</section>` : ''}
    <button class="btn gray" data-a="reportSheet" data-id="${p.id}" style="height:44px;font-size:15px;color:var(--fg2)">${ic('flag', 18)}${t('reportListing')}</button>`
  };
};
A.qty = d => { const p = findP(topP().id); S.f.q = Math.max(1, Math.min(p.stock, (S.f.q || 1) + +d.n)); refresh(); };
I.qtyIn = (el, ev) => {
  const p = findP(el.dataset.id);
  if (!p) return;
  const raw = String(el.value).replace(/\D/g, '');
  if (!raw) {
    if (ev.type === 'change') { el.value = 1; S.f.q = 1; }
    else return;
  }
  const n = Math.max(1, Math.min(p.stock || 1, parseInt(raw, 10) || 1));
  if (ev.type === 'change' || (+raw > (p.stock || 1))) el.value = n;
  S.f.q = n;
  const eff = uPrice(p, n);
  const pr = $('#pd-price'); if (pr) pr.textContent = lkr(eff);
  const ws = $('#pd-ws'); if (ws) ws.hidden = !(p.ws && n >= p.ws[0]);
  const btn = $('#pd-add'); if (btn) btn.innerHTML = `${ic('cart', 20)}${t('addCart')} · ${lkr(eff * n)}`;
};
A.addCartQ = d => {
  const p = findP(d.id);
  const q = Math.max(1, Math.min(p ? p.stock : 1, +(S.f.q || 1)));
  addToCart(+d.id, q);
  S.f.q = 1;
  refresh();
};
A.startChat = d => {
  let c = S.chats.find(x => x.sid === d.sid);
  if (!c) { c = { id: 'c' + S.nextId++, sid: d.sid, unread: 0, msgs: [] }; S.chats.unshift(c); }
  let ask = false;
  if (d.pid) {
    const lm = c.msgs.filter(m => m.pid).pop();
    if (!lm || lm.pid != d.pid || c.msgs[c.msgs.length - 1] !== lm) {
      c.msgs.push({ me: 1, pid: +d.pid, ts: Date.now() });
      ask = true;
    }
  }
  S.tab = 'more';
  S.stacks.more = [{ p: 'more' }, { p: 'messages' }, { p: 'chat', id: c.id }];
  S.f = {};
  render('push');
  if (ask) autoReply(c.id);
};
A.reportSheet = d => {
  S.f.rr = '';
  sheet(() => shead(t('reportListing')) + `<div class="sbody">${grp(['rep1', 'rep2', 'rep3', 'rep4'].map(k => radioRow(t(k), '', S.f.rr === k, 'setfs', 'data-k="rr" data-v="' + k + '"')))}<button class="btn" data-a="sendReport" ${S.f.rr ? '' : 'disabled'}>${t('submit')}</button></div>`);
};
A.sendReport = () => { sheetClose(); toast(t('reportSent')); };
A.bulkSheet = d => {
  const p = findP(d.id);
  S.f.bq = S.f.bq || 100;
  sheet(() => {
    const q = +S.f.bq || 0;
    const offs = [[p.seller, 1], ['s6', 0.96], ['s8', 0.93]].map(([sid, m]) => ({ s: findS(sid), m, unit: Math.round(p.price * m) }));
    const uniq = offs.filter((o, i) => offs.findIndex(x => x.s.id === o.s.id) === i);
    const ok = q >= 50;
    return shead(t('bulk')) + `<div class="sbody"><div class="card" style="display:flex;gap:12px;align-items:center">${pPhoto(p) ? `<img class="mini-ph" src="${esc(pPhoto(p))}" alt="${pN(p)}">` : `<div style="font-size:34px">${p.emoji}</div>`}<div><b>${pN(p)}</b><div class="pm">${t('listPrice')} ${lkr(p.price)}/${uN(p.unit)}</div></div></div>${fld(t('bulkQty') + ' (' + uN(p.unit) + ')', `<input class="in" id="bq" type="number" inputmode="numeric" min="1" value="${esc(S.f.bq)}" data-f="bq" data-on="bq">`)}${ok ? `<div><div class="ftr" style="padding:0 0 6px">${t('supplierOffers')}</div>${grp(uniq.map(o => row({ h: sN(o.s), s: `${dN(o.s.district)} · ${lkr(o.unit * q)}`, r: `<b style="color:var(--fg)">${lkr(o.unit)}</b>/${uN(p.unit)}`, a: 'bulkPick', d: `data-sid="${o.s.id}" data-u="${o.unit}" data-id="${p.id}"` })))}</div><p class="ftr">${t('bulkNote')}</p>` : `<p class="ftr">${t('bulkMin')}</p>`}</div>`;
  });
};
I.bq = () => {
  const el = $('#bq');
  const pos = el ? el.selectionStart : 0;
  reSheet();
  const n = $('#bq');
  if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} }
};
A.bulkPick = d => {
  const p = findP(d.id);
  sheet(() => {
    const q = +S.f.bq || 0;
    return shead(t('negotiate')) + `<div class="sbody"><div class="card"><div class="kv"><span>${t('supplier')}</span><b>${sN(findS(d.sid))}</b></div><div class="kv"><span>${t('offer')}</span><b>${lkr(d.u)}/${uN(p.unit)}</b></div><div class="kv tot"><span>${t('total')}</span><b>${lkr(d.u * q)}</b></div></div>${fld(t('counterOffer') + ' (LKR/' + uN(p.unit) + ')', `<input class="in" data-f="ctr" type="number" inputmode="numeric" value="${esc(S.f.ctr ?? Math.round(d.u * 0.95))}">`)}<div class="btns"><button class="btn gray" data-a="bulkSend" data-mode="counter" data-sid="${d.sid}" data-id="${d.id}">${t('sendCounter')}</button><button class="btn" data-a="bulkSend" data-mode="accept" data-sid="${d.sid}" data-id="${d.id}" data-u="${d.u}">${t('acceptOffer')}</button></div></div>`;
  });
};
A.bulkSend = d => {
  const p = findP(d.id);
  if (d.mode === 'accept') {
    if (!isMarketLive(p)) { sheetClose(); toast(t('soldOut'), 'info'); return; }
    const q = +S.f.bq || 0;
    if (q > 0) {
      const c = S.cart.find(x => x.id == p.id);
      const qq = Math.min(p.stock, q);
      c ? c.q = qq : S.cart.push({ id: p.id, q: qq });
      drawTabs();
      saveState();
    }
    sheetClose();
    toast(t('bulkAdded'), 'cart');
  } else {
    sheetClose();
    notify('box', '#34c759', [t('counterSent'), t('counterSent'), t('counterSent')]);
    toast(t('counterSent'), 'send');
  }
};

/* ---- Seller Profile ---- */
P.seller = c => {
  const s = findS(c.id), L = S.products.filter(p => p.seller === s.id && isMarketLive(p));
  return {
    title: s.name,
    large: false,
    body: `<div class="card" style="display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center"><div class="avatar lg">${esc(s.name[0])}</div><h2 style="font-size:22px">${esc(s.name)}</h2><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">${s.v ? pill(ic('shield', 13) + t('verified'), 'ok') : pill(t('unverified'), 'warn')}${pill(dN(s.district), 'info')}</div><div class="pm" style="font-size:14px">${stars(s.r)} · ${t('since')} ${s.since}</div><div style="width:100%" class="btns"><button class="btn gray" data-a="startChat" data-sid="${s.id}">${ic('chat', 20)}${t('chat')}</button><a class="btn" href="https://wa.me/${s.ph.replace(/\D/g, '')}" target="_blank" rel="noopener" style="text-decoration:none">${ic('phone', 20)}WhatsApp</a></div><div class="pm" style="font-size:13.5px">${t('phone')}: <b style="color:var(--fg);user-select:all">${esc(s.ph)}</b></div></div><section>${sech(t('listings') + ' (' + L.length + ')')}${L.length ? `<div class="grid">${L.map(prodCard).join('')}</div>` : `<p class="ftr">${t('noListings')}</p>`}</section>`
  };
};

/* ---- Cart ---- */
P.cart = () => {
  const items = S.cart.map(c => {
    const p = findP(c.id);
    if (!p || !isMarketLive(p)) return null;
    if (c.q > p.stock) c.q = p.stock;
    return { c, p };
  }).filter(Boolean);
  S.cart = items.map(x => x.c);
  if (!items.length) return { title: t('nav_cart'), body: empty('cart', t('cartEmpty'), t('cartEmptySub'), `<button class="btn sm" data-a="tab" data-k="market" style="margin-top:8px">${t('browse')}</button>`), right: `<button class="navbtn" data-a="go" data-p="orders">${t('orders')}</button>` };
  const by = {};
  items.forEach(x => (by[x.p.seller] = by[x.p.seller] || []).push(x));
  return {
    title: t('nav_cart'),
    right: `<button class="navbtn" data-a="go" data-p="orders">${t('orders')}</button>`,
    body: `${Object.keys(by).map(sid => `<section><div class="ftr" style="padding:0 4px 6px;display:flex;gap:6px;align-items:center">${ic('bag', 14)}${sN(findS(sid))}</div>${grp(by[sid].map(({ c, p }) => `<div class="row" style="align-items:center"><div style="width:56px;flex:none">${pArt(p, '')}</div><div class="rt"><div class="r1" style="font-size:16px;font-weight:600">${pN(p)}</div><div class="r2" id="cu-${p.id}">${lkr(uPrice(p, c.q))}/${uN(p.unit)}${p.ws && c.q >= p.ws[0] ? ` <span class="pill ok" style="font-size:11px;padding:0 6px">${t('wholesale')}</span>` : p.ws ? ` · <span style="color:var(--ok)">${t('wsHint').replace('{q}', p.ws[0])}</span>` : ''}</div></div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px"><b id="cl-${p.id}">${lkr(uPrice(p, c.q) * c.q)}</b><div class="stepper"><button data-a="cq" data-id="${p.id}" data-n="-1" aria-label="-">${ic(c.q === 1 ? 'trash' : 'minus', 16)}</button><input class="step-in" type="number" inputmode="numeric" min="0" max="${p.stock}" value="${c.q}" data-on="cqIn" data-id="${p.id}" onfocus="this.select()" aria-label="${t('quantity')}"><button data-a="cq" data-id="${p.id}" data-n="1" aria-label="+">${ic('plus', 16)}</button></div></div></div>`))}</section>`).join('')}
    <div class="card"><div class="kv"><span>${t('subtotal')}</span><b id="cart-sub">${lkr(cartSub())}</b></div><div class="kv"><span>${t('delivery')}</span><span style="color:var(--fg2)">${t('atCheckout')}</span></div><div class="kv tot"><span>${t('total')}</span><b id="cart-tot">${lkr(cartSub())}</b></div></div>
    <button id="cart-co" class="btn" data-a="toCheckout">${t('checkout')} · ${lkr(cartSub())}</button>`
  };
};
A.cq = d => {
  const i = S.cart.findIndex(c => c.id == d.id), p = findP(d.id);
  if (i < 0) return;
  haptic(6);
  S.cart[i].q += +d.n;
  if (S.cart[i].q <= 0) S.cart.splice(i, 1);
  else if (S.cart[i].q > p.stock) S.cart[i].q = p.stock;
  drawTabs();
  refresh();
};
I.cqIn = (el, ev) => {
  const id = +el.dataset.id;
  const i = S.cart.findIndex(c => c.id == id);
  const p = findP(id);
  if (i < 0 || !p) return;
  const raw = String(el.value).replace(/\D/g, '');
  if (!raw) {
    if (ev.type === 'change') { el.value = S.cart[i].q; }
    return;
  }
  const parsed = parseInt(raw, 10) || 0;
  if (ev.type === 'change' && parsed <= 0) {
    S.cart.splice(i, 1);
    drawTabs();
    refresh();
    return;
  }
  if (parsed <= 0) return;
  const q = Math.min(p.stock, parsed);
  if (parsed > p.stock) { el.value = q; toast(`${p.stock} ${uN(p.unit)} ${t('inStock')}`, 'info'); }
  else if (ev.type === 'change') { el.value = q; }
  S.cart[i].q = q;
  const unit = uPrice(p, q);
  const cu = $(`#cu-${p.id}`);
  if (cu) cu.innerHTML = `${lkr(unit)}/${uN(p.unit)}${p.ws && q >= p.ws[0] ? ` <span class="pill ok" style="font-size:11px;padding:0 6px">${t('wholesale')}</span>` : p.ws ? ` · <span style="color:var(--ok)">${t('wsHint').replace('{q}', p.ws[0])}</span>` : ''}`;
  const cl = $(`#cl-${p.id}`); if (cl) cl.textContent = lkr(unit * q);
  const sub = cartSub();
  const cs = $('#cart-sub'); if (cs) cs.textContent = lkr(sub);
  const ct = $('#cart-tot'); if (ct) ct.textContent = lkr(sub);
  const co = $('#cart-co'); if (co) co.textContent = `${t('checkout')} · ${lkr(sub)}`;
  const stepMinus = el.previousElementSibling;
  if (stepMinus) stepMinus.innerHTML = ic(q === 1 ? 'trash' : 'minus', 16);
  drawTabs();
  saveState();
};
A.toCheckout = () => {
  const def = getDefaultAddr();
  S.co = {
    addrId: def ? def.id : '',
    district: def ? def.district : S.district,
    town: def ? def.city : '',
    notes: '',
    method: 'delivery',
    veh: 'three',
    group: false,
    pay: 'cod'
  };
  go('checkout');
};

/* ---- Checkout ---- */
const coAddr = () => findAddr(S.co.addrId) || getDefaultAddr();
const coKm = () => {
  const a = coAddr();
  const targetDist = (a && a.district) || S.co.district;
  const ds = [...new Set(S.cart.map(c => findS(findP(c.id).seller).district))];
  return Math.max(...ds.map(d => km(d, targetDist)));
};
P.checkout = () => {
  const co = S.co, a = coAddr();
  if (a) { co.addrId = a.id; co.district = a.district; co.town = a.city; }
  const k = coKm(), sub = cartSub(), del = co.method === 'delivery', fare = del ? fareOf(co.veh, k, co.group) : 0, fee = del ? 50 : 0;
  const addrSection = a
    ? `<div class="card tap addr-sel" data-a="pickShipAddr" role="button" tabindex="0" style="display:flex;gap:10px;align-items:flex-start">
        <span class="ibox" style="background:var(--accent);margin-top:2px">${ic('pin', 17)}</span>
        <div style="flex:1;min-width:0">${addrCardInner(a, false)}</div>
        <span style="color:var(--accent);font-size:14px;font-weight:600;flex:none;align-self:center">${t('change')}</span>
      </div>`
    : `<div class="card tap" data-a="newAddr" data-from="co" role="button" tabindex="0" style="display:flex;align-items:center;gap:12px;border:1.5px dashed var(--accent)">
        <span class="ibox" style="background:var(--accent-soft);color:var(--accent)">${ic('plus', 19)}</span>
        <div style="flex:1;min-width:0"><b style="color:var(--accent)">${t('addNewAddr')}</b><div class="r2">${t('noAddrsSub')}</div></div>
        <span class="chev">${ic('chevR', 16)}</span>
      </div>`;
  return {
    title: t('checkout'),
    large: false,
    body: `<section><div class="ftr" style="padding:0 4px 6px">${t('deliveryMethod')}</div>${seg([['delivery', t('delivery')], ['pickup', t('pickup')]], co.method, 'co_method', 'coSet')}</section>
    ${del ? `<section><div class="ftr" style="padding:0 4px 6px">${t('deliverTo')}</div>${addrSection}<textarea class="in" style="margin-top:10px" data-on="coNotes" placeholder="${t('deliveryNotes')}">${esc(co.notes)}</textarea></section>
    <section><div class="ftr" style="padding:0 4px 6px">${t('vehicle')} · ~${k} km</div>${grp(Object.keys(VEH).map(v => radioRow(`${VEH[v].i} ${tr(VEH[v].n)}`, `${t('upTo')} ${VEH[v].cap}`, co.veh === v, 'coSet', `data-k="veh" data-v="${v}"`, `<b style="color:var(--fg)">${lkr(fareOf(v, k, co.group))}</b>`)))}<div style="height:10px"></div>${grp([switchRow(`${t('groupTransport')}<div class="r2">${t('groupTransportSub')}</div>`, co.group, 'coToggle', 'data-k="group"')])}<p class="ftr">${t('fareNote')}</p></section>` : `<div class="infobox">${ic('pin', 20)}<div>${t('pickupNote')}: <b>${[...new Set(S.cart.map(c => dN(findS(findP(c.id).seller).district)))].join(', ')}</b></div></div>`}
    <section><div class="ftr" style="padding:0 4px 6px">${t('payment')}</div>${grp([
      radioRow(t('walletTitle'), `${t('available')}: ${lkr(walletBalance())}${walletBalance() < (sub + fare + fee) ? ' · <span style="color:var(--red);font-weight:600">' + t('wInsufficient') + '</span>' : ''}`, co.pay === 'wallet', 'coSet', 'data-k="pay" data-v="wallet"'),
      radioRow(t('cod'), t('codSub'), co.pay === 'cod', 'coSet', 'data-k="pay" data-v="cod"'),
      radioRow(t('online'), t('onlineSub'), co.pay === 'online', 'coSet', 'data-k="pay" data-v="online"')
    ])}${co.pay === 'wallet' && walletBalance() < (sub + fare + fee) ? `<button class="btn tint sm" style="margin-top:8px" data-a="wGoTopup">${ic('plus', 16)}${t('wTopup')}</button>` : ''}</section>
    <div class="card"><div class="kv"><span>${t('subtotal')}</span><b>${lkr(sub)}</b></div>${del ? `<div class="kv"><span>${t('transport')}${co.group ? ' (−30%)' : ''}</span><b>${lkr(fare)}</b></div><div class="kv"><span>${t('serviceFee')}</span><b>${lkr(fee)}</b></div>` : ''}<div class="kv tot"><span>${t('total')}</span><b>${lkr(sub + fare + fee)}</b></div></div>
    <button class="btn" data-a="placeOrder">${t('placeOrder')}</button>`
  };
};
A.coSet = d => { const m = d.k === 'co_method' ? 'method' : d.k; S.co[m] = d.v; refresh(); };
A.coToggle = d => { S.co[d.k] = !S.co[d.k]; refresh(); };
I.coDist = el => { S.co.district = el.value; refresh(); };
I.coTown = el => { S.co.town = el.value; S.f.err = 0; };
I.coNotes = el => { S.co.notes = el.value; };
A.placeOrder = () => {
  const co = S.co;
  if (!S.cart.length) return;
  const a = coAddr();
  if (co.method === 'delivery' && !a && !String(co.town || '').trim()) {
    toast(t('needAddr'), 'info');
    return;
  }
  haptic(14);
  const items = S.cart.map(c => { const p = findP(c.id); return { id: p.id, name: p.name, e: p.emoji, price: uPrice(p, c.q), q: c.q, unit: p.unit, seller: p.seller }; });
  const sub = cartSub(), del = co.method === 'delivery', k = del ? coKm() : 0, fare = del ? fareOf(co.veh, k, co.group) : 0, fee = del ? 50 : 0;
  const total = sub + fare + fee;
  const orderId = 'ZF-' + (24000 + S.nextId++);
  if (co.pay === 'wallet') {
    const tx = walletDebit(total, 'order', ['Market purchase', 'වෙළඳපොළ මිලදී ගැනීම', 'சந்தை கொள்முதல்'], orderId, 'wallet', `${items.length} ${t('orders').toLowerCase()}`);
    if (!tx) {
      toast(t('wInsufficient'), 'info');
      return;
    }
  }
  const from = findS(items[0].seller).district;
  const o = {
    id: orderId, items, sub, fare, fee, total, status: 0, ts: [Date.now()],
    method: co.method, veh: co.veh, group: co.group, pay: co.pay,
    district: a ? a.district : co.district,
    town: a ? a.city : co.town,
    shipAddr: a ? { ...a } : null,
    notes: co.notes, km: k, from, cancelled: 0, returned: 0, paid: co.pay === 'online' || co.pay === 'wallet'
  };
  const soldOutNames = [];
  items.forEach(i => {
    const p = findP(i.id);
    if (!p) return;
    const res = setProductStock(p, p.stock - i.q);
    if (res.becameSoldOut) soldOutNames.push(tr(p.name));
  });
  S.orders.unshift(o);
  S.cart = [];
  notify('bag', '#34c759', [`Order ${o.id} placed`, `${o.id} ඇණවුම තබා ඇත`, `ஆர்டர் ${o.id} பதிவு செய்யப்பட்டது`]);
  if (soldOutNames.length) {
    const listTxt = soldOutNames.join(', ');
    notify('box', '#ff3b30', [`${listTxt}: sold out & removed from market`, `${listTxt}: විකිණී අවසන් · වෙළඳපොළෙන් ඉවත් කළා`, `${listTxt}: விற்றுத் தீர்ந்தது · சந்தையிலிருந்து நீக்கப்பட்டது`]);
  }
  S.stacks.cart = [{ p: 'cart' }, { p: 'order', id: o.id }];
  S.f = {};
  render('push');
  toast(soldOutNames.length ? `${t('orderPlaced')} · ${t('soldOutRemoved')}` : t('orderPlaced'));
  setTimeout(() => {
    if (o.status === 0 && !o.cancelled) {
      o.status = 1; o.ts[1] = Date.now();
      notify('check', '#34c759', [`${o.id} confirmed by seller`, `${o.id} විකුණුම්කරු තහවුරු කළා`, `${o.id} விற்பனையாளர் உறுதிசெய்தார்`]);
      if (topP().p === 'order' && topP().id === o.id) refresh();
    }
  }, 4500);
};

/* ---- Orders ---- */
const STC = ['warn', 'info', 'info', 'info', 'ok'];
P.orders = () => {
  const f = S.f.t || 'active';
  const L = S.orders.filter(o => f === 'active' ? !o.cancelled && o.status < 4 : f === 'done' ? o.status === 4 && !o.cancelled : o.cancelled);
  return {
    title: t('myOrders'),
    body: `${seg([['active', t('active')], ['done', t('completed')], ['cx', t('cancelled')]], f, 't')}${L.length ? grp(L.map(o => row({ h: `<b>${o.id}</b>`, s: `${o.items.map(i => esc(tr(i.name))).slice(0, 2).join(', ')}${o.items.length > 2 ? ' +' + (o.items.length - 2) : ''}<br>${lkr(o.total)} · ${new Date(o.ts[0]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`, r: pill(o.cancelled ? t('cancelled') : t('st' + o.status), o.cancelled ? 'red' : STC[o.status]), a: 'go', d: `data-p="order" data-id="${o.id}"` }))) : empty('list', t('noOrders'), t('noOrdersSub'))}`
  };
};
P.order = c => {
  const o = S.orders.find(x => x.id === c.id);
  if (!o) return { title: '', body: '' };
  const steps = [0, 1, 2, 3, 4], prog = o.status < 3 ? 0.04 : o.status === 3 ? 0.6 : 1;
  const drv = { n: 'Nimal Perera', pl: 'WP KB-4821', ph: '+94 71 555 0198' };
  return {
    title: o.id,
    large: false,
    body: `<div style="display:flex;justify-content:space-between;align-items:center"><div><h1 style="font-size:26px">${t('orderStatus')}</h1><div class="pm" style="font-size:14px">${new Date(o.ts[0]).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div></div>${pill(o.cancelled ? t('cancelled') : o.returned ? t('returned') : t('st' + o.status), o.cancelled ? 'red' : STC[o.status])}</div>
    ${o.cancelled ? `<div class="warnbox">${ic('info', 20)}<div>${t('orderCancelled')}</div></div>` : `<div class="card"><div class="tl">${steps.map(i => `<div class="tli ${o.status > i ? 'done' : o.status === i ? 'cur done' : ''}"><span class="tld">${o.status >= i ? ic('check', 13) : ''}</span><div><b>${t('st' + i)}</b><small>${o.ts[i] ? new Date(o.ts[i]).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : t('stSub' + i)}</small></div></div>`).join('')}</div></div>`}
    ${o.method === 'delivery' && o.shipAddr ? `<div class="card"><div class="ftr" style="padding:0 0 6px">${t('deliverTo')}</div>${addrCardInner(o.shipAddr, false)}</div>` : ''}
    ${o.method === 'delivery' && !o.cancelled ? `<div class="card"><div style="display:flex;justify-content:space-between;font-size:14px;color:var(--fg2)"><span>${dN(o.from)}</span><span>${dN(o.district)}${o.town ? ' · ' + esc(o.town) : ''}</span></div><div class="route"><div class="ln"><i style="width:${prog * 100}%"></i></div><span class="pt" style="left:0"></span><span class="pt" style="right:0;border-color:var(--fg3)"></span><span class="tk" style="left:calc(${prog * 100}% * .92 + 4%)">${ic('truck', 22)}</span></div><div class="pm" style="justify-content:center;font-size:13.5px">${o.km} km · ${tr(VEH[o.veh].n)}${o.group ? ' · ' + t('shared') : ''}</div>${o.status >= 3 ? `<div style="margin-top:10px">${grp([row({ i: 'user', c: '#007aff', h: drv.n, s: drv.pl, r: `<span style="font-size:13.5px;user-select:all">${drv.ph}</span>`, chev: false })])}</div>` : ''}</div>` : o.method === 'pickup' && !o.cancelled ? `<div class="infobox">${ic('pin', 20)}<div>${t('pickupNote')}: <b>${dN(o.from)}</b></div></div>` : ''}
    ${grp(o.items.map(i => row({ h: `${i.e} ${esc(tr(i.name))}`, s: `${i.q} × ${lkr(i.price)}/${uN(i.unit)}`, r: `<b style="color:var(--fg)">${lkr(i.price * i.q)}</b>`, chev: false })))}
    <div class="card"><div class="kv"><span>${t('subtotal')}</span><b>${lkr(o.sub)}</b></div>${o.method === 'delivery' ? `<div class="kv"><span>${t('transport')}</span><b>${lkr(o.fare)}</b></div><div class="kv"><span>${t('serviceFee')}</span><b>${lkr(o.fee)}</b></div>` : ''}<div class="kv tot"><span>${t('total')}</span><b>${lkr(o.total)}</b></div><div class="kv"><span>${t('payment')}</span><span>${o.pay === 'wallet' ? pill(t('walletTitle'), 'ok') + ' ' : ''}${o.paid ? pill(t('paid'), 'ok') : pill(t('payOnDelivery'), 'warn')}</span></div></div>
    ${o.status === 4 && !o.cancelled && !o.rated ? `<div class="card" style="text-align:center"><b>${t('rateSeller')}</b><div style="display:flex;justify-content:center;gap:6px;margin-top:8px">${[1, 2, 3, 4, 5].map(n => `<button data-a="rate" data-id="${o.id}" data-n="${n}" aria-label="${n}" style="color:#ff9f0a">${ic('star', 34)}</button>`).join('')}</div></div>` : ''}
    <div style="display:flex;flex-direction:column;gap:10px">
    ${!o.cancelled && o.status < 2 ? `<button class="btn red" data-a="cancelOrder" data-id="${o.id}">${t('cancelOrder')}</button>` : ''}
    ${o.status === 4 && !o.returned && !o.cancelled ? `<button class="btn gray" data-a="returnOrder" data-id="${o.id}">${t('requestReturn')}</button>` : ''}
    ${o.status >= 1 ? `<button class="btn gray" data-a="disputeOrder" data-id="${o.id}">${ic('flag', 18)}${t('reportIssue')}</button>` : ''}
    ${!o.cancelled && o.status < 4 ? `<button class="btn tint" data-a="advance" data-id="${o.id}">${t('simNext')} <span class="demo">${t('demo')}</span></button>` : ''}</div>`
  };
};
A.advance = d => {
  const o = S.orders.find(x => x.id === d.id);
  if (o.status < 4) {
    o.status++; o.ts[o.status] = Date.now();
    if (o.status === 4) o.paid = true;
    notify('truck', '#007aff', [`${o.id}: ${t('st' + o.status)}`, `${o.id}: ${t('st' + o.status)}`, `${o.id}: ${t('st' + o.status)}`]);
  }
  refresh();
};
A.cancelOrder = d => {
  actionSheet({
    title: t('cancelOrder'),
    message: t('confirmCancelMsg'),
    actions: [{
      label: t('cancelOrder'),
      destructive: true,
      run: () => {
        const o = S.orders.find(x => x.id === d.id);
        if (!o) return;
        o.cancelled = 1;
        o.items.forEach(i => { const p = findP(i.id); if (p) setProductStock(p, p.stock + i.q); });
        let refunded = false;
        if (o.pay === 'wallet' && o.paid) {
          walletCredit(o.total, 'refund', ['Order refund', 'ඇණවුම් ආපසු ගෙවීම', 'ஆர்டர் பணம் திரும்ப'], o.id, 'wallet', '');
          notify('wallet', '#30b0c7', [`${lkr(o.total)} refunded for ${o.id}`, `${o.id} සඳහා ${lkr(o.total)} ආපසු ගෙවන ලදී`, `${o.id} க்காக ${lkr(o.total)} திரும்பப் பெறப்பட்டது`]);
          refunded = true;
        }
        refresh();
        toast(refunded ? `${t('orderCancelled')} · ${t('wRefunded')}` : t('orderCancelled'), refunded ? 'wallet' : 'info');
      }
    }]
  });
};
A.returnOrder = d => { const o = S.orders.find(x => x.id === d.id); o.returned = 1; refresh(); toast(t('returnSent')); };
A.disputeOrder = () => {
  sheet(() => shead(t('reportIssue')) + `<div class="sbody">${grp(['iss1', 'iss2', 'iss3', 'iss4'].map(k => radioRow(t(k), '', S.f.iss === k, 'setfs', 'data-k="iss" data-v="' + k + '"')))}<textarea class="in" data-f="issn" placeholder="${t('details')}">${esc(S.f.issn || '')}</textarea><button class="btn" data-a="sendDispute" ${S.f.iss ? '' : 'disabled'}>${t('submit')}</button></div>`);
};
A.sendDispute = () => { sheetClose(); toast(t('disputeSent')); };
A.rate = d => { const o = S.orders.find(x => x.id === d.id); o.rated = +d.n; refresh(); toast(t('thanksReview')); };

/* ---- Wishlist ---- */
P.wish = () => {
  const ps = S.wish.p.map(findP).filter(Boolean), es = S.wish.e.map(findE).filter(Boolean);
  return { title: t('wishlist'), body: ps.length || es.length ? `${ps.length ? `<div class="grid">${ps.map(prodCard).join('')}</div>` : ''}${es.map(eqCard).join('')}` : empty('heart', t('wishEmpty'), t('wishEmptySub')) };
};

/* ---- Equipment ---- */
function eqFilter(c) {
  const m = c.mode || 'all', q = norm(c.q || '');
  let L = S.equip.filter(e => e.avail !== false || e.owner !== 'me');
  if (m === 'buy') L = L.filter(e => e.sale);
  if (m === 'rent') L = L.filter(e => e.rent);
  if (c.cat && c.cat !== 'all') L = L.filter(e => e.cat === c.cat);
  if (c.dist && c.dist !== 'all') L = L.filter(e => e.district === c.dist);
  if (q) L = L.filter(e => (tr(e.name) + e.brand + e.model).toLowerCase().includes(q));
  return L;
}
function updateEquipList(c) {
  const L = eqFilter(c);
  const res = $('#eres');
  if (res) res.innerHTML = L.length ? L.map(eqCard).join('') : empty('tractor', t('noResults'), t('noResultsSub'));
  const cnt = $('#ecount');
  if (cnt) cnt.textContent = `${L.length} ${t('results')}`;
}
P.equip = c => {
  const m = c.mode || 'all';
  const L = eqFilter(c);
  return {
    title: t('nav_equip'),
    ptr: true,
    right: `<button class="navbtn ib" data-a="go" data-p="bookings" aria-label="${t('myBookings')}">${ic('cal', 22)}</button>`,
    body: `<div class="search sticky">${ic('search', 18)}<input data-on="qe" value="${esc(c.q || '')}" placeholder="${t('searchEq')}" aria-label="${t('searchEq')}"><button id="qeclr" class="s-clear" data-a="clearQE" aria-label="${t('clear')}" ${c.q ? '' : 'hidden'}>${ic('close', 13)}</button></div>
    ${seg([['all', t('all')], ['buy', t('buy')], ['rent', t('rent')]], m, 'mode', 'setp')}
    ${chips([['all', t('all')], ...ECATS.map(x => [x.id, tr(x.n)])], c.cat || 'all', 'cat', 'setp')}
    <div class="frow"><button class="chip sm" data-a="pickDistFilter">${ic('pin', 14)} ${c.dist && c.dist !== 'all' ? dN(c.dist) : t('allDistricts')}</button><span id="ecount" class="pm" style="font-size:14px">${L.length} ${t('results')}</span></div>
    <div id="eres" style="display:flex;flex-direction:column;gap:12px">${L.length ? L.map(eqCard).join('') : empty('tractor', t('noResults'), t('noResultsSub'))}</div>`
  };
};
I.qe = el => {
  const c = topP();
  c.q = el.value;
  const clr = $('#qeclr'); if (clr) clr.hidden = !el.value;
  updateEquipList(c);
};

const bookedSet = e => {
  const s = new Set();
  (e.bk || []).forEach(([a, b]) => { for (let i = a; i <= b; i++) s.add(iso(addDays(i))); });
  S.bookings.filter(b => b.eq === e.id && ['approved', 'confirmed', 'handed'].includes(b.st)).forEach(b => {
    for (let d = new Date(b.start + 'T00:00:00'); iso(d) <= b.end; d.setDate(d.getDate() + 1)) s.add(iso(d));
  });
  return s;
};
const dayDiff = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5) + 1;
function calHtml(e) {
  const off = S.f.cm || 0, base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + off);
  const y = base.getFullYear(), m = base.getMonth(), first = new Date(y, m, 1).getDay(), dim = new Date(y, m + 1, 0).getDate(), today = iso(new Date()), bk = bookedSet(e);
  let wd = '';
  for (let i = 0; i < 7; i++) {
    let l; try { l = new Date(2023, 0, 1 + i).toLocaleDateString(LOC(), { weekday: 'narrow' }); } catch (x) { l = 'SMTWTFS'[i]; }
    wd += `<span>${l}</span>`;
  }
  let cells = '';
  for (let i = 0; i < first; i++) cells += '<i></i>';
  for (let d = 1; d <= dim; d++) {
    const s = iso(new Date(y, m, d)), past = s < today, b = bk.has(s), inR = S.f.s && S.f.e ? (s >= S.f.s && s <= S.f.e) : s === S.f.s;
    cells += `<button class="day ${past ? 'past' : ''} ${b ? 'bk' : ''} ${inR ? 'sel' : ''} ${s === S.f.s ? 'st' : ''} ${s === S.f.e ? 'en' : ''}" ${past || b ? 'disabled' : ''} data-a="pickDay" data-d="${s}" aria-label="${s}">${d}</button>`;
  }
  let ml; try { ml = base.toLocaleDateString(LOC(), { month: 'long', year: 'numeric' }); } catch (x) { ml = y + '-' + (m + 1); }
  return `<div class="cal"><div class="calh"><button data-a="calNav" data-n="-1" ${off <= 0 ? 'disabled' : ''} aria-label="prev">${ic('chevL', 18)}</button><b>${ml}</b><button data-a="calNav" data-n="1" ${off >= 3 ? 'disabled' : ''} aria-label="next">${ic('chevR', 18)}</button></div><div class="cw">${wd}</div><div class="cg">${cells}</div><div class="cleg"><span><i class="lg bk"></i>${t('unavail')}</span><span><i class="lg"></i>${t('selected')}</span></div></div>`;
}
A.calNav = d => { S.f.cm = Math.max(0, Math.min(3, (S.f.cm || 0) + +d.n)); refresh(); };
A.pickDay = d => {
  const e = findE(topP().id), bk = bookedSet(e), s = d.d;
  if (!S.f.s || S.f.e) { S.f.s = s; S.f.e = null; }
  else if (s < S.f.s) { S.f.s = s; }
  else {
    for (let x = new Date(S.f.s + 'T00:00:00'); iso(x) <= s; x.setDate(x.getDate() + 1)) {
      if (bk.has(iso(x))) { toast(t('rangeBlocked'), 'info'); S.f.s = s; S.f.e = null; refresh(); return; }
    }
    S.f.e = s;
  }
  refresh();
};
P.eq = c => {
  const e = findE(c.id);
  if (!e) return { title: '', body: '' };
  const o = findS(e.owner), on = S.wish.e.includes(e.id), days = S.f.s ? dayDiff(S.f.s, S.f.e || S.f.s) : 0;
  return {
    title: tr(e.name),
    large: false,
    right: `<button class="navbtn ib" data-a="wishE" data-id="${e.id}" aria-label="${t('wishlist')}" style="${on ? 'color:var(--red)' : ''}">${ic(on ? 'heartF' : 'heart', 23)}</button>`,
    body: `${eArt(e, 'big')}
    <div><h1 style="font-size:25px;line-height:1.2;letter-spacing:-.3px">${eN(e)}</h1><div class="tags" style="margin-top:8px">${pill(t('cond_' + e.cond), 'info')}${e.sale ? pill(t('forSale'), 'warn') : ''}${e.rent ? pill(t('forRent'), 'ok') : ''}${e.operator ? pill(t('operator'), 'info') : ''}</div></div>
    ${grp([e.sale ? row({ i: 'tag', h: t('purchasePrice'), r: `<b style="color:var(--fg);font-size:18px">${lkr(e.sale)}</b>`, chev: false }) : '', ...(e.rent ? Object.entries(e.rent).map(([k, v]) => row({ i: 'clock', c: '#34c759', h: t('rate_' + k), r: `<b style="color:var(--fg);font-size:18px">${lkr(v)}</b> / ${uN(k)}`, chev: false })) : []), e.deposit ? row({ i: 'lock', c: '#ff9500', h: t('deposit'), r: lkr(e.deposit), chev: false }) : ''].filter(Boolean))}
    ${e.sale ? `<button class="btn gray" data-a="enquire" data-id="${e.id}">${ic('chat', 20)}${t('enquireBuy')}</button>` : ''}
    ${e.rent ? `<section>${sech(t('availability'))}${calHtml(e)}<div class="card" style="margin-top:10px">${S.f.s ? `<div class="kv"><span>${t('dates')}</span><b>${fmtD(S.f.s)}${S.f.e && S.f.e !== S.f.s ? ' → ' + fmtD(S.f.e) : ''}</b></div><div class="kv"><span>${t('duration')}</span><b>${days} ${uN('day')}</b></div>` : `<span class="pm" style="font-size:14px">${t('pickDates')}</span>`}</div><button class="btn" style="margin-top:10px" data-a="bookSheet" data-id="${e.id}" ${S.f.s ? '' : 'disabled'}>${ic('cal', 20)}${t('requestBooking')}</button></section>` : ''}
    <section>${sech(t('specs'))}${grp([row({ i: 'info', c: '#8e8e93', h: t('brandModel'), r: `${esc(e.brand)} ${esc(e.model)}`, chev: false }), row({ i: 'cal', c: '#8e8e93', h: t('year'), r: e.year, chev: false }), ...e.specs.map(([k, v]) => row({ i: 'gear', c: '#8e8e93', h: t(k), r: esc(v), chev: false }))])}</section>
    ${grp([row({ h: `<span style="display:flex;align-items:center;gap:6px">${sN(o)}${o.v ? `<span style="color:var(--ok);display:flex">${ic('shield', 16)}</span>` : ''}</span>`, s: `${dN(e.district)}${e.town ? ', ' + esc(e.town) : ''} · ${o.v ? t('verified') : t('unverified')}`, r: stars(o.r), a: 'go', d: `data-p="seller" data-id="${o.id}"` })])}
    <div class="warnbox">${ic('info', 20)}<div>${t('rentalTerms')}</div></div>`
  };
};
A.enquire = d => {
  const e = findE(d.id);
  let c = S.chats.find(x => x.sid === e.owner);
  if (!c) { c = { id: 'c' + S.nextId++, sid: e.owner, unread: 0, msgs: [] }; S.chats.unshift(c); }
  c.msgs.push({ me: 1, eid: e.id, ts: Date.now() });
  c.msgs.push({ me: 1, tx: `${t('enquiryMsg')} ${tr(e.name)}`, ts: Date.now() });
  S.tab = 'more';
  S.stacks.more = [{ p: 'more' }, { p: 'messages' }, { p: 'chat', id: c.id }];
  S.f = {};
  render('push');
  autoReply(c.id);
};
function bkCalc() {
  const e = findE(topP().id), f = S.f, days = dayDiff(f.s, f.e || f.s), rk = (f.rk && e.rent[f.rk]) ? f.rk : defaultRentKey(e);
  let qty = rk === 'day' ? days : rk === 'week' ? Math.ceil(days / 7) : rk === 'acre' ? (+f.ac || 5) : (+f.hr || 4);
  const rent = e.rent[rk] * qty, op = f.op && e.operator ? 3000 * days : 0, dl = f.dl ? 3500 : 0;
  return { e, days, rk, qty, rent, op, dl, sum: rent + op + dl, dep: e.deposit || 0 };
}
A.bookSheet = d => {
  const eq = findE(d.id);
  S.f.rk = defaultRentKey(eq);
  S.f.agree = false;
  sheet(() => {
    const q = bkCalc(), e = q.e;
    return shead(t('requestBooking')) + `<div class="sbody"><div class="card"><b>${eN(e)}</b><div class="pm" style="font-size:14px">${fmtD(S.f.s)}${S.f.e && S.f.e !== S.f.s ? ' → ' + fmtD(S.f.e) : ''} · ${q.days} ${uN('day')}</div></div>${fld(t('rateType'), `<select class="in" data-on="rk">${Object.keys(e.rent).map(k => `<option value="${k}" ${q.rk === k ? 'selected' : ''}>${t('rate_' + k)} · ${lkr(e.rent[k])}/${uN(k)}</option>`).join('')}</select>`)}${q.rk === 'acre' ? fld(t('acres'), `<input class="in" type="number" inputmode="decimal" data-f="ac" data-on="bkq" value="${esc(S.f.ac || 5)}">`) : q.rk === 'hour' ? fld(t('hours'), `<input class="in" type="number" inputmode="decimal" data-f="hr" data-on="bkq" value="${esc(S.f.hr || 4)}">`) : ''}${grp([e.operator ? switchRow(`${t('withOperator')}<div class="r2">+ ${lkr(3000)}/${uN('day')}</div>`, S.f.op, 'bkToggle', 'data-k="op"') : '', switchRow(`${t('ownerDelivers')}<div class="r2">+ ${lkr(3500)}</div>`, S.f.dl, 'bkToggle', 'data-k="dl"')].filter(Boolean))}<div class="card" id="bkTot">${bkTot()}</div>${grp([switchRow(t('agreeTerms'), S.f.agree, 'bkToggle', 'data-k="agree"')])}<button class="btn" data-a="bkSubmit" ${S.f.agree ? '' : 'disabled'}>${t('sendRequest')}</button></div>`;
  }, { full: true });
};
const bkTot = () => {
  const q = bkCalc();
  return `<div class="kv"><span>${t('rental')} (${q.qty} × ${uN(q.rk)})</span><b>${lkr(q.rent)}</b></div>${q.op ? `<div class="kv"><span>${t('withOperator')}</span><b>${lkr(q.op)}</b></div>` : ''}${q.dl ? `<div class="kv"><span>${t('ownerDelivers')}</span><b>${lkr(q.dl)}</b></div>` : ''}<div class="kv tot"><span>${t('total')}</span><b>${lkr(q.sum)}</b></div><div class="kv"><span>${t('deposit')} (${t('refundable')})</span><b>${lkr(q.dep)}</b></div>`;
};
I.rk = el => { S.f.rk = el.value; reSheet(); };
I.bkq = () => { const b = $('#bkTot'); if (b) b.innerHTML = bkTot(); };
A.bkToggle = d => { S.f[d.k] = !S.f[d.k]; reSheet(); };
A.bkSubmit = () => {
  haptic(12);
  const q = bkCalc(), b = { id: 'BK-' + (100 + S.nextId++), eq: q.e.id, start: S.f.s, end: S.f.e || S.f.s, days: q.days, total: q.sum, dep: q.dep, st: 'pending', ts: Date.now() };
  S.bookings.unshift(b);
  sheetClose();
  S.f.s = S.f.e = null;
  refresh();
  toast(t('bookingSent'), 'cal');
  setTimeout(() => {
    if (b.st === 'pending') {
      b.st = 'approved';
      notify('cal', '#34c759', [`${b.id}: owner approved. Pay the deposit to confirm.`, `${b.id}: හිමිකරු අනුමත කළා. තහවුරු කිරීමට තැන්පතුව ගෙවන්න.`, `${b.id}: உரிமையாளர் ஒப்புதல். உறுதிசெய்ய வைப்புத்தொகையை செலுத்துங்கள்.`]);
      toast(t('bookingApproved'), 'cal');
      if (topP().p === 'bookings') refresh();
    }
  }, 3800);
};
const BKS = { pending: 'warn', approved: 'info', confirmed: 'ok', handed: 'ok', done: 'ok', cancelled: 'red' };
P.bookings = () => ({
  title: t('myBookings'),
  body: S.bookings.length ? S.bookings.map(b => {
    const e = findE(b.eq);
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;gap:12px;align-items:center"><div style="width:56px;flex:none">${eArt(e)}</div><div style="flex:1;min-width:0"><b>${eN(e)}</b><div class="pm" style="font-size:13.5px">${b.id} · ${fmtD(b.start)}${b.end !== b.start ? ' → ' + fmtD(b.end) : ''}</div></div>${pill(t('bk_' + b.st), BKS[b.st])}</div><div class="kv"><span>${t('total')}</span><b>${lkr(b.total)}</b></div>${b.st === 'approved' ? `<button class="btn sm" data-a="bkPay" data-id="${b.id}">${t('payDeposit')} · ${lkr(b.dep)}</button>` : ''}${b.st === 'confirmed' ? `<button class="btn sm tint" data-a="bkStep" data-id="${b.id}">${t('simHandover')} <span class="demo">${t('demo')}</span></button>` : ''}${b.st === 'handed' ? `<button class="btn sm tint" data-a="bkStep" data-id="${b.id}">${t('simReturn')} <span class="demo">${t('demo')}</span></button>` : ''}${['pending', 'approved'].includes(b.st) ? `<button class="btn sm red" data-a="bkCancel" data-id="${b.id}">${t('cancelBooking')}</button>` : ''}</div>`;
  }).join('') : empty('cal', t('noBookings'), t('noBookingsSub'))
});
A.bkPay = d => { A.wDepositSheet(d); };
A.bkStep = d => { const b = S.bookings.find(x => x.id === d.id); b.st = b.st === 'confirmed' ? 'handed' : 'done'; refresh(); };
A.bkCancel = d => {
  const b = S.bookings.find(x => x.id === d.id);
  if (!b) return;
  const refund = b.depPaidVia === 'wallet' && b.dep > 0;
  b.st = 'cancelled';
  if (refund) {
    walletCredit(b.dep, 'refund', ['Deposit refund', 'තැන්පතු ආපසු ගෙවීම', 'வைப்புத்தொகை திரும்ப'], b.id, 'wallet', '');
    b.depPaidVia = '';
  }
  refresh();
  toast(refund ? t('wRefunded') : t('cancelled'), refund ? 'wallet' : 'info');
};

/* ---- Messages & Chat ---- */
const lastMsg = c => c.msgs[c.msgs.length - 1];
P.messages = () => ({
  title: t('messages'),
  body: S.chats.length ? grp(S.chats.map(c => {
    const s = findS(c.sid), m = lastMsg(c);
    return row({ h: `<b>${sN(s)}</b>`, s: m ? (m.img ? '📷 ' + t('photo') : m.pid ? '🛍️ ' + pN(findP(m.pid)) : m.eid ? '🚜 ' + eN(findE(m.eid)) : esc(tr(m.tx))) : t('startChat'), r: `<span style="font-size:13px">${m ? ago(m.ts > 0 ? m.ts : Date.now() + m.ts * 6e4) : ''}</span>${c.unread ? `<span class="badge" style="position:static;display:inline-grid;margin-inline-start:6px">${c.unread}</span>` : ''}`, a: 'go', d: `data-p="chat" data-id="${c.id}"` });
  })) : empty('chat', t('noChats'), t('noChatsSub'))
});
const msgCard = m => {
  if (m.pid) {
    const p = findP(m.pid);
    const ps = pPhoto(p);
    return p ? `<div class="mprod" data-a="go" data-p="product" data-id="${p.id}" role="button" tabindex="0"><div class="mth">${ps ? `<span style="background-image:url(${esc(ps)})"></span>` : p.emoji}</div><div style="min-width:0"><div class="mt">${pN(p)}</div><div class="ms">${lkr(p.price)}/${uN(p.unit)} · ${dN(p.district)}</div></div></div>` : '';
  }
  if (m.eid) {
    const e = findE(m.eid);
    const es = ePhoto(e);
    return e ? `<div class="mprod" data-a="go" data-p="eq" data-id="${e.id}" role="button" tabindex="0"><div class="mth">${es ? `<span style="background-image:url(${esc(es)})"></span>` : e.emoji}</div><div style="min-width:0"><div class="mt">${eN(e)}</div><div class="ms">${e.sale ? lkr(e.sale) : eqRate(e)} · ${dN(e.district)}</div></div></div>` : '';
  }
  return '';
};
const msgHtml = m => `<div class="msg ${m.me ? 'me' : ''}">${msgCard(m)}${m.img ? `<img src="${m.img}" alt="">` : ''}${m.tx ? `<span>${esc(tr(m.tx))}</span>` : ''}<time>${fmtT(m.ts > 0 ? m.ts : Date.now() + m.ts * 6e4)}</time></div>`;
P.chat = c => {
  const ch = S.chats.find(x => x.id === c.id), s = findS(ch.sid);
  ch.unread = 0;
  return {
    title: s.name,
    large: false,
    body: `<div id="msgs" style="margin:calc(clamp(10px,3cqi,18px) * -1) calc(var(--pad) * -1) -36px">${ch.msgs.map(msgHtml).join('') || `<p class="ftr" style="text-align:center;padding:30px 0">${t('startChat')}</p>`}</div>`,
    footer: `<div class="composer"><label class="rb" aria-label="${t('photo')}">${ic('image', 24)}<input type="file" accept="image/*" hidden data-on="chatImg"></label><input class="in" id="cin" placeholder="${t('message')}" autocomplete="off" aria-label="${t('message')}"><button class="rb fill" data-a="sendMsg" aria-label="${t('send')}">${ic('send', 18)}</button></div>`,
    init(sc) { sc.scrollTop = sc.scrollHeight; const i = $('#cin'); i && i.addEventListener('keydown', e => { if (e.key === 'Enter') A.sendMsg(); }); }
  };
};
function pushMsg(chId, m) {
  const ch = S.chats.find(x => x.id === chId);
  ch.msgs.push(m);
  saveState();
  if (topP().p === 'chat' && topP().id === chId) {
    const box = $('#msgs');
    if (box) {
      const p = box.querySelector('p.ftr'); p && p.remove();
      box.insertAdjacentHTML('beforeend', msgHtml(m));
      const sc = $('.scroll'); sc.scrollTop = sc.scrollHeight;
    }
  } else { ch.unread++; }
}
function autoReply(chId) {
  setTimeout(() => {
    const r = REPLIES[Math.floor(Math.random() * REPLIES.length)];
    pushMsg(chId, { me: 0, tx: r, ts: Date.now() });
  }, 1600);
}
A.sendMsg = () => {
  const i = $('#cin'), v = i.value.trim();
  if (!v) return;
  i.value = '';
  const id = topP().id;
  pushMsg(id, { me: 1, tx: v, ts: Date.now() });
  autoReply(id);
};
I.chatImg = async el => {
  const f = el.files[0]; if (!f) return;
  const d = await compress(f, 640); if (!d) return;
  const id = topP().id;
  pushMsg(id, { me: 1, img: d, ts: Date.now() });
  autoReply(id);
};
