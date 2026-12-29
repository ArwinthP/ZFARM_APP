'use strict';
/* ================= MORE, SMART AGRI, SELL & DASHBOARDS ================= */
const barChart = (vals, labels) => {
  const W = 320, H = 150, pad = 24, max = Math.max(...vals) * 1.15, bw = 26, gap = (W - pad * 2 - bw * vals.length) / (vals.length - 1);
  let g = '';
  [0, 0.5, 1].forEach(f => {
    const y = H - 24 - (H - 44) * f;
    g += `<line x1="${pad}" x2="${W - 8}" y1="${y}" y2="${y}" stroke="var(--sep)" stroke-width="1"/><text x="0" y="${y + 3}">${Math.round(max * f / 1000)}k</text>`;
  });
  vals.forEach((v, i) => {
    const h = (H - 44) * v / max, x = pad + i * (bw + gap), y = H - 24 - h;
    g += `<rect x="${x + 6}" y="${y}" width="${bw}" height="${h}" rx="6" fill="var(--accent)" opacity="${i === vals.length - 1 ? 1 : 0.42}"/><text x="${x + 6 + bw / 2}" y="${H - 8}" text-anchor="middle">${labels[i]}</text>`;
  });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('salesChart')}">${g}</svg>`;
};
const spark = vals => {
  const W = 300, H = 90, mn = Math.min(...vals), mx = Math.max(...vals), r = (mx - mn) || 1;
  const pts = vals.map((v, i) => [10 + i * (W - 20) / (vals.length - 1), H - 14 - (H - 28) * (v - mn) / r]);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const l = pts[pts.length - 1];
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('trend7')}"><path d="${d} L${l[0]} ${H - 4} L10 ${H - 4}Z" fill="var(--accent)" opacity=".14"/><path d="${d}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${l[0]}" cy="${l[1]}" r="4.5" fill="var(--accent)"/></svg>`;
};
const dayLabels = () => [6, 5, 4, 3, 2, 1, 0].map(i => { try { return addDays(-i).toLocaleDateString(LOC(), { weekday: 'narrow' }); } catch (e) { return 'D'; } });

/* ---- Sell / Add tab ---- */
P.add = () => {
  const mine = S.products.filter(p => p.seller === 'me'), me = S.equip.filter(e => e.owner === 'me');
  return {
    title: t('sellTitle'),
    sub: t('sellSub'),
    body: `${grp([
      row({ i: 'leaf', c: '#34c759', h: t('sellProduce'), s: t('sellProduceSub'), a: 'go', d: 'data-p="sellForm"' }),
      row({ i: 'tractor', c: '#ff9500', h: t('listEquip'), s: t('listEquipSub'), a: 'go', d: 'data-p="eqForm"' }),
      row({ i: 'bell', c: '#007aff', h: t('announceHarvest'), s: t('announceHarvestSub'), a: 'go', d: 'data-p="harvestForm"' }),
      row({ i: 'users', c: '#af52de', h: t('createPool'), s: t('createPoolSub'), a: 'go', d: 'data-p="poolForm"' })
    ])}
    ${S.drafts.length ? `<section>${sech(t('pf_drafts'))}${grp(S.drafts.map(x => row({ h: esc(x.f.name || t('pf_untitled')), s: `${x.f.cat ? cN(x.f.cat) + ' · ' : ''}${(x.f.photos || []).length}/10 ${t('pf_photos').toLowerCase()}`, r: `<button class="navbtn ib" data-a="delDraft" data-id="${x.id}" aria-label="${t('pf_remove')}" style="color:var(--red)">${ic('trash', 18)}</button>`, a: 'resumeDraft', d: `data-id="${x.id}"` })))}</section>` : ''}
    <section>${sech(t('myListings'), `<button data-a="setRoleGo" data-v="seller">${t('dashboard')}</button>`)}${mine.length || me.length ? grp([...mine.map(p => row({ h: pN(p), s: `${lkr(p.price)}/${uN(p.unit)} · ${p.stock > 0 ? `${p.stock} ${t('left')}` : t('soldOut')}`, r: p.stock <= 0 ? pill(t('soldOut'), 'red') : pill(p.live ? t('live') : t('paused'), p.live ? 'ok' : 'warn'), a: 'go', d: `data-p="product" data-id="${p.id}"` })), ...me.map(e => row({ h: eN(e), s: `${esc(e.brand)} · ${dN(e.district)}`, r: pill(e.avail !== false ? t('live') : t('paused'), e.avail !== false ? 'ok' : 'warn'), a: 'go', d: `data-p="eq" data-id="${e.id}"` }))]) : `<p class="ftr">${t('noListings')}</p>`}</section>`
  };
};
const DASH = { seller: 'dashSeller', owner: 'dashOwner', driver: 'dashDriver' };
A.setRoleGo = d => { S.role = d.v; S.tab = 'more'; S.stacks.more = [{ p: 'more' }, { p: DASH[d.v] }]; S.f = {}; render('push'); };

const photoFld = () => `<label class="photo" style="${S.f.photo ? 'padding:0' : ''}">${S.f.photo ? `<img src="${S.f.photo}" alt="">` : `${ic('camera', 30)}<span>${t('addPhoto')}</span><span style="font-size:12.5px">${t('photoNote')}</span>`}<input type="file" accept="image/*" hidden data-on="photo"></label>`;
I.photo = async el => { const f = el.files[0]; if (!f) return; const d = await compress(f); if (d) { S.f.photo = d; refresh(); } };

/* ---- Sell produce form ---- */
const mphotoFld = () => {
  const ph = S.f.photos || [];
  return `<div><div class="phead"><b>${t('pf_photos')}</b><span>${ph.length}/10</span></div><div class="pgrid">${ph.length < 10 ? `<label class="padd" role="button">${ic('camera', 24)}<span>${t('pf_addPhoto')}</span><input type="file" accept="image/*" multiple hidden data-on="photos"></label>` : ''}${ph.map((u, i) => `<div class="pth" style="background-image:url(${u})" ${i ? `data-a="mkCover" data-i="${i}" role="button"` : ''}>${i === 0 ? `<span class="cv">${t('pf_cover')}</span>` : ''}<button class="rm" data-a="rmPhoto" data-i="${i}" aria-label="${t('pf_remove')}">×</button></div>`).join('')}</div><p class="ftr" style="margin-top:8px">${t('pf_photoNote')}</p></div>`;
};
I.photos = async (el, ev) => {
  if (ev && ev.type !== 'change') return;
  const fs = [...el.files], f = S.f, ph = f.photos = f.photos || [];
  for (const x of fs) { if (ph.length >= 10) break; const d = await compress(x); if (d) ph.push(d); }
  f.photo = ph[0] || '';
  refresh();
};
A.rmPhoto = d => { const ph = S.f.photos || []; ph.splice(+d.i, 1); S.f.photo = ph[0] || ''; refresh(); };
A.mkCover = d => { const ph = S.f.photos || [], x = ph.splice(+d.i, 1)[0]; ph.unshift(x); S.f.photo = ph[0]; refresh(); };
const taxOf = () => TAX[S.f.cat] || null;
const curItem = () => {
  const tx = taxOf(), f = S.f;
  if (!tx || f.type === '' || f.type == null) return null;
  const ty = tx[+f.type];
  if (!ty || f.item === '' || f.item == null || f.item === 'o') return null;
  return ty[1][+f.item] || null;
};
const tsel = (k, opts, ph, on) => `<select class="in ${bad(k)}" data-f="${k}" data-on="${on}"><option value="">${esc(ph)}</option>${opts.map(([v, l]) => `<option value="${v}" ${String(S.f[k]) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
const clearAuto = () => { if (!S.f.name || S.f.name === S.f.autoName) { S.f.name = ''; S.f.autoName = ''; } };
I.fcat = () => { S.f.type = ''; S.f.item = ''; clearAuto(); const tx = TAX[S.f.cat]; if (tx && tx.length === 1) S.f.type = '0'; refresh(); };
I.ftype = () => { S.f.item = ''; clearAuto(); refresh(); };
I.fitem = () => { const it = curItem(); if (it) { if (!S.f.name || S.f.name === S.f.autoName) { S.f.name = tr(it); S.f.autoName = S.f.name; } } else clearAuto(); refresh(); };
const MASS = { g: 0.001, kg: 1, tonne: 1000 }, conv = (v, a, b) => a === b ? v : (MASS[a] && MASS[b] ? v * MASS[b] / MASS[a] : null);
function refPrice() {
  const f = S.f, d = f.district || S.district, it = curItem(), en = norm(it ? it[0] : (f.name || '')).trim(), u = f.unit || 'kg';
  const m = en.length >= 3 ? S.products.find(p => p.id <= 22 && p.seller !== 'me' && norm(Array.isArray(p.name) ? p.name[0] : p.name).includes(en)) : null;
  if (m) { const v = conv(pf(m, d), m.unit, u); if (v != null) return v; }
  const vs = f.cat ? S.products.filter(p => p.cat === f.cat && p.seller !== 'me' && p.id <= 22).map(p => conv(pf(p, d), p.unit, u)).filter(x => x != null) : [];
  return vs.length ? vs.reduce((a, b) => a + b, 0) / vs.length : null;
}
const fmtP = v => v >= 10 ? (Math.round(v / 5) * 5).toLocaleString('en-US') : v.toFixed(2);
const fairHtml = () => {
  const f = S.f, v = refPrice();
  if (v == null) return `<div id="fair" hidden></div>`;
  const mk = MKT[f.cat], u = f.unit || 'kg', price = +f.price || 0, place = mk ? tr(mk) + ' ' + t('pf_ws') : t('pf_typical'), tail = `${place} LKR ${fmtP(v)}/${uN(u)}`;
  let cls = 'info', msg = `${t('pf_ref')}: ${tail}`;
  if (price > 0) {
    const q = price / v;
    if (q >= 0.9 && q <= 1.1) { cls = 'ok'; msg = `${t('pf_fair')} (${tail})`; }
    else if (q > 1.1) { cls = 'warn'; msg = `${t('pf_high')} (${tail})`; }
    else { msg = `${t('pf_low')} (${tail})`; }
  }
  return `<div class="fair ${cls}" id="fair" role="status">${msg} <span class="demo">${t('indicative')}</span></div>`;
};
I.fhint = () => { const e = $('#fair'); if (e) e.outerHTML = fairHtml(); };
P.sellForm = () => {
  const f = S.f, tx = taxOf(), ty = tx && f.type !== '' && f.type != null ? tx[+f.type] : null;
  return {
    title: t('sellProduce'),
    large: false,
    body: `${mphotoFld()}
    ${fld(t('category'), tsel('cat', S.cats.map(c => [c.id, `${c.e} ${tr(c.n)}`]), t('choose'), 'fcat'))}
    ${tx ? `<div class="two">${fld(t('pf_type'), tsel('type', tx.map((x, i) => [i, tr(x[0])]), t('pf_chooseType'), 'ftype'))}${fld(t('pf_item'), tsel('item', [...(ty ? ty[1].map((x, i) => [i, tr(x)]) : []), ['o', t('pf_other')]], t('pf_chooseItem'), 'fitem'))}</div>` : ''}
    ${fld(t('pf_name'), inp('name', t('productNamePh')))}
    ${sech(t('pf_qp'))}
    <div class="three">${fld(t('pf_grade'), sel('grade', [['A', 'A'], ['B', 'B'], ['C', 'C']]))}${fld(t('pf_qty'), inp('stock', '0', 'number', 'inputmode="numeric" min="1"'))}${fld(t('unit'), `<select class="in" data-f="unit" data-on="fhint">${['kg', 'g', 'tonne', 'litre', 'unit', 'bag', 'pack'].map(u => `<option value="${u}" ${f.unit === u ? 'selected' : ''}>${esc(uN(u))}</option>`).join('')}</select>`)}</div>
    ${fld(t('pf_ppu'), `<div class="pfx"><span>LKR</span><input class="in ${bad('price')}" data-f="price" data-on="fhint" type="number" inputmode="numeric" min="1" placeholder="0" value="${esc(f.price ?? '')}"></div>`)}
    ${fairHtml()}
    ${sech(t('pf_loc'))}
    ${fld(t('district'), distSel('district', t('choose'), S.district))}${fld(t('town'), inp('town', t('townVillage')))}${fld(t('description'), `<textarea class="in" data-f="desc" placeholder="${t('descPh')}">${esc(f.desc || '')}</textarea>`)}`,
    footer: `<div class="pfoot"><button class="btn gray" data-a="saveDraft">${t('pf_saveDraft')}</button><button class="btn" data-a="submitProd">${ic('send', 20)}${t('pf_publish')}</button></div>`,
    init() { const f = S.f; if (!f.district) f.district = S.district; if (!f.unit) f.unit = 'kg'; if (!f.grade) f.grade = 'A'; if (!f.photos) f.photos = []; }
  };
};
A.saveDraft = () => {
  const f = S.f;
  if (!(f.photos && f.photos.length) && !f.name && !f.cat) { toast(t('pf_draftEmpty'), 'info'); return; }
  const copy = { ...f }; delete copy.err;
  const ex = f.draftId && S.drafts.find(x => x.id === f.draftId);
  if (ex) { ex.f = copy; ex.ts = Date.now(); }
  else { const d = { id: 'dr' + S.nextId++, f: copy, ts: Date.now() }; copy.draftId = d.id; S.drafts.unshift(d); }
  S.stacks.add = [{ p: 'add' }]; S.tab = 'add'; S.f = {}; render(''); toast(t('pf_draftSaved'));
};
A.resumeDraft = d => { const x = S.drafts.find(y => y.id === d.id); if (!x) return; go('sellForm'); S.f = { ...x.f, draftId: x.id }; refresh(); };
A.delDraft = d => { S.drafts = S.drafts.filter(x => x.id !== d.id); refresh(); };
A.submitProd = () => {
  const f = S.f;
  const need = ['name', 'cat', 'price', 'stock'].filter(k => !String(f[k] || '').trim() || (['price', 'stock'].includes(k) && !(+f[k] > 0)));
  if (need.length) { S.f.err = need; toast(t('fillReq'), 'info'); refresh(); return; }
  haptic(12);
  const cat = S.cats.find(c => c.id === f.cat), it = curItem(), nm = f.name.trim(), ph = (f.photos || []).slice();
  const p = { id: S.nextId++, name: (it && nm === tr(it)) ? it : nm, cat: f.cat, emoji: cat.e, hue: cat.hue, price: +f.price, unit: f.unit || 'kg', stock: +f.stock, grade: f.grade || 'A', district: f.district || S.district, town: f.town || '', seller: 'me', rating: 0, n: 0, live: true, photo: ph[0] || '', photos: ph, desc: f.desc || '' };
  S.products.unshift(p);
  if (f.draftId) S.drafts = S.drafts.filter(x => x.id !== f.draftId);
  S.stacks.add = [{ p: 'add' }, { p: 'product', id: p.id }];
  S.f = {};
  render('push');
  toast(t('listingLive'));
};

/* ---- Equipment Form ---- */
P.eqForm = () => {
  const f = S.f, ty = f.type || 'rent';
  return {
    title: t('listEquip'),
    large: false,
    body: `${photoFld()}${fld(t('equipName'), inp('name', t('equipNamePh')))}${fld(t('category'), sel('cat', ECATS.map(c => [c.id, tr(c.n)]), t('choose')))}<div class="two">${fld(t('brand'), inp('brand', 'Kubota'))}${fld(t('model'), inp('model', 'L4508'))}</div><div class="two">${fld(t('year'), inp('year', '2020', 'number', 'inputmode="numeric"'))}${fld(t('condition'), sel('cond', ['new', 'used', 'refurb'].map(c => [c, t('cond_' + c)])))}</div><section><div class="ftr" style="padding:0 4px 6px">${t('listingType')}</div>${seg([['sale', t('forSale')], ['rent', t('forRent')], ['both', t('saleAndRent')]], ty, 'type')}</section>${ty !== 'rent' ? fld(t('purchasePrice') + ' (LKR)', inp('sale', '0', 'number', 'inputmode="numeric"')) : ''}${ty !== 'sale' ? `<div class="two">${fld(t('rate_day') + ' (LKR)', inp('rday', '0', 'number', 'inputmode="numeric"'))}${fld(t('rate_acre') + ' (LKR)', inp('racre', '0', 'number', 'inputmode="numeric"'))}</div>${fld(t('deposit') + ' (LKR)', inp('dep', '0', 'number', 'inputmode="numeric"'))}${grp([switchRow(t('operatorAvail'), f.op, 'toggleF', 'data-k="op"')])}` : ''}${fld(t('district'), distSel('district', t('choose'), S.district))}${fld(t('town'), inp('town', t('townVillage')))}<div class="infobox">${ic('shield', 20)}<div>${t('ownerCheckNote')}</div></div><button class="btn" data-a="submitEq">${t('publish')}</button>`,
    init() { if (!S.f.district) S.f.district = S.district; if (!S.f.cond) S.f.cond = 'used'; if (!S.f.cat) S.f.cat = ''; }
  };
};
A.toggleF = d => { S.f[d.k] = !S.f[d.k]; refresh(); };
A.submitEq = () => {
  const f = S.f, ty = f.type || 'rent';
  const need = ['name', 'cat'].filter(k => !String(f[k] || '').trim());
  if (ty !== 'rent' && !(+f.sale > 0)) need.push('sale');
  if (ty !== 'sale' && !(+f.rday > 0 || +f.racre > 0)) need.push('rday');
  if (need.length) { S.f.err = need; toast(t('fillReq'), 'info'); refresh(); return; }
  haptic(12);
  const c = ECATS.find(x => x.id === f.cat);
  const perAcreFirst = f.cat === 'tractor' || f.cat === 'harvest';
  const rent = ty !== 'sale'
    ? (perAcreFirst
      ? { ...(+f.racre > 0 ? { acre: +f.racre } : {}), ...(+f.rday > 0 ? { day: +f.rday } : {}) }
      : { ...(+f.rday > 0 ? { day: +f.rday } : {}), ...(+f.racre > 0 ? { acre: +f.racre } : {}) })
    : null;
  const e = { id: 'e' + S.nextId++, name: f.name.trim(), cat: f.cat, brand: f.brand || '—', model: f.model || '—', year: +f.year || 2020, cond: f.cond || 'used', sale: ty !== 'rent' ? +f.sale : null, rent, district: f.district || S.district, town: f.town || '', owner: 'me', operator: !!f.op, deposit: +f.dep || 0, specs: [], bk: [], hue: c.hue, emoji: c.e, avail: true, photo: f.photo || '' };
  S.equip.unshift(e); S.stacks.add = [{ p: 'add' }, { p: 'eq', id: e.id }]; S.f = {}; render('push'); toast(t('listingLive'));
};

/* ---- Harvest & Pool Forms ---- */
P.harvestForm = () => ({ title: t('announceHarvest'), large: false, body: `<div class="infobox">${ic('leaf', 20)}<div>${t('harvestIntro')}</div></div>${fld(t('crop'), inp('crop', t('productNamePh')))}<div class="two">${fld(t('expectedQty') + ' (kg)', inp('qty', '0', 'number', 'inputmode="numeric"'))}${fld(t('price') + ' (LKR/kg)', inp('price', '0', 'number', 'inputmode="numeric"'))}</div><div class="two">${fld(t('harvestIn') + ' (' + t('days') + ')', inp('in', '14', 'number', 'inputmode="numeric"'))}${fld(t('district'), distSel('district', t('choose'), S.district))}</div><button class="btn" data-a="submitHarvest">${t('announce')}</button>` });
A.submitHarvest = () => {
  const f = S.f;
  const need = ['crop'].filter(k => !String(f[k] || '').trim());
  if (!(+f.qty > 0)) need.push('qty');
  if (!(+f.price > 0)) need.push('price');
  if (need.length) { S.f.err = need; toast(t('fillReq'), 'info'); refresh(); return; }
  S.harvests.unshift({ id: 'h' + S.nextId++, crop: f.crop.trim(), e: '🌱', qty: +f.qty, price: +f.price, district: f.district || S.district, in: +f.in || 14, by: 'me', res: 0 });
  S.stacks.add = [{ p: 'add' }]; S.f = {}; S.tab = 'more'; S.stacks.more = [{ p: 'more' }, { p: 'harvest' }]; render('push'); toast(t('announced'));
};
P.poolForm = () => ({ title: t('createPool'), large: false, body: `<div class="infobox">${ic('users', 20)}<div>${t('poolIntro')}</div></div>${fld(t('crop'), inp('crop', t('productNamePh')))}<div class="two">${fld(t('targetQty') + ' (kg)', inp('target', '5000', 'number', 'inputmode="numeric"'))}${fld(t('price') + ' (LKR/kg)', inp('price', '0', 'number', 'inputmode="numeric"'))}</div><div class="two">${fld(t('yourQty') + ' (kg)', inp('mine', '0', 'number', 'inputmode="numeric"'))}${fld(t('closesIn') + ' (' + t('days') + ')', inp('days', '10', 'number', 'inputmode="numeric"'))}</div>${fld(t('district'), distSel('district', t('choose'), S.district))}<button class="btn" data-a="submitPool">${t('createPool')}</button>` });
A.submitPool = () => {
  const f = S.f;
  const need = ['crop'].filter(k => !String(f[k] || '').trim());
  if (!(+f.target > 0)) need.push('target');
  if (!(+f.price > 0)) need.push('price');
  if (need.length) { S.f.err = need; toast(t('fillReq'), 'info'); refresh(); return; }
  S.pools.unshift({ id: 'pl' + S.nextId++, crop: f.crop.trim(), e: '🌱', target: +f.target, have: +f.mine || 0, price: +f.price, district: f.district || S.district, days: +f.days || 10, ppl: 1, mine: +f.mine || 0 });
  S.f = {}; S.tab = 'more'; S.stacks.more = [{ p: 'more' }, { p: 'pool' }]; render('push'); toast(t('poolCreated'));
};

/* ---- Smart Agri Pages ---- */
P.prices = () => {
  const d = S.district, q = norm(S.f.q || '');
  const L = S.products.filter(p => p.id <= 16 && (!q || tr(p.name).toLowerCase().includes(q)));
  return {
    title: t('prices'),
    sub: t('priceNote'),
    right: `<button class="loc" data-a="pickDistrict" style="margin-inline-end:6px">${ic('pin', 14)}<span>${dN(d)}</span></button>`,
    body: `<div class="search sticky">${ic('search', 18)}<input data-on="qp" placeholder="${t('search')}" value="${esc(S.f.q || '')}" aria-label="${t('search')}"><button id="qpclr" class="s-clear" data-a="clearQP" aria-label="${t('clear')}" ${S.f.q ? '' : 'hidden'}>${ic('close', 13)}</button></div><div class="chips"><button class="chip ${!S.f.src ? 'on' : ''}" data-a="psrc" data-v="">${t('allSources')}</button>${['ver', 'est', 'sel'].map(k => `<button class="chip ${S.f.src === k ? 'on' : ''}" data-a="psrc" data-v="${k}">${t('src_' + k)}</button>`).join('')}</div><div id="pl">${priceRows(L, d)}</div>`
  };
};
const SRC = { ver: 'ok', est: 'info', sel: 'warn' };
const priceRows = (L, d) => grp(L.filter(p => !S.f.src || pSrc(p, d) === S.f.src).map(p => {
  const tr_ = ptrend(p, d), ps = pPhoto(p);
  return row({ h: `<span style="display:flex;align-items:center;gap:10px">${ps ? `<img class="mini-ph" style="width:36px;height:36px;border-radius:9px" src="${esc(ps)}" alt="" loading="lazy">` : `<span>${p.emoji}</span>`}<span>${pN(p)}</span></span>`, s: `<span class="pill ${SRC[pSrc(p, d)]}" style="font-size:11.5px;padding:1px 7px">${t('src_' + pSrc(p, d))}</span>`, r: `<b style="color:var(--fg)">${lkr(pf(p, d))}</b>/${uN(p.unit)}<div style="font-size:13px;font-weight:600;color:${tr_ >= 0 ? 'var(--ok)' : 'var(--red)'};display:flex;align-items:center;gap:3px;justify-content:flex-end">${ic(tr_ >= 0 ? 'up' : 'dn', 13)}${Math.abs(tr_)}%</div>`, a: 'priceDetail', d: `data-id="${p.id}"` });
}));
I.qp = el => {
  S.f.q = el.value;
  const L = S.products.filter(p => p.id <= 16 && (!norm(el.value) || tr(p.name).toLowerCase().includes(norm(el.value))));
  const pl = $('#pl'); if (pl) pl.innerHTML = priceRows(L, S.district);
  const clr = $('#qpclr'); if (clr) clr.hidden = !el.value;
};
A.psrc = e => { S.f.src = e.v; refresh(); };
A.priceDetail = d => {
  const p = findP(d.id), dist = S.district, cur = pf(p, dist);
  const vals = [0, 1, 2, 3, 4, 5, 6].map(i => { const k = 1 + ((((hash(dist) + p.id * 3 + i * 5) % 9) - 4) / 100); return Math.round(cur * (i === 6 ? 1 : k)); });
  sheet(() => shead(tr(p.name)) + `<div class="sbody"><div style="display:flex;align-items:baseline;gap:8px"><b style="font-size:30px">${lkr(cur)}</b><span style="color:var(--fg2)">/${uN(p.unit)} · ${dN(dist)}</span></div>${spark(vals)}<div class="kv"><span>${t('low7')}</span><b>${lkr(Math.min(...vals))}</b></div><div class="kv"><span>${t('high7')}</span><b>${lkr(Math.max(...vals))}</b></div><div class="kv"><span>${t('source')}</span><b>${t('src_' + pSrc(p, dist))}</b></div><p class="ftr">${t('priceNote')}</p><button class="btn" data-a="sheetGoList" data-id="${p.id}">${t('seeListings')}</button></div>`);
};
A.sheetGoList = d => { sheetClose(); S.tab = 'market'; S.stacks.market = [{ p: 'home' }, { p: 'list', q: tr(findP(d.id).name) }]; S.f = {}; render('push'); };

P.weather = () => {
  const d = S.district, w = weatherFor(d), wi = { sun: 'sun', cloud: 'cloud', rain: 'rain' };
  return {
    title: t('weather'),
    right: `<button class="loc" data-a="pickDistrict" style="margin-inline-end:6px">${ic('pin', 14)}<span>${dN(d)}</span></button>`,
    body: `<div class="card" style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:4px"><span style="color:${w.now.k === 'rain' ? 'var(--info)' : '#ff9500'}">${ic(wi[w.now.k], 64)}</span><b style="font-size:48px;letter-spacing:-1.2px">${w.now.hi - 1}°</b><span style="color:var(--fg2)">${t('wx_' + w.now.k)} · ${dN(d)}</span><div style="display:flex;gap:18px;margin-top:8px;font-size:14px;color:var(--fg2)"><span>${t('humidity')} ${w.hum}%</span><span>${t('rainfall')} ${w.now.mm} mm</span></div></div>
    ${w.alert ? `<div class="warnbox">${ic('rain', 22)}<div><b>${t(w.alert === 'heavy' ? 'alertHeavy' : 'alertRain')}</b><br>${t('alertAdvice')}</div></div>` : `<div class="infobox">${ic('check', 20)}<div>${t('noAlerts')}</div></div>`}
    <section>${sech(t('forecast5'))}${grp(w.days.map((x, i) => row({ h: `<span style="display:flex;align-items:center;gap:10px"><span style="color:${x.k === 'rain' ? 'var(--info)' : x.k === 'sun' ? '#ff9500' : 'var(--fg2)'}">${ic(wi[x.k], 26)}</span>${i === 0 ? t('today') : fmtD(x.date, { weekday: 'short', day: 'numeric' })}</span>`, s: `${x.pop}% ${t('rainChance')}${x.mm ? ` · ${x.mm} mm` : ''}`, r: `<b style="color:var(--fg)">${x.hi}°</b> <span>${x.lo}°</span>`, chev: false })))}</section>
    ${(() => { const L = DIST.map(x => ({ id: x.id, w: weatherFor(x.id) })).filter(a => a.w.alert); return L.length ? `<section>${sech(t('severe') + ' (' + L.length + ')')}${grp(L.map(a => row({ h: dN(a.id), s: t(a.w.alert === 'heavy' ? 'alertHeavy' : 'alertRain'), r: `<b style="color:var(--fg)">${a.w.now.hi}°</b> · ${a.w.now.mm} mm`, chev: false })))}</section>` : ''; })()}
    <div class="frow"><span class="demo">${t('demo')}</span><span class="ftr" style="padding:0">${t('wxNote')}</span></div>`
  };
};

const CROPS = Object.keys(DISEASES);
P.disease = () => {
  const f = S.f, res = f.res && DISEASES[f.res];
  return {
    title: t('cropDoctor'),
    sub: t('cropDoctorSub'),
    body: `<section><div class="ftr" style="padding:0 4px 6px">${t('crop')}</div><div class="chips">${CROPS.map(k => `<button class="chip ${f.crop === k ? 'on' : ''}" data-a="dcrop" data-v="${k}">${DISEASES[k].e} ${tr(DISEASES[k].n)}</button>`).join('')}</div></section>${photoFld()}
    <button class="btn" data-a="analyze" ${f.crop && f.photo && !f.busy ? '' : 'disabled'}>${f.busy ? t('analyzing') : ic('spark', 20) + t('analyze')}</button>
    ${f.busy ? `<div class="card" style="text-align:center;color:var(--fg2)"><div class="bar"><i style="width:70%;transition:width 1.6s"></i></div><p style="margin-top:10px">${t('scanning')}</p></div>` : ''}
    ${res ? `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;align-items:center"><span class="ftr" style="padding:0">${t('possibleMatch')}</span><span class="demo">${t('demo')}</span></div><h2 style="font-size:23px">${tr(res.d)}</h2><div><div class="kv" style="padding:2px 0"><span>${tr(res.d)}</span><b>72%</b></div><div class="bar"><i style="width:72%"></i></div></div><div><div class="kv" style="padding:2px 0"><span>${tr(res.alt)}</span><b>18%</b></div><div class="bar"><i style="width:18%;background:var(--fg3)"></i></div></div><p>${tr(res.adv)}</p></div>
    <div class="warnbox">${ic('info', 20)}<div>${t('aiWarn')}</div></div>
    <section>${sech(t('suggested'))}<p class="ftr" style="padding:0 4px 8px">${t('askBeforeCart')}</p>${grp(res.items.map(id => { const p = findP(id), on = (f.pick || []).includes(id), ps = pPhoto(p); return `<div class="row tap" data-a="pickItem" data-id="${id}"><span class="switch ${on ? 'on' : ''}"></span>${ps ? `<img class="mini-ph" style="width:40px;height:40px;border-radius:10px" src="${esc(ps)}" alt="">` : `<div style="font-size:26px">${p.emoji}</div>`}<div class="rt"><div class="r1" style="font-size:16px">${pN(p)}</div><div class="r2">${lkr(p.price)}/${uN(p.unit)}</div></div></div>`; }))}<button class="btn" style="margin-top:12px" data-a="addPicked" ${(f.pick || []).length ? '' : 'disabled'}>${ic('cart', 20)}${t('addSelected')}</button></section>` : ''}
    <p class="ftr">${t('demoAiNote')}</p>`
  };
};
A.dcrop = d => { S.f.crop = d.v; S.f.res = null; S.f.pick = []; refresh(); };
A.analyze = () => {
  S.f.busy = true; S.f.res = null; refresh();
  const crop = S.f.crop;
  setTimeout(() => { if (topP().p !== 'disease') return; S.f.busy = false; S.f.res = crop; S.f.pick = []; refresh(); }, 1900);
};
A.pickItem = d => { const a = S.f.pick || (S.f.pick = []), i = a.indexOf(+d.id); i < 0 ? a.push(+d.id) : a.splice(i, 1); refresh(); };
A.addPicked = () => { (S.f.pick || []).forEach(id => { const c = S.cart.find(x => x.id == id); c ? c.q++ : S.cart.push({ id, q: 1 }); }); drawTabs(); S.f.pick = []; refresh(); toast(t('addedCart'), 'cart'); };

P.pool = () => {
  const m = S.f.m || 'pool';
  return {
    title: t('pool'),
    right: `<button class="navbtn" data-a="go" data-p="poolForm" aria-label="${t('createPool')}">${ic('plus', 22)}</button>`,
    body: `${seg([['pool', t('groupSelling')], ['trip', t('groupTransport')]], m, 'm')}${m === 'pool' ? S.pools.map(p => {
      const pc = Math.min(100, Math.round(p.have / p.target * 100));
      return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;gap:12px;align-items:center"><div style="font-size:34px">${p.e}</div><div style="flex:1;min-width:0"><b style="font-size:18px">${esc(tr(p.crop))}</b><div class="pm" style="font-size:13.5px">${ic('pin', 12)}${dN(p.district)} · ${p.ppl} ${t('farmers')}</div></div><div style="text-align:end"><b>${lkr(p.price)}</b><div class="pm" style="justify-content:flex-end">/kg</div></div></div><div><div class="bar"><i style="width:${pc}%"></i></div><div class="kv" style="padding:6px 0 0;font-size:14px"><span>${p.have.toLocaleString('en-US')} / ${p.target.toLocaleString('en-US')} kg (${pc}%)</span><span>${p.days} ${t('daysLeft')}</span></div></div>${p.mine ? `<div class="pill ok" style="align-self:flex-start">${t('youJoined')}: ${p.mine} kg</div>` : ''}<button class="btn sm tint" style="align-self:flex-start" data-a="joinPool" data-id="${p.id}">${p.mine ? t('addMore') : t('joinPool')}</button></div>`;
    }).join('') + `<div class="infobox">${ic('info', 20)}<div>${t('poolNote')}</div></div>` : S.gtrips.map(g => {
      const left = g.cap - g.used, pc = Math.round(g.used / g.cap * 100);
      return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;gap:10px;align-items:center"><div style="font-size:30px">${VEH[g.veh].i}</div><div style="flex:1;min-width:0"><b>${dN(g.from)} → ${dN(g.to)}</b><div class="pm" style="font-size:13.5px">${tr(VEH[g.veh].n)} · ${fmtD(iso(addDays(g.in)))}</div></div><div style="text-align:end"><b>${lkr(g.perKg)}</b><div class="pm" style="justify-content:flex-end">/kg</div></div></div><div><div class="bar"><i style="width:${pc}%"></i></div><div class="kv" style="padding:6px 0 0;font-size:14px"><span>${left.toLocaleString('en-US')} kg ${t('spaceLeft')}</span><span>${pc}%</span></div></div>${g.joined ? `<div class="pill ok" style="align-self:flex-start">${t('youJoined')}: ${g.joined} kg</div>` : ''}<button class="btn sm tint" style="align-self:flex-start" data-a="joinTrip" data-id="${g.id}">${t('reserveSpace')}</button></div>`;
    }).join('') + `<div class="infobox">${ic('truck', 20)}<div>${t('groupTransportSub')}</div></div>`}`
  };
};
A.joinPool = d => { S.f.jq = ''; sheet(() => { const p = S.pools.find(x => x.id === d.id); return shead(t('joinPool')) + `<div class="sbody"><div class="card"><b>${esc(tr(p.crop))}</b><div class="kv"><span>${t('poolPrice')}</span><b>${lkr(p.price)}/kg</b></div><div class="kv"><span>${t('stillNeeded')}</span><b>${Math.max(0, p.target - p.have).toLocaleString('en-US')} kg</b></div></div>${fld(t('yourQty') + ' (kg)', `<input class="in" id="jq" type="number" inputmode="numeric" min="1" data-f="jq" placeholder="500">`)}<button class="btn" data-a="doJoin" data-id="${p.id}">${t('confirmJoin')}</button></div>`; }); };
A.doJoin = d => { const p = S.pools.find(x => x.id === d.id), q = +S.f.jq; if (!(q > 0)) { toast(t('fillReq'), 'info'); return; } p.have += q; if (!p.mine) p.ppl++; p.mine += q; sheetClose(); refresh(); toast(t('joinedPool'), 'users'); };
A.joinTrip = d => { S.f.jq = ''; sheet(() => { const g = S.gtrips.find(x => x.id === d.id); return shead(t('reserveSpace')) + `<div class="sbody"><div class="card"><b>${dN(g.from)} → ${dN(g.to)}</b><div class="kv"><span>${t('costPerKg')}</span><b>${lkr(g.perKg)}</b></div><div class="kv"><span>${t('spaceLeft')}</span><b>${(g.cap - g.used).toLocaleString('en-US')} kg</b></div></div>${fld(t('yourQty') + ' (kg)', `<input class="in" type="number" inputmode="numeric" min="1" data-f="jq" placeholder="200">`)}<button class="btn" data-a="doTrip" data-id="${g.id}">${t('confirm')}</button></div>`; }); };
A.doTrip = d => { const g = S.gtrips.find(x => x.id === d.id), q = +S.f.jq; if (!(q > 0) || q > g.cap - g.used) { toast(q > 0 ? t('tooMuch') : t('fillReq'), 'info'); return; } g.used += q; g.joined += q; sheetClose(); refresh(); toast(t('spaceReserved'), 'truck'); };

P.harvest = () => ({
  title: t('harvest'),
  sub: t('harvestSub'),
  right: `<button class="navbtn" data-a="go" data-p="harvestForm" aria-label="${t('announceHarvest')}">${ic('plus', 22)}</button>`,
  body: S.harvests.map(h => {
    const s = findS(h.by);
    return `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;gap:12px;align-items:center"><div style="font-size:34px">${h.e}</div><div style="flex:1;min-width:0"><b style="font-size:18px">${esc(tr(h.crop))}</b><div class="pm" style="font-size:13.5px">${ic('pin', 12)}${dN(h.district)} · ${s ? sN(s) : ''}</div></div><div style="text-align:end"><b>${lkr(h.price)}</b><div class="pm" style="justify-content:flex-end">/kg</div></div></div><div class="kv" style="padding:0"><span>${t('harvestOn')} ${fmtD(iso(addDays(h.in)))}</span><b>${(h.qty - h.res).toLocaleString('en-US')} kg ${t('available')}</b></div>${h.res ? `<div class="pill ok" style="align-self:flex-start">${t('reservedByYou')}: ${h.res} kg</div>` : ''}${h.by === 'me' ? `<span class="pill info" style="align-self:flex-start">${t('yourAnnouncement')}</span>` : `<button class="btn sm tint" style="align-self:flex-start" data-a="reserve" data-id="${h.id}">${t('reserve')}</button>`}</div>`;
  }).join('')
});
A.reserve = d => { S.f.jq = ''; sheet(() => { const h = S.harvests.find(x => x.id === d.id); return shead(t('reserve')) + `<div class="sbody"><div class="card"><b>${esc(tr(h.crop))}</b><div class="kv"><span>${t('harvestOn')}</span><b>${fmtD(iso(addDays(h.in)))}</b></div><div class="kv"><span>${t('price')}</span><b>${lkr(h.price)}/kg</b></div></div>${fld(t('quantity') + ' (kg)', `<input class="in" type="number" inputmode="numeric" min="1" data-f="jq" placeholder="100">`)}<p class="ftr">${t('reserveNote')}</p><button class="btn" data-a="doReserve" data-id="${h.id}">${t('confirm')}</button></div>`; }); };
A.doReserve = d => { const h = S.harvests.find(x => x.id === d.id), q = +S.f.jq; if (!(q > 0) || q > h.qty - h.res) { toast(q > 0 ? t('tooMuch') : t('fillReq'), 'info'); return; } h.res += q; sheetClose(); refresh(); toast(t('reserved'), 'leaf'); };

P.bulk = () => {
  const L = S.products.filter(p => isMarketLive(p) && p.unit === 'kg' && p.stock >= 100 && p.seller !== 'me');
  return { title: t('bulk'), sub: t('bulkPageSub'), body: `<div class="infobox">${ic('box', 20)}<div>${t('f2b')}</div></div>${grp(L.map(p => { const ps = pPhoto(p); return row({ h: `<span style="display:flex;align-items:center;gap:10px">${ps ? `<img class="mini-ph" style="width:36px;height:36px;border-radius:9px" src="${esc(ps)}" alt="" loading="lazy">` : `<span>${p.emoji}</span>`}<span>${pN(p)}</span></span>`, s: `${p.stock.toLocaleString('en-US')} kg · ${dN(p.district)}`, r: `<b style="color:var(--fg)">${lkr(p.price)}</b>/kg`, a: 'bulkSheet', d: `data-id="${p.id}"` }); }))}` };
};
const SVT = { repair: '🔧', spray: '💨', plough: '🚜', labour: '🧑‍🌾' };
P.services = () => ({ title: t('services'), sub: t('servicesSub'), body: `${chips([['all', t('all')], ['repair', t('svc_repair')], ['spray', t('svc_spray')], ['plough', t('svc_plough')], ['labour', t('svc_labour')]], S.f.st || 'all', 'st')}${grp(SERVICES.filter(s => !S.f.st || S.f.st === 'all' || s.type === S.f.st).map(s => row({ h: `${SVT[s.type]} ${esc(s.name)}`, s: `${t('svc_' + s.type)} · ${dN(s.district)}<br>${esc(s.rate)}`, r: stars(s.r), a: 'svcReq', d: `data-id="${s.id}"` })))}` });
A.svcReq = d => { const s = SERVICES.find(x => x.id === d.id); S.f.sd = iso(addDays(2)); sheet(() => shead(t('requestService')) + `<div class="sbody"><div class="card"><b>${esc(s.name)}</b><div class="pm">${t('svc_' + s.type)} · ${dN(s.district)} · ${esc(s.rate)}</div></div>${fld(t('preferredDate'), `<input class="in" type="date" data-f="sd" min="${iso(addDays(0))}" value="${S.f.sd}">`)}${fld(t('details'), `<textarea class="in" data-f="sn" placeholder="${t('svcNotePh')}"></textarea>`)}<button class="btn" data-a="svcSend" data-id="${s.id}">${t('sendRequest')}</button></div>`); };
A.svcSend = d => { const s = SERVICES.find(x => x.id === d.id); sheetClose(); notify('wrench', '#8e8e93', [`Service request sent to ${s.name}`, `${s.name} වෙත සේවා ඉල්ලීම යවන ලදී`, `${s.name} க்கு சேவை கோரிக்கை அனுப்பப்பட்டது`]); toast(t('requestSent'), 'wrench'); };
P.guides = () => ({ title: t('guides'), body: grp(GUIDES.map((g, i) => `<div class="row tap" data-a="setf" data-k="g" data-v="${S.f.g === i ? -1 : i}" style="flex-direction:column;align-items:stretch;gap:6px"><div style="display:flex;align-items:center;gap:12px"><span style="font-size:26px">${g[0]}</span><b style="flex:1;font-size:17px">${tr(g[1])}</b><span class="chev" style="transform:rotate(${S.f.g === i ? 90 : 0}deg);transition:.2s">${ic('chevR', 16)}</span></div>${S.f.g === i ? `<p style="color:var(--fg2);font-size:15.5px;padding-inline-start:38px">${tr(g[2])}</p>` : ''}</div>`)) });

P.notifs = () => {
  const L = S.notifs;
  L.forEach(n => n.read = 1);
  setTimeout(() => { drawTabs(); saveState(); }, 0);
  return { title: t('notifications'), body: L.length ? grp(L.map(n => row({ i: n.ic, c: n.c, h: `<span style="font-size:16px">${esc(tr(n.t))}</span>`, s: ago(n.ts > 0 ? n.ts : Date.now() + n.ts * 6e4), chev: false }))) : empty('bell', t('noNotifs'), '') };
};
P.help = () => ({
  title: t('help'),
  body: `${grp(FAQ.map((q, i) => `<div class="row tap" data-a="setf" data-k="q" data-v="${S.f.q === i ? -1 : i}" style="flex-direction:column;align-items:stretch;gap:6px"><div style="display:flex;align-items:center;gap:12px"><b style="flex:1;font-size:16.5px;font-weight:600">${tr(q[0])}</b><span class="chev" style="transform:rotate(${S.f.q === i ? 90 : 0}deg);transition:.2s">${ic('chevR', 16)}</span></div>${S.f.q === i ? `<p style="color:var(--fg2);font-size:15.5px">${tr(q[1])}</p>` : ''}</div>`))}
  <section>${sech(t('compliance'))}${grp(['c1', 'c2', 'c3', 'c4', 'c5', 'c6'].map(k => row({ i: 'check', c: '#34c759', h: `<span style="font-size:15.5px;font-weight:500">${t('cmp_' + k)}</span>`, chev: false })))}</section>
  <section>${sech(t('contactUs'))}${grp([row({ i: 'phone', c: '#34c759', h: t('hotline'), r: '<span style="user-select:all">+94 11 000 0000</span>', chev: false }), row({ i: 'chat', c: '#007aff', h: 'support@zfarm.example', chev: false })])}</section>
  <section>${grp([row({ i: 'info', c: '#8e8e93', h: t('about'), s: t('aboutSub'), a: 'go', d: 'data-p="about"' }), row({ i: 'lock', c: '#8e8e93', h: t('privacy'), a: 'go', d: 'data-p="about"' })])}</section>`
});
P.about = () => ({
  title: t('about'),
  body: `<div class="card" style="text-align:center;display:flex;flex-direction:column;gap:8px;align-items:center"><img src="icons/apple-touch-icon.png" alt="ZFARM" style="width:68px;height:68px;border-radius:17px;box-shadow:0 8px 20px rgba(27,122,51,.25)"><div class="brand" style="font-size:36px">ZFARM</div><b>${t('tagline')}</b><span class="pm">v2.0 · iOS Web App · ${t('prototype')}</span></div>
  <div class="infobox">${ic('info', 20)}<div>${t('prototypeNote')}</div></div>
  <div class="card"><div class="kv"><span>${t('commissionLabel')}</span><b>${S.commission}%</b></div><div class="kv"><span>${t('currency')}</span><b>LKR</b></div><div class="kv"><span>${t('languages')}</span><b>EN · සිං · த</b></div><div class="kv"><span>${t('districts')}</span><b>25</b></div></div>`
});

/* ---- Settings (with Appearance Auto/Light/Dark, Install App, Reset Demo Data) ---- */
P.settings = () => ({
  title: t('settings'),
  body: `${S.authed ? `<section><div class="ftr" style="padding:0 4px 6px">${t('accountLbl')}</div>${grp([
    row({ i: 'user', c: '#34c759', h: esc(S.user.username ? '@' + S.user.username : S.user.name || t('member')), s: esc([S.user.email, S.user.phone].filter(Boolean).join(' · ')), r: S.user.provider ? pill(S.user.provider === 'google' ? 'Google' : S.user.provider === 'phone' ? 'OTP' : 'Email', 'info') : '', chev: false }),
    `<div class="row tap" data-a="dpMenu" role="button" tabindex="0">${userAvatarHtml('sm', 20)}<div class="rt"><div class="r1">${t('profilePhoto')}</div><div class="r2">${S.user.photo ? (S.user.photo === S.user.googlePhoto ? t('googleDpDefault') : t('customDp')) : t('uploadPhoto')}</div></div><span class="chev">${ic('chevR', 16)}</span></div>`
  ])}</section>` : ''}
  <section><div class="ftr" style="padding:0 4px 6px">${t('appearance')}</div>${seg([['system', t('theme_system')], ['light', t('theme_light')], ['dark', t('theme_dark')]], S.theme, 'theme', 'setTheme')}<p class="ftr">${t('themeSub')}</p></section>
  <section><div class="ftr" style="padding:0 4px 6px">${t('language')}</div><div class="lang3">${[['en', 'English'], ['si', 'සිංහල'], ['ta', 'தமிழ்']].map(([k, l]) => `<button class="${S.lang === k ? 'on' : ''}" data-a="lang" data-k="${k}"><span>${l}</span>${S.lang === k ? ic('check', 20) : ''}</button>`).join('')}</div><p class="ftr">${t('langNote')}</p></section>
  <section><div class="ftr" style="padding:0 4px 6px">${t('defaultDistrict')}</div>${grp([row({ i: 'pin', c: '#ff9500', h: dN(S.district), a: 'pickDistrict' })])}</section>
  <section>${grp([
    isStandalone() ? row({ i: 'check', c: '#34c759', h: t('installApp'), s: t('installedNote'), chev: false }) : row({ i: 'download', c: '#007aff', h: t('installApp'), s: t('installSub'), a: 'promptInstall' }),
    switchRow(t('lowData'), S.lowData, 'toggleLow')
  ])}<p class="ftr">${t('lowDataSub')}</p></section>
  <section><div class="ftr" style="padding:0 4px 6px">${t('notifSettings')}</div>${grp([['orders', t('np_orders')], ['prices', t('np_prices')], ['weather', t('np_weather')], ['promos', t('np_promos')]].map(([k, l]) => switchRow(l, S.notifPrefs[k], 'togglePref', `data-k="${k}"`)))}</section>
  <section><div class="ftr" style="padding:0 4px 6px">${t('verification')}</div>${grp([row({ i: 'shield', c: '#34c759', h: t('nicVerification'), s: S.verif === 2 && S.verifData ? `${t('nicVerified')} · ${esc(S.verifData.nicMasked || '')}` : S.verif === 1 ? t('nicSubmitted') : t('nicSub'), r: S.verif === 2 ? pill(ic('shield', 12) + t('nicVerified'), 'ok') : S.verif === 1 ? pill(t('inReview'), 'warn') : pill(t('notVerified'), 'info'), a: 'go', d: 'data-p="verifyNic"' }), row({ i: 'lock', c: '#8e8e93', h: t('security'), s: t('securitySub'), chev: false })])}</section>
  <section><div class="ftr" style="padding:0 4px 6px">${t('dataStorage')}</div>${grp([row({ i: 'trash', c: '#ff3b30', h: `<span style="color:var(--red)">${t('resetData')}</span>`, s: t('dataSavedLocal'), a: 'confirmReset', chev: false })])}</section>`
});
A.setTheme = d => { haptic(8); applyTheme(d.v); refresh(); };
A.lang = d => { S.lang = d.k; store.set('zf_lang', d.k); document.documentElement.lang = d.k; refresh(); };
A.toggleLow = () => { S.lowData = S.lowData ? 0 : 1; store.set('zf_low', String(S.lowData)); refresh(); };
A.togglePref = d => { S.notifPrefs[d.k] = S.notifPrefs[d.k] ? 0 : 1; refresh(); };
A.confirmReset = () => {
  actionSheet({
    title: t('resetData'),
    message: t('resetDataMsg'),
    actions: [{ label: t('resetData'), destructive: true, run: resetAllData }]
  });
};
/* ---- NIC Verification & Verified Badge ---- */
function nicHintHtml(val) {
  const n = normalizeNic(val);
  if (!n) return `<span>${t('nicFormatHint')}</span>`;
  const kind = nicType(n);
  if (kind === 'old') return `${ic('check', 14)}<span>${t('nicValidOld')}</span>`;
  if (kind === 'new') return `${ic('check', 14)}<span>${t('nicValidNew')}</span>`;
  return `${ic('info', 14)}<span>${t('nicInvalid')}</span>`;
}
function nicHintCls(val) {
  const n = normalizeNic(val);
  if (!n) return '';
  return isValidLkNic(n) ? 'ok' : 'err';
}
function nicStatusPill() {
  if (S.verif === 2) return pill(ic('shield', 12) + t('nicVerified'), 'ok');
  if (S.verif === 1) return pill(t('inReview'), 'warn');
  return pill(t('notVerified'), 'info');
}
P.verifyNic = () => {
  const st = S.verif || 0;
  const vd = S.verifData || {};
  if (st === 2) {
    const dt = vd.verifiedAt ? fmtD(iso(new Date(vd.verifiedAt))) : fmtD(iso(new Date()));
    return {
      title: t('nicVerification'),
      body: `<div class="nic-hero is-verified">
        <div class="nic-badge-lg ok">${ic('shield', 34)}</div>
        <h2 style="font-size:22px">${t('verifiedBadge')}</h2>
        ${pill(ic('check', 12) + t('nicVerified'), 'ok')}
        <p class="pm" style="font-size:14px;text-align:center;max-width:300px">${t('nicBadgeEarned')}</p>
      </div>
      ${grp([
        row({ h: t('nicStatus'), r: pill(t('nicVerified'), 'ok'), chev: false }),
        row({ h: t('fullName'), r: `<b>${esc(vd.name || S.user.name || t('member'))}</b>`, chev: false }),
        row({ h: t('nicMaskedLbl'), r: `<b style="font-variant-numeric:tabular-nums">${esc(vd.nicMasked || '—')}</b>`, chev: false }),
        row({ h: t('listingType'), r: esc(vd.nicType === 'new' ? t('nicTypeNew') : t('nicTypeOld')), chev: false }),
        row({ h: t('verifiedOn'), r: esc(dt), chev: false })
      ])}
      <section>
        <div class="ftr" style="padding:0 4px 6px">${t('nicBadgeWhere')}</div>
        ${grp([
          row({ i: 'user', c: '#34c759', h: t('nicWhere1'), r: vBadge(16), chev: false }),
          row({ i: 'bag', c: '#007aff', h: t('nicWhere2'), r: vBadge(16), chev: false }),
          row({ i: 'box', c: '#ff9500', h: t('nicWhere3'), r: vBadge(16), chev: false })
        ])}
      </section>
      <p class="ftr">${t('nicPrivacy')}</p>
      <button class="btn gray" data-a="resetNicDemo">${t('nicResetDemo')}</button>`
    };
  }
  if (st === 1) {
    const imgs = [['front', t('nicFront')], ['back', t('nicBack')], ['selfie', t('nicSelfie')]].filter(([k]) => vd[k]);
    return {
      title: t('nicVerification'),
      body: `<div class="nic-hero is-review">
        <div class="nic-badge-lg warn">${ic('clock', 32)}</div>
        <h2 style="font-size:21px">${t('inReview')}</h2>
        ${pill(t('inReview'), 'warn')}
        <p class="pm" style="font-size:13.5px;text-align:center;max-width:310px">${t('nicReviewNote')}</p>
      </div>
      ${grp([
        row({ h: t('nicStatus'), r: pill(t('inReview'), 'warn'), chev: false }),
        row({ h: t('fullName'), r: `<b>${esc(vd.name || '—')}</b>`, chev: false }),
        row({ h: t('nicMaskedLbl'), r: `<b style="font-variant-numeric:tabular-nums">${esc(vd.nicMasked || '—')}</b>`, chev: false }),
        row({ h: t('listingType'), r: esc(vd.nicType === 'new' ? t('nicTypeNew') : t('nicTypeOld')), chev: false })
      ])}
      ${imgs.length ? `<div class="nic-preview-grid">${imgs.map(([k, lbl]) => `<div class="nic-prev"><img src="${vd[k]}" alt="${esc(lbl)}"><span>${esc(lbl)}</span></div>`).join('')}</div>` : ''}
      <button class="btn" data-a="approveNicDemo">${ic('shield', 20)}${t('nicApproveDemo')}</button>
      <button class="btn gray" data-a="resetNicDemo">${t('nicResetDemo')}</button>
      <p class="ftr">${t('nicPrivacy')}</p>`
    };
  }
  if (S.f.nicName === undefined) S.f.nicName = S.user.name || '';
  if (S.f.nicNum === undefined) S.f.nicNum = '';
  const err = S.f.err || [];
  const upTile = (k, lbl, sub, wide = false) => {
    const src = S.f['nic_' + k];
    return `<label class="nic-up ${wide ? 'wide' : ''} ${src ? 'has' : ''} ${err.includes(k) ? 'err' : ''}">
      ${src
        ? `<img src="${src}" alt="${esc(lbl)}"><div class="nic-up-cap"><span>${esc(lbl)}</span><span>${t('nicRetake')}</span></div>`
        : `<span style="color:var(--accent);display:flex">${ic('camera', 26)}</span><span class="nic-up-lbl">${esc(lbl)}</span>${sub ? `<span class="nic-up-sub">${esc(sub)}</span>` : ''}`}
      <input type="file" accept="image/*" hidden data-on="nicImg" data-k="${k}">
    </label>`;
  };
  const numVal = S.f.nicNum || '';
  return {
    title: t('nicVerification'),
    body: `<div class="nic-hero">
      <div class="nic-badge-lg idle">${ic('shield', 32)}</div>
      <h2 style="font-size:21px">${t('verifiedBadge')}</h2>
      <p class="pm" style="font-size:13.5px;text-align:center;max-width:300px">${t('nicBadgePreview')}</p>
    </div>
    ${fld(t('nicNameLabel'), `<input class="in ${err.includes('nicName') ? 'err' : ''}" id="nicName" data-on="nicName" placeholder="${esc(t('fullNamePh'))}" value="${esc(S.f.nicName)}" autocomplete="name">`)}
    <div class="fld">
      <span>${t('nicNumber')}</span>
      <input class="in ${err.includes('nicNum') ? 'err' : ''}" id="nicNum" data-on="nicNum" placeholder="${esc(t('nicPh'))}" value="${esc(numVal)}" maxlength="12" autocapitalize="characters" autocomplete="off" spellcheck="false">
      <div id="nicHint" class="nic-hint ${nicHintCls(numVal)}">${nicHintHtml(numVal)}</div>
    </div>
    <section>
      <div class="ftr" style="padding:0 4px 8px">${t('pf_photos')}</div>
      <div class="nic-uploads">
        ${upTile('front', t('nicFront'), t('pf_addPhoto'))}
        ${upTile('back', t('nicBack'), t('pf_addPhoto'))}
        ${upTile('selfie', t('nicSelfie'), t('nicSelfieOpt'), true)}
      </div>
    </section>
    <div class="infobox">${ic('lock', 18)}<div>${t('nicPrivacy')}</div></div>
    <button class="btn" data-a="submitNic">${ic('shield', 20)}${t('nicSubmitBtn')}</button>`
  };
};
I.nicName = el => {
  S.f.nicName = el.value;
  el.classList.remove('err');
};
I.nicNum = el => {
  const clean = normalizeNic(el.value).slice(0, 12);
  if (el.value !== clean) el.value = clean;
  S.f.nicNum = clean;
  el.classList.remove('err');
  const h = $('#nicHint');
  if (h) {
    h.className = 'nic-hint ' + nicHintCls(clean);
    h.innerHTML = nicHintHtml(clean);
  }
};
I.nicImg = async el => {
  const file = el.files && el.files[0];
  if (!file) return;
  const k = el.dataset.k;
  const data = await compress(file, S.lowData ? 640 : 960);
  if (!data) { toast('Could not load photo', 'info'); return; }
  S.f['nic_' + k] = data;
  if (Array.isArray(S.f.err)) S.f.err = S.f.err.filter(x => x !== k);
  refresh();
  toast(t(k === 'front' ? 'nicFront' : k === 'back' ? 'nicBack' : 'nicSelfie'), 'check');
};
A.submitNic = () => {
  const name = String(S.f.nicName || '').trim();
  const num = normalizeNic(S.f.nicNum || '');
  const err = [];
  if (name.length < 2) err.push('nicName');
  if (!isValidLkNic(num)) err.push('nicNum');
  if (!S.f.nic_front) err.push('front');
  if (!S.f.nic_back) err.push('back');
  if (err.length) {
    S.f.err = err;
    refresh();
    if (err.includes('nicName')) toast(t('nicNeedName'), 'info');
    else if (err.includes('nicNum')) toast(t('nicInvalid'), 'info');
    else toast(t('nicUploadReq'), 'info');
    return;
  }
  S.verif = 1;
  S.verifData = {
    name,
    nicMasked: maskNic(num),
    nicType: nicType(num),
    front: S.f.nic_front,
    back: S.f.nic_back,
    selfie: S.f.nic_selfie || '',
    submittedAt: Date.now(),
    verifiedAt: null
  };
  if (!S.user.name) S.user.name = name;
  syncMyVerified();
  S.f = {};
  saveState();
  notify('shield', '#ff9500', ['NIC submitted for verification review.', 'තහවුරු කිරීමේ සමාලෝචනයට NIC ඉදිරිපත් කළා.', 'சரிபார்ப்பு பரிசீலனைக்கு NIC சமர்ப்பிக்கப்பட்டது.']);
  refresh();
  toast(t('nicSubmitted'), 'shield');
};
A.approveNicDemo = () => {
  haptic(14);
  if (!S.verifData) return;
  S.verif = 2;
  S.verifData.verifiedAt = Date.now();
  syncMyVerified();
  saveState();
  notify('shield', '#34c759', ['Your NIC is verified! Your Verified Shield Badge is now active.', 'ඔබේ NIC තහවුරු කළා! තහවුරු කළ පලිහ ලාංඡනය දැන් සක්‍රීයයි.', 'உங்கள் NIC சரிபார்க்கப்பட்டது! கேடய பேட்ஜ் இப்போது செயலில் உள்ளது.']);
  refresh();
  toast(t('nicApprovedToast'), 'shield');
};
A.resetNicDemo = () => {
  actionSheet({
    title: t('nicResetDemo'),
    message: t('nicSub'),
    actions: [{
      label: t('nicResetDemo'),
      destructive: true,
      run: () => {
        S.verif = 0;
        S.verifData = null;
        syncMyVerified();
        S.f = {};
        saveState();
        refresh();
        toast(t('nicResetDone'), 'info');
      }
    }]
  });
};
A.verifSheet = () => go('verifyNic');
I.doc = el => { if (!el.files[0]) return; const a = S.f.docs || (S.f.docs = []); if (!a.includes(el.dataset.k)) a.push(el.dataset.k); toast(el.files[0].name.slice(0, 28), 'check'); reSheet(); };
A.verifSubmit = () => go('verifyNic');

/* ---- More tab ---- */
const ROLES = ['buyer', 'seller', 'owner', 'driver'];
const ROLE_META = {
  buyer: { i: 'cart', c: '#34c759' },
  seller: { i: 'bag', c: '#007aff' },
  owner: { i: 'tractor', c: '#ff9500' },
  driver: { i: 'truck', c: '#af52de' }
};
P.more = () => {
  const unread = S.chats.reduce((a, c) => a + c.unread, 0);
  const curR = ROLE_META[S.role] || ROLE_META.buyer;
  const open = !!S.f.roleOpen;
  const roleSwitcher = `<div class="group ${open ? 'dd-open' : ''}">
    <div class="row tap wi" data-a="toggleRoleDD" role="button" tabindex="0" aria-expanded="${open}">
      <span class="ibox" style="background:${curR.c}">${ic(curR.i, 18)}</span>
      <div class="rt"><div class="r1">${t('accountMode')}</div></div>
      <div class="rr" style="font-weight:500">${t('role_' + S.role)}</div>
      <span class="dd-chev">${ic('chevD', 18)}</span>
    </div>
    <div class="dd-list">
      <div class="dd-inner">
        ${ROLES.map(r => {
          const m = ROLE_META[r];
          const on = S.role === r;
          return `<div class="row tap wi ${on ? 'on' : ''}" data-a="setRole" data-v="${r}" role="option" aria-selected="${on}" tabindex="${open ? 0 : -1}">
            <span class="ibox" style="background:${m.c}">${ic(m.i, 17)}</span>
            <div class="rt"><div class="r1">${t('role_' + r)}</div></div>
            ${on ? `<span class="dd-check">${ic('check', 19)}</span>` : ''}
          </div>`;
        }).join('')}
      </div>
    </div>
  </div>`;
  const displayName = S.authed ? esc(S.user.username ? '@' + S.user.username : (S.user.name || t('member'))) : t('guest');
  const displaySub = S.verif === 2
    ? `<span style="color:var(--ok);font-weight:500">${t('verifiedBadge')}</span>`
    : S.authed
      ? esc(S.user.email || S.user.phone || t('member'))
      : t('loginPrompt');
  return {
    title: t('nav_more'),
    right: `<button class="navbtn ib" data-a="go" data-p="settings" aria-label="${t('settings')}">${ic('gear', 22)}</button>`,
    body: `<div class="card tap" data-a="${S.authed ? 'go' : 'showLogin'}" data-p="settings" role="button" tabindex="0" style="display:flex;align-items:center;gap:14px"><div class="av-edit-wrap" data-a="dpMenu" role="button" tabindex="0" aria-label="${esc(t('changePhoto'))}">${userAvatarHtml('lg', 30)}<span class="av-cam">${ic('camera', 13)}</span></div><div style="flex:1;min-width:0"><div class="nic-name-row"><b style="font-size:19px">${displayName}</b>${S.verif === 2 ? vBadge(18) : ''}</div><div class="pm" style="font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${displaySub}</div></div>${ic('chevR', 16)}</div><input type="file" id="dpInput" accept="image/*" hidden data-on="dpImg">
    <section><div class="ftr" style="padding:0 4px 6px">${t('accountMode')}</div>${roleSwitcher}<p class="ftr">${t('modeNote')}</p>${S.role !== 'buyer' ? `<div style="margin-top:10px">${grp([row({ i: 'chart', c: '#007aff', h: t('openDashboard') + ': ' + t('role_' + S.role), a: 'go', d: `data-p="${DASH[S.role]}"` })])}</div>` : ''}</section>
    ${grp([
      row({ i: 'wallet', c: '#1b7a33', h: t('walletTitle'), s: t('wAvailBalance'), r: `<b style="color:var(--ok);font-size:14px">${walletBalText()}</b>`, a: 'go', d: 'data-p="wallet"' }),
      row({ i: 'list', c: '#ff9500', h: t('myOrders'), r: S.orders.length || '', a: 'go', d: 'data-p="orders"' }),
      row({ i: 'cal', c: '#34c759', h: t('myBookings'), r: S.bookings.length || '', a: 'go', d: 'data-p="bookings"' }),
      row({ i: 'pin', c: '#ff3b30', h: t('shippingAddr'), s: getDefaultAddr() ? `${esc(getDefaultAddr().city)}, ${dN(getDefaultAddr().district)}` : '', r: S.addresses.length || '', a: 'go', d: 'data-p="addresses"' }),
      row({ i: 'shield', c: '#34c759', h: t('nicVerification'), s: S.verif === 2 && S.verifData ? esc(S.verifData.nicMasked) : S.verif === 1 ? t('inReview') : t('verifiedBadge'), r: nicStatusPill(), a: 'go', d: 'data-p="verifyNic"' }),
      row({ i: 'heart', c: '#ff3b30', h: t('wishlist'), a: 'go', d: 'data-p="wish"' }),
      row({ i: 'chat', c: '#007aff', h: t('messages'), r: unread ? pill(unread, 'red') : '', a: 'go', d: 'data-p="messages"' }),
      row({ i: 'bell', c: '#af52de', h: t('notifications'), r: S.notifs.filter(n => !n.read).length || '', a: 'go', d: 'data-p="notifs"' })
    ])}
    <section><div class="ftr" style="padding:0 4px 6px">${t('smartAgri')}</div>${grp([
      row({ i: 'spark', c: '#34c759', h: t('cropDoctor'), a: 'go', d: 'data-p="disease"' }),
      row({ i: 'chart', c: '#007aff', h: t('prices'), a: 'go', d: 'data-p="prices"' }),
      row({ i: 'sun', c: '#ff9500', h: t('weather'), a: 'go', d: 'data-p="weather"' }),
      row({ i: 'leaf', c: '#30b0c7', h: t('harvest'), a: 'go', d: 'data-p="harvest"' }),
      row({ i: 'users', c: '#af52de', h: t('pool'), a: 'go', d: 'data-p="pool"' }),
      row({ i: 'box', c: '#ff3b30', h: t('bulk'), a: 'go', d: 'data-p="bulk"' }),
      row({ i: 'wrench', c: '#8e8e93', h: t('services'), a: 'go', d: 'data-p="services"' }),
      row({ i: 'book', c: '#5856d6', h: t('guides'), a: 'go', d: 'data-p="guides"' })
    ])}</section>
    ${grp([
      row({ i: 'moon', c: '#5856d6', h: t('appearance'), r: t('theme_' + S.theme), a: 'go', d: 'data-p="settings"' }),
      row({ i: 'globe', c: '#007aff', h: t('language'), r: { en: 'English', si: 'සිංහල', ta: 'தமிழ்' }[S.lang], a: 'go', d: 'data-p="settings"' }),
      row({ i: 'help', c: '#34c759', h: t('help'), a: 'go', d: 'data-p="help"' }),
      S.authed ? row({ i: 'logout', c: '#8e8e93', h: t('logout'), a: 'confirmLogout', chev: false }) : row({ i: 'user', c: '#34c759', h: t('login'), a: 'showLogin', chev: false })
    ])}`
  };
};
A.toggleRoleDD = () => {
  haptic(6);
  S.f.roleOpen = !S.f.roleOpen;
  const g = $('.dd-list') && $('.dd-list').closest('.group');
  if (g) {
    g.classList.toggle('dd-open', !!S.f.roleOpen);
    const btn = g.querySelector('[data-a="toggleRoleDD"]');
    if (btn) btn.setAttribute('aria-expanded', String(!!S.f.roleOpen));
    g.querySelectorAll('.dd-inner .row').forEach(r => r.setAttribute('tabindex', S.f.roleOpen ? '0' : '-1'));
  } else {
    refresh();
  }
};
A.setRole = d => {
  haptic(8);
  S.role = d.v;
  S.f.roleOpen = false;
  refresh();
  toast(t('role_' + d.v), ROLE_META[d.v].i);
};
A.confirmLogout = () => {
  actionSheet({
    title: t('logout'),
    message: t('confirmLogoutMsg'),
    actions: [{ label: t('logout'), destructive: true, run: () => { S.authed = false; S.user = { name: '', username: '', email: '', phone: '', provider: '', photo: '', googlePhoto: '' }; saveState(); refresh(); toast(t('loggedOut'), 'logout'); } }]
  });
};

/* ---- Seller / Owner / Driver Dashboards ---- */
P.dashSeller = () => {
  const tb = S.f.t || 'ov', mine = S.products.filter(p => p.seller === 'me'), com = Math.round(S.gross * S.commission / 100), net = S.gross - com, avail = net - S.withdrawn;
  const low = mine.filter(p => p.stock < 20);
  let body = '';
  if (tb === 'ov') body = `<div class="kpis"><div class="kpi"><span>${t('grossSales')}</span><b>${lkr(S.gross)}</b><small>+12% ${t('vsLast')}</small></div><div class="kpi"><span>${t('orders')}</span><b>${S.sOrders.length}</b><small>${S.sOrders.filter(o => o.st === 0).length} ${t('new')}</small></div><div class="kpi"><span>${t('netEarnings')}</span><b>${lkr(net)}</b></div><div class="kpi"><span>${t('activeListings')}</span><b>${mine.filter(p => isMarketLive(p)).length}</b></div></div>
    <div class="card"><b>${t('salesChart')}</b><div style="margin-top:8px">${barChart([32000, 18000, 45000, 27000, 60000, 38000, 52000], dayLabels())}</div></div>
    ${low.length ? `<section>${sech(t('lowStock'))}${grp(low.map(p => row({ i: 'info', c: '#ff9500', h: pN(p), s: `${p.stock} ${uN(p.unit)} ${t('left')}`, r: pill(t('restock'), 'warn'), a: 'setf', d: 'data-k="t" data-v="prod"' })))}</section>` : ''}
    ${grp([row({ i: 'star', c: '#ff9f0a', h: t('buyerReviews'), a: 'revSheet' }), row({ i: 'user', c: '#8e8e93', h: t('storeProfile'), a: 'storeSheet' })])}`;
  if (tb === 'prod') body = `<button class="btn" data-a="tab" data-k="add">${ic('plus', 20)}${t('addListing')}</button>${mine.length ? mine.map(p => `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;gap:12px;align-items:center"><div style="width:54px;flex:none">${pArt(p)}</div><div style="flex:1;min-width:0"><b>${pN(p)}</b><div class="pm" style="font-size:13.5px">${lkr(p.price)}/${uN(p.unit)}</div></div><span id="stk-pill-${p.id}">${p.stock <= 0 ? pill(t('soldOut'), 'red') : pill(p.live ? t('live') : t('paused'), p.live ? 'ok' : 'warn')}</span></div><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><div class="stepper"><button data-a="stk" data-id="${p.id}" data-n="-10" aria-label="-10">${ic('minus', 16)}</button><input class="step-in wide" type="number" inputmode="numeric" min="0" value="${p.stock}" data-on="stkIn" data-id="${p.id}" onfocus="this.select()" aria-label="${t('stock')}"><button data-a="stk" data-id="${p.id}" data-n="10" aria-label="+10">${ic('plus', 16)}</button></div><span id="stk-lbl-${p.id}" class="pm">${p.stock <= 0 ? `<b style="color:var(--red)">${t('soldOutRemoved')}</b>` : `${uN(p.unit)} ${t('inStock')}${p.stock < 20 ? ` · <b style="color:var(--warn)">${t('lowStock')}</b>` : ''}`}</span></div><div class="btns"><button class="btn sm gray" data-a="pauseP" data-id="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>${p.live ? t('pause') : t('resume')}</button><button class="btn sm red" data-a="askDelP" data-id="${p.id}">${ic('trash', 16)}${t('delete')}</button></div></div>`).join('') : empty('box', t('noListings'), '')}`;
  if (tb === 'ord') body = S.sOrders.map(o => `<div class="card" style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;align-items:center"><b>${o.id}</b>${pill(o.st < 0 ? t('rejected') : t('st' + o.st), o.st < 0 ? 'red' : STC[o.st])}</div><div class="pm" style="font-size:14px">${esc(o.buyer)}<br>${esc(o.items)} · <b style="color:var(--fg)">${lkr(o.amt)}</b></div>${o.st === 0 ? `<div class="btns"><button class="btn sm red" data-a="sord" data-id="${o.id}" data-s="-1">${t('reject')}</button><button class="btn sm" data-a="sord" data-id="${o.id}" data-s="1">${t('accept')}</button></div>` : o.st > 0 && o.st < 4 ? `<button class="btn sm tint" data-a="sord" data-id="${o.id}" data-s="${o.st + 1}">${t('markAs')}: ${t('st' + (o.st + 1))}</button>` : ''}</div>`).join('');
  if (tb === 'earn') body = `<div class="card"><div class="kv"><span>${t('grossSales')}</span><b>${lkr(S.gross)}</b></div><div class="kv"><span>${t('platformCommission')} (${S.commission}%)</span><b>−${lkr(com)}</b></div><div class="kv tot"><span>${t('netEarnings')}</span><b>${lkr(net)}</b></div><div class="kv"><span>${t('withdrawn')}</span><b>−${lkr(S.withdrawn)}</b></div><div class="kv"><span>${t('available')}</span><b style="color:var(--ok)">${lkr(avail)}</b></div></div><button class="btn" data-a="wdSheet" ${avail >= 1000 ? '' : 'disabled'}>${ic('wallet', 20)}${t('withdraw')}</button><section>${sech(t('history'))}${grp([...S.wlog.map(w => row({ i: 'wallet', c: '#007aff', h: t('withdrawal'), s: ago(w.ts > 0 ? w.ts : Date.now() + w.ts * 6e4), r: `<b style="color:var(--fg)">−${lkr(w.amt)}</b>`, chev: false })), row({ i: 'chart', c: '#34c759', h: t('salesToDate'), r: `<b style="color:var(--fg)">${lkr(S.gross)}</b>`, chev: false })])}</section><p class="ftr">${t('commissionNote')}</p>`;
  return { title: t('role_seller'), body: `${seg([['ov', t('overview')], ['prod', t('products')], ['ord', t('orders')], ['earn', t('earnings')]], tb, 't')}${body}` };
};
A.stk = d => {
  const p = findP(d.id);
  const res = setProductStock(p, p.stock + +d.n);
  if (res.becameSoldOut) toast(t('soldOutRemoved'), 'info');
  else if (res.cameBack) toast(t('backInMarket'), 'check');
  refresh();
};
I.stkIn = (el, ev) => {
  const p = findP(el.dataset.id);
  if (!p) return;
  const raw = String(el.value).replace(/\D/g, '');
  if (!raw) {
    if (ev.type === 'change') {
      el.value = 0;
      const res = setProductStock(p, 0);
      if (res.becameSoldOut) toast(t('soldOutRemoved'), 'info');
      const lbl = $(`#stk-lbl-${p.id}`);
      if (lbl) lbl.innerHTML = `<b style="color:var(--red)">${t('soldOutRemoved')}</b>`;
      const sp = $(`#stk-pill-${p.id}`);
      if (sp) sp.innerHTML = pill(t('soldOut'), 'red');
      saveState();
    }
    return;
  }
  const n = Math.max(0, parseInt(raw, 10) || 0);
  if (ev.type === 'change') el.value = n;
  const res = setProductStock(p, n);
  if (res.becameSoldOut && ev.type === 'change') toast(t('soldOutRemoved'), 'info');
  else if (res.cameBack) toast(t('backInMarket'), 'check');
  const lbl = $(`#stk-lbl-${p.id}`);
  if (lbl) lbl.innerHTML = p.stock <= 0 ? `<b style="color:var(--red)">${t('soldOutRemoved')}</b>` : `${uN(p.unit)} ${t('inStock')}${p.stock < 20 ? ` · <b style="color:var(--warn)">${t('lowStock')}</b>` : ''}`;
  const sp = $(`#stk-pill-${p.id}`);
  if (sp) sp.innerHTML = p.stock <= 0 ? pill(t('soldOut'), 'red') : pill(p.live ? t('live') : t('paused'), p.live ? 'ok' : 'warn');
  saveState();
};
A.pauseP = d => {
  const p = findP(d.id);
  if (p.stock <= 0) { toast(t('restockToList'), 'info'); return; }
  p.live = !p.live;
  refresh();
};
A.askDelP = d => {
  const p = findP(d.id);
  actionSheet({
    title: tr(p.name),
    message: t('confirmDeleteMsg'),
    actions: [{ label: t('confirmDelete'), destructive: true, run: () => { S.products = S.products.filter(x => x.id != d.id); refresh(); toast(t('deleted'), 'trash'); } }]
  });
};
A.sord = d => {
  const o = S.sOrders.find(x => x.id === d.id);
  const prev = o.st;
  o.st = +d.s;
  // Deduct seller stock automatically when an order is accepted
  if (prev === 0 && o.st === 1) {
    const m = String(o.items).match(/^(.+?)\s+(\d+)/);
    if (m) {
      const name = norm(m[1]).trim(), qty = parseInt(m[2], 10) || 0;
      const prod = S.products.find(p => p.seller === 'me' && (norm(tr(p.name)).includes(name) || (Array.isArray(p.name) && norm(p.name[0]).includes(name))));
      if (prod && qty > 0) {
        const res = setProductStock(prod, prod.stock - qty);
        if (res.becameSoldOut) {
          notify('box', '#ff3b30', [`${tr(prod.name)}: sold out & removed from market`, `${tr(prod.name)}: විකිණී අවසන් · වෙළඳපොළෙන් ඉවත් කළා`, `${tr(prod.name)}: விற்றுத் தீர்ந்தது · சந்தையிலிருந்து நீக்கப்பட்டது`]);
          toast(t('soldOutRemoved'), 'info');
        }
      }
    }
  }
  if (o.st === 4) { S.gross += o.amt; toast(t('earningsAdded') + ' ' + lkr(o.amt), 'wallet'); }
  refresh();
};
A.wdSheet = () => {
  const av = S.gross - Math.round(S.gross * S.commission / 100) - S.withdrawn;
  S.f.wd = Math.floor(av / 1000) * 1000;
  S.f.wdDest = S.f.wdDest || 'wallet';
  sheet(() => shead(t('withdraw')) + `<div class="sbody">
    <div class="card"><div class="kv"><span>${t('available')}</span><b>${lkr(av)}</b></div></div>
    ${fld(t('amount') + ' (LKR)', `<input class="in" type="number" inputmode="numeric" data-f="wd" value="${S.f.wd}">`)}
    <section><div class="ftr" style="padding:0 4px 6px">${t('wPayTo')}</div>${grp([
      radioRow(t('wDestWallet'), t('walletTitle') + ' · ' + lkr(walletBalance()), S.f.wdDest === 'wallet', 'setfs', 'data-k="wdDest" data-v="wallet"'),
      radioRow(t('wDestBank'), t('payoutNote'), S.f.wdDest === 'bank', 'setfs', 'data-k="wdDest" data-v="bank"')
    ])}</section>
    <button class="btn" data-a="doWd" data-av="${av}">${t('requestWithdrawal')}</button>
  </div>`);
};
A.doWd = d => {
  const a = +S.f.wd;
  if (!(a >= 1000) || a > +d.av) { toast(t('invalidAmount'), 'info'); return; }
  const toWallet = S.f.wdDest !== 'bank';
  S.withdrawn += a;
  S.wlog.unshift({ amt: a, ts: Date.now(), to: toWallet ? 'wallet' : 'bank' });
  if (toWallet) {
    const ref = 'SLR-' + (10000 + S.nextId++);
    walletCredit(a, 'earning', ['Seller earnings payout', 'විකුණුම් ආදායම් මාරුව', 'விற்பனையாளர் வருமானம்'], ref, 'seller', t('wInstant'));
    notify('wallet', '#34c759', [`${lkr(a)} added from Seller Earnings`, `විකුණුම් ආදායමෙන් ${lkr(a)} පසුම්බියට එක් කළා`, `விற்பனையாளர் வருமானத்திலிருந்து ${lkr(a)} சேர்க்கப்பட்டது`]);
  }
  sheetClose();
  refresh();
  toast(toWallet ? `${t('earningsAdded')} ${lkr(a)}` : t('withdrawalRequested'), 'wallet');
};
A.revSheet = () => sheet(() => shead(t('buyerReviews')) + `<div class="sbody">${grp([0, 1, 2].map(i => row({ h: `<b style="font-size:15px">${REVNAMES[i]}</b> <span style="color:#ff9f0a">★★★★★</span>`, s: tr(REVIEWS[i]), chev: false })))}</div>`);
A.storeSheet = () => sheet(() => { const s = findS('me'); return shead(t('storeProfile')) + `<div class="sbody">${grp([row({ h: t('businessName'), r: `<span class="nic-name-row"><b>${esc(s.name)}</b>${s.v ? vBadge(15) : ''}</span>`, chev: false }), row({ h: t('district'), r: dN(s.district), chev: false }), row({ h: t('phone'), r: esc(s.ph), chev: false }), row({ h: t('verification'), r: nicStatusPill(), chev: false })])}<button class="btn gray" data-a="verifGo">${t('nicVerification')}</button></div>`; });
A.verifGo = () => { sheetClose(); setTimeout(() => go('verifyNic'), 220); };

P.dashOwner = () => {
  const tb = S.f.t || 'ov', me = S.equip.filter(e => e.owner === 'me'), pend = S.eReqs.filter(r => r.st === 0);
  let body = '';
  if (tb === 'ov') body = `<div class="kpis"><div class="kpi"><span>${t('listings')}</span><b>${me.length}</b></div><div class="kpi"><span>${t('pendingRequests')}</span><b>${pend.length}</b></div><div class="kpi"><span>${t('rentalRevenue')}</span><b>${lkr(S.eEarn)}</b></div><div class="kpi"><span>${t('utilisation')}</span><b>64%</b></div></div><section>${sech(t('bookingRequests'))}${pend.length ? pend.map(r => `<div class="card" style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px"><b>${esc(r.who)}</b><div class="pm" style="font-size:14px">${eN(findE(r.eq))} · ${fmtD(iso(addDays(r.start)))} · ${r.days} ${uN('day')} · <b style="color:var(--fg)">${lkr(r.amt)}</b></div><div class="btns"><button class="btn sm red" data-a="ereq" data-id="${r.id}" data-s="2">${t('reject')}</button><button class="btn sm" data-a="ereq" data-id="${r.id}" data-s="1">${t('approve')}</button></div></div>`).join('') : `<p class="ftr">${t('noRequests')}</p>`}</section>`;
  if (tb === 'eq') body = `<button class="btn" data-a="go" data-p="eqForm">${ic('plus', 20)}${t('listEquip')}</button>${me.map(e => `<div class="card" style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;gap:12px;align-items:center"><div style="width:54px;flex:none">${eArt(e)}</div><div style="flex:1;min-width:0"><b>${eN(e)}</b><div class="pm" style="font-size:13.5px">${eqRate(e) || lkr(e.sale)}</div></div></div>${grp([switchRow(t('availableToBook'), e.avail !== false, 'togAvail', `data-id="${e.id}"`)])}<button class="btn sm gray" data-a="go" data-p="eq" data-id="${e.id}">${ic('cal', 16)}${t('availability')}</button></div>`).join('')}`;
  if (tb === 'earn') body = `<div class="card"><div class="kv"><span>${t('rentalRevenue')}</span><b>${lkr(S.eEarn)}</b></div><div class="kv"><span>${t('platformCommission')} (${S.commission}%)</span><b>−${lkr(Math.round(S.eEarn * S.commission / 100))}</b></div><div class="kv tot"><span>${t('netEarnings')}</span><b>${lkr(S.eEarn - Math.round(S.eEarn * S.commission / 100))}</b></div></div><p class="ftr">${t('commissionNote')}</p>`;
  return { title: t('role_owner'), body: `${seg([['ov', t('overview')], ['eq', t('myEquipment')], ['earn', t('earnings')]], tb, 't')}${body}` };
};
A.ereq = d => { const r = S.eReqs.find(x => x.id === d.id); r.st = +d.s; if (r.st === 1) { S.eEarn += r.amt; toast(t('bookingApprovedOwner'), 'check'); } refresh(); };
A.togAvail = d => { const e = findE(d.id); e.avail = e.avail === false; refresh(); };

P.dashDriver = () => {
  const tb = S.f.t || 'req'; let body = '';
  if (tb === 'req') body = S.tReqs.length ? S.tReqs.map(r => `<div class="card" style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;gap:8px"><b>${dN(r.from)} → ${dN(r.to)}</b><b>${lkr(r.fare)}</b></div><div class="pm" style="font-size:14px">${esc(r.goods)} · ${r.kg} kg · ~${km(r.from, r.to)} km</div><button class="btn sm" data-a="acceptTrip" data-id="${r.id}">${t('acceptTrip')}</button></div>`).join('') : empty('truck', t('noRequests'), '');
  else body = S.trips.length ? S.trips.map(r => `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;gap:8px"><b>${dN(r.from)} → ${dN(r.to)}</b>${pill(t('trip' + r.s), r.s === 3 ? 'ok' : 'info')}</div><div class="bar"><i style="width:${(r.s + 1) * 25}%"></i></div><div class="pm" style="font-size:14px">${esc(r.goods)} · ${r.kg} kg · ${lkr(r.fare)}</div>${r.s < 3 ? `<button class="btn sm tint" data-a="tripStep" data-id="${r.id}">${t('markAs')}: ${t('trip' + (r.s + 1))}</button>` : ''}</div>`).join('') : empty('truck', t('noTrips'), '');
  return { title: t('role_driver'), body: `<div class="kpis"><div class="kpi"><span>${t('tripsDone')}</span><b>${S.trips.filter(x => x.s === 3).length + 41}</b></div><div class="kpi"><span>${t('earnings')}</span><b>${lkr(128400 + S.trips.filter(x => x.s === 3).reduce((a, x) => a + x.fare, 0))}</b></div></div>${seg([['req', t('requests')], ['trips', t('trips')]], tb, 't')}${body}` };
};
A.acceptTrip = d => { const i = S.tReqs.findIndex(x => x.id === d.id), r = S.tReqs.splice(i, 1)[0]; S.trips.unshift({ ...r, s: 0 }); S.f.t = 'trips'; refresh(); toast(t('tripAccepted'), 'truck'); };
A.tripStep = d => { const r = S.trips.find(x => x.id === d.id); r.s++; if (r.s === 3) notify('truck', '#007aff', [`Delivery completed: ${r.from} → ${r.to}`, `බෙදාහැරීම අවසන්: ${r.from} → ${r.to}`, `டெலிவரி முடிந்தது: ${r.from} → ${r.to}`]); refresh(); };

/* ---- Navigation Hub ---- */
P.hub = () => {
  const sec = (h, items) => `<section><div class="ftr" style="padding:0 4px 10px;font-size:13px;text-transform:uppercase;letter-spacing:.5px">${h}</div><div class="card" style="padding:16px 8px"><div class="tiles">${items.map(([i, c, l, a, v, b]) => `<button class="tile" data-a="hubGo" data-t="${a}" data-v="${v}"><span class="ibox" style="background:${c};position:relative">${ic(i, 24)}${b ? `<b class="badge" style="left:auto;right:-6px;top:-6px">${b}</b>` : ''}</span><span>${l}</span></button>`).join('')}</div></div></section>`;
  const unread = S.chats.reduce((a, c) => a + c.unread, 0), nn = S.notifs.filter(n => !n.read).length;
  return {
    title: t('allServices'),
    sub: t('hubSub'),
    body:
      sec(t('hubShop'), [['market', '#34c759', t('nav_market'), 'tab', 'market'], ['leaf', '#30b0c7', t('categories'), 'go', 'list'], ['heart', '#ff3b30', t('wishlist'), 'go', 'wish'], ['cart', '#ff9500', t('nav_cart'), 'tab', 'cart', cartCount()], ['list', '#007aff', t('myOrders'), 'go', 'orders', S.orders.filter(o => o.status < 4 && !o.cancelled).length]]) +
      sec(t('hubMachinery'), [['tractor', '#ff9500', t('nav_equip'), 'tab', 'equip'], ['clock', '#34c759', t('rent'), 'rent', 'rent'], ['cal', '#5856d6', t('myBookings'), 'go', 'bookings'], ['plus', '#007aff', t('listEquip'), 'go', 'eqForm']]) +
      sec(t('hubSell'), [['bag', '#34c759', t('sellProduce'), 'go', 'sellForm'], ['bell', '#007aff', t('announceHarvest'), 'go', 'harvestForm'], ['users', '#af52de', t('createPool'), 'go', 'poolForm'], ['list', '#8e8e93', t('myListings'), 'tab', 'add']]) +
      sec(t('hubFarm'), [['spark', '#34c759', t('cropDoctor'), 'go', 'disease'], ['chart', '#007aff', t('prices'), 'go', 'prices'], ['sun', '#ff9500', t('weather'), 'go', 'weather'], ['users', '#af52de', t('pool'), 'go', 'pool'], ['leaf', '#30b0c7', t('harvest'), 'go', 'harvest'], ['box', '#ff3b30', t('bulk'), 'go', 'bulk'], ['wrench', '#8e8e93', t('services'), 'go', 'services'], ['book', '#5856d6', t('guides'), 'go', 'guides']]) +
      sec(t('hubAccount'), [['wallet', '#1b7a33', t('walletTitle'), 'go', 'wallet'], ['pin', '#ff3b30', t('shippingAddr'), 'go', 'addresses', S.addresses.length || ''], ['shield', '#34c759', t('nicVerification'), 'go', 'verifyNic', S.verif === 2 ? '✓' : ''], ['chat', '#007aff', t('messages'), 'go', 'messages', unread || ''], ['bell', '#af52de', t('notifications'), 'go', 'notifs', nn || ''], ['gear', '#8e8e93', t('settings'), 'go', 'settings'], ['help', '#34c759', t('help'), 'go', 'help']]) +
      sec(t('hubDash'), [['bag', '#34c759', t('role_seller'), 'dash', 'seller'], ['tractor', '#ff9500', t('role_owner'), 'dash', 'owner'], ['truck', '#007aff', t('role_driver'), 'dash', 'driver']])
  };
};
A.hubGo = d => {
  if (d.t === 'tab') setTab(d.v);
  else if (d.t === 'go') go(d.v);
  else if (d.t === 'dash') A.setRoleGo({ v: d.v });
  else if (d.t === 'rent') { S.tab = 'equip'; S.stacks.equip = [{ p: 'equip', mode: 'rent' }]; S.f = {}; render(''); }
};

/* ---- Auth: Log in / Sign up (Google, Email, Username, Phone OTP) ---- */
const GOOGLE_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.5c-.2 1.2-1 2.3-2 3v2.5h3.3c1.9-1.8 3-4.4 3-7.4z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4l-3.3-2.5c-.9.6-2.1 1-3.4 1-2.6 0-4.9-1.8-5.7-4.2H2.9v2.6C4.6 19.8 8 22 12 22z"/><path fill="#FBBC05" d="M6.3 13.9c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9V7.5H2.9C2.3 8.9 2 10.4 2 12s.3 3.1.9 4.5l3.4-2.6z"/><path fill="#EA4335" d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9C17 2.9 14.7 2 12 2 8 2 4.6 4.2 2.9 7.5l3.4 2.6C7.1 7.7 9.4 5.9 12 5.9z"/></svg>`;
A.dpMenu = (_d, _el, ev) => {
  if (ev && ev.stopPropagation) ev.stopPropagation();
  const acts = [{ label: t('uploadPhoto'), run: () => { let inp = $('#dpInput'); if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.hidden = true; inp.id = 'dpInput'; inp.dataset.on = 'dpImg'; document.body.appendChild(inp); } inp.value = ''; inp.click(); } }];
  if (S.user && S.user.googlePhoto && S.user.photo !== S.user.googlePhoto) {
    acts.push({ label: t('useGoogleDp'), run: () => { S.user.photo = S.user.googlePhoto; syncUserPhotoToAccount(); saveState(); refresh(); toast(t('photoUpdated'), 'check'); } });
  }
  if (S.user && S.user.photo) {
    acts.push({ label: t('removePhoto'), destructive: true, run: () => { S.user.photo = ''; syncUserPhotoToAccount(); saveState(); refresh(); toast(t('photoRemoved'), 'trash'); } });
  }
  actionSheet({ title: t('profilePhoto'), message: '', actions: acts });
};
I.dpImg = async el => {
  const file = el.files && el.files[0];
  if (!file) return;
  const data = await compress(file, 256);
  if (!data) { toast('Could not load photo', 'info'); return; }
  S.user.photo = data;
  syncUserPhotoToAccount();
  saveState();
  refresh();
  toast(t('photoUpdated'), 'check');
};
const DEMO_GOOGLE_ACCOUNTS = [
  { name: 'Kamal Perera', email: 'kamal.perera@gmail.com', username: 'kamal_perera', phone: '077 245 8190', color: '#34c759', demo: true, photo: makeGoogleDp('Kamal Perera', '#34c759') },
  { name: 'Nimali Silva', email: 'nimali.silva@gmail.com', username: 'nimali_silva', phone: '071 834 2201', color: '#007aff', demo: true, photo: makeGoogleDp('Nimali Silva', '#007aff') },
  { name: 'Suresh Kumar', email: 'suresh.k@gmail.com', username: 'suresh_agro', phone: '076 412 9085', color: '#ff9500', demo: true, photo: makeGoogleDp('Suresh Kumar', '#ff9500') }
];
const _G_COLORS = ['#34c759', '#007aff', '#ff9500', '#af52de', '#ff3b30', '#30b0c7'];
function _googleAccountList() {
  const seen = new Set();
  const list = [];
  (S.accounts || []).forEach((a, idx) => {
    const em = String(a.email || '').toLowerCase();
    if (!em || seen.has(em)) return;
    seen.add(em);
    const localPhone = String(a.phone || '').replace(/^\+94\s*/, '').replace(/^94/, '');
    const color = _G_COLORS[idx % _G_COLORS.length];
    const gDp = a.googlePhoto || makeGoogleDp(a.name || a.username || em, color);
    list.push({
      name: a.name || a.username || em.split('@')[0],
      email: a.email,
      username: a.username || '',
      phone: localPhone,
      color,
      photo: a.photo || gDp,
      googlePhoto: gDp,
      saved: true,
      demo: false
    });
  });
  DEMO_GOOGLE_ACCOUNTS.forEach(a => {
    if (!seen.has(a.email)) { seen.add(a.email); list.push({ ...a, googlePhoto: a.photo }); }
  });
  return list;
}
const LG = {
  mode: 'login', // 'login' | 'signup'
  step: 'main',  // 'main' | 'google' | 'phone' | 'otp'
  email: '',
  username: '',
  phone: '',
  password: '',
  showPw: false,
  gEmail: '',
  gUser: '',
  gPhone: '',
  otp: ['', '', '', ''],
  err: ''
};
function _authClose(msg) {
  store.set('zf_seen', '1');
  saveState();
  $('#login').classList.remove('on');
  $('#login').innerHTML = '';
  render('');
  if (msg) toast(msg, 'check');
}
function _authLangPills() {
  return `<div class="lang-pills">${[['en', 'EN'], ['si', 'සිං'], ['ta', 'த']].map(([k, l]) => `<button class="${S.lang === k ? 'on' : ''}" data-a="lgLang" data-k="${k}">${l}</button>`).join('')}</div>`;
}
function _authPwField(val, ph) {
  return fld(t('passwordLbl'), `<div class="pw-wrap"><input class="in" id="lgPw" type="${LG.showPw ? 'text' : 'password'}" placeholder="${esc(ph)}" data-on="lgPw" value="${esc(val)}" autocomplete="${LG.mode === 'signup' ? 'new-password' : 'current-password'}"><button type="button" class="pw-eye" data-a="lgTogPw" aria-label="${esc(LG.showPw ? t('hidePw') : t('showPw'))}">${LG.showPw ? t('hidePw') : t('showPw')}</button></div>`);
}
function drawLogin() {
  const el = $('#login');
  el.classList.add('on');
  const errHtml = LG.err ? `<div class="auth-err">${ic('info', 16)}<span>${esc(LG.err)}</span></div>` : '';

  if (LG.step === 'otp') {
    el.innerHTML = `<div class="lg-wrap">
      <button class="navbtn" data-a="lgBack" style="align-self:flex-start;margin-inline-start:-8px">${ic('chevL', 25)}${t('back')}</button>
      <div><h1 style="font-size:28px">${t('enterCode')}</h1><p style="color:var(--fg2);margin-top:6px">${t('codeSentTo')} ${esc(fmtPhone(LG.phone))}</p></div>
      <div class="otp">${[0, 1, 2, 3].map(i => `<input inputmode="numeric" maxlength="1" data-on="otp" data-i="${i}" value="${LG.otp[i]}" aria-label="${i + 1}">`).join('')}</div>
      <button class="btn" id="lgVerify" data-a="lgVerify" ${LG.otp.every(x => x) ? '' : 'disabled'}>${t('verify')}</button>
      <p class="ftr" style="text-align:center"><span class="demo">${t('demo')}</span> ${t('otpDemo')}</p>
    </div>`;
    const f = $('.otp input'); f && f.focus();
    return;
  }

  if (LG.step === 'phone') {
    el.innerHTML = `<div class="lg-wrap">
      <button class="navbtn" data-a="lgBack" style="align-self:flex-start;margin-inline-start:-8px">${ic('chevL', 25)}${t('back')}</button>
      <div><h1 style="font-size:26px">${t('continuePhone')}</h1><p style="color:var(--fg2);margin-top:6px;font-size:14.5px">${t('loginNote')}</p></div>
      ${errHtml}
      ${fld(t('usernameLbl'), `<div class="at-wrap"><span class="at-pre">@</span><input class="in" id="lgUser" placeholder="${esc(t('usernamePh'))}" data-on="lgUser" value="${esc(LG.username)}" autocapitalize="none" autocomplete="username"></div>`)}
      ${fld(t('mobileNumber'), `<div style="display:flex;gap:8px"><div class="in" style="width:auto;display:flex;align-items:center;font-weight:600;flex:none">+94</div><input class="in" id="lgPhone" inputmode="tel" placeholder="7X XXX XXXX" data-on="lgPhone" value="${esc(LG.phone)}" autocomplete="tel-national"></div>`)}
      <button class="btn" id="lgGo" data-a="lgSend">${t('continue')}</button>
    </div>`;
    return;
  }

  if (LG.step === 'google') {
    const accounts = _googleAccountList();
    const curEm = String(LG.gEmail || '').trim().toLowerCase();
    const selectedAcc = accounts.find(a => a.email.toLowerCase() === curEm);
    const ctaLbl = selectedAcc && LG.gUser ? `${t('continueAs')} @${esc(normalizeUsername(LG.gUser))}` : t('completeProfile');
    el.innerHTML = `<div class="lg-wrap">
      <button class="navbtn" data-a="lgBack" style="align-self:flex-start;margin-inline-start:-8px">${ic('chevL', 25)}${t('back')}</button>
      <div style="display:flex;align-items:center;gap:10px">${GOOGLE_SVG}<div><h1 style="font-size:23px">${t('chooseGoogleAcc')}</h1><div class="pm" style="font-size:13px">${t('tapToAutofill')}</div></div></div>
      <div class="group g-acc-list">
        ${accounts.map(a => {
          const on = a.email.toLowerCase() === curEm && curEm !== '';
          return `<div class="row tap g-acc ${on ? 'on' : ''}" data-a="lgPickGoogle" data-email="${esc(a.email)}" role="button" tabindex="0">
            <div class="g-av ${a.photo ? 'has-img' : ''}" style="background:${a.color}">${a.photo ? `<img class="av-img" src="${esc(a.photo)}" alt="">` : esc((a.name || a.email)[0].toUpperCase())}</div>
            <div class="g-meta">
              <div class="g-name"><b>${esc(a.name)}</b>${a.demo ? ` <span class="demo">${t('demo')}</span>` : ''}</div>
              <div class="g-em">${esc(a.email)}</div>
              ${a.username || a.phone ? `<div class="g-sub">@${esc(a.username)}${a.phone ? ' · +94 ' + esc(a.phone) : ''}</div>` : ''}
            </div>
            ${on ? `<span class="g-chk">${ic('check', 19)}</span>` : ic('chevR', 15)}
          </div>`;
        }).join('')}
        <div class="row tap g-acc" data-a="lgGoogleOther" role="button" tabindex="0">
          <div class="g-av other">${ic('user', 18)}</div>
          <div class="g-meta"><div class="g-name"><b>${t('useAnotherAcc')}</b></div></div>
        </div>
      </div>
      ${errHtml}
      ${fld(t('emailLbl'), `<input class="in" id="gEmail" type="email" inputmode="email" placeholder="farmer@gmail.com" data-on="gEmail" value="${esc(LG.gEmail)}" autocapitalize="none" autocomplete="email">`)}
      ${fld(t('usernameLbl'), `<div class="at-wrap"><span class="at-pre">@</span><input class="in" id="gUser" placeholder="${esc(t('usernamePh'))}" data-on="gUser" value="${esc(LG.gUser)}" autocapitalize="none" autocomplete="username"></div>`)}
      ${fld(t('mobileNumber'), `<div style="display:flex;gap:8px"><div class="in" style="width:auto;display:flex;align-items:center;font-weight:600;flex:none">+94</div><input class="in" id="gPhone" inputmode="tel" placeholder="7X XXX XXXX" data-on="gPhone" value="${esc(LG.gPhone)}" autocomplete="tel-national"></div>`)}
      <button class="btn" id="gSubmitBtn" data-a="lgGoogleSubmit">${ctaLbl}</button>
      <p class="ftr" style="text-align:center"><span class="demo">${t('demo')}</span> ${t('googleNote')}</p>
    </div>`;
    return;
  }

  // Main Log in / Sign up screen
  const isSu = LG.mode === 'signup';
  el.innerHTML = `<div class="lg-wrap auth-main">
    <div class="auth-top-bar">${_authLangPills()}</div>
    <div class="auth-brand-center">
      <img class="lg-icon" src="icons/apple-touch-icon.png" alt="ZFARM">
      <div class="brand">ZFARM</div>
      <p class="auth-tagline">${t('tagline')}</p>
    </div>
    <div class="seg" role="tablist">
      <button role="tab" aria-selected="${!isSu}" class="${!isSu ? 'on' : ''}" data-a="lgMode" data-v="login">${t('loginTab')}</button>
      <button role="tab" aria-selected="${isSu}" class="${isSu ? 'on' : ''}" data-a="lgMode" data-v="signup">${t('signupTab')}</button>
    </div>
    <button type="button" class="g-btn" data-a="lgGoogleOpen">${GOOGLE_SVG}<span>${t('continueGoogle')}</span></button>
    <div class="auth-or"><span>${t('orDivider')}</span></div>
    ${errHtml}
    ${isSu ? `
      ${fld(t('usernameLbl'), `<div class="at-wrap"><span class="at-pre">@</span><input class="in" id="lgUser" placeholder="${esc(t('usernamePh'))}" data-on="lgUser" value="${esc(LG.username)}" autocapitalize="none" autocomplete="username"></div>`)}
      ${fld(t('emailLbl'), `<input class="in" id="lgEmail" type="email" inputmode="email" placeholder="${esc(t('emailPh'))}" data-on="lgEmail" value="${esc(LG.email)}" autocapitalize="none" autocomplete="email">`)}
      ${fld(t('mobileNumber'), `<div style="display:flex;gap:8px"><div class="in" style="width:auto;display:flex;align-items:center;font-weight:600;flex:none">+94</div><input class="in" id="lgPhone" inputmode="tel" placeholder="7X XXX XXXX" data-on="lgPhone" value="${esc(LG.phone)}" autocomplete="tel-national"></div>`)}
      ${_authPwField(LG.password, t('passwordPh'))}
      <button class="btn" data-a="lgSignup">${t('createAccount')}</button>
      <div class="auth-switch">${t('haveAccount')} <button type="button" data-a="lgMode" data-v="login">${t('loginTab')}</button></div>
    ` : `
      ${fld(t('emailLbl'), `<input class="in" id="lgEmail" type="email" inputmode="email" placeholder="${esc(t('emailPh'))}" data-on="lgEmail" value="${esc(LG.email)}" autocapitalize="none" autocomplete="email">`)}
      ${_authPwField(LG.password, t('passwordLbl'))}
      <button class="btn" data-a="lgLogin">${t('loginTab')}</button>
      <button type="button" class="btn tint" data-a="lgPhoneOpen">${ic('phone', 18)}${t('continuePhone')}</button>
      <div class="auth-switch">${t('noAccount')} <button type="button" data-a="lgMode" data-v="signup">${t('signupTab')}</button></div>
    `}
    <button type="button" class="btn gray" data-a="lgGuest">${t('guestBrowse')}</button>
    <p class="ftr" style="text-align:center"><span class="demo">${t('demo')}</span> ${t('authLocalNote')}</p>
  </div>`;
}
I.lgEmail = el => { LG.email = el.value; };
I.lgUser = el => { LG.username = el.value; };
I.lgPhone = el => { LG.phone = el.value; };
I.lgPw = el => { LG.password = el.value; };
I.gEmail = el => { LG.gEmail = el.value; };
I.gUser = el => { LG.gUser = el.value; };
I.gPhone = el => { LG.gPhone = el.value; };
I.otp = el => {
  const i = +el.dataset.i, v = el.value.replace(/\D/g, '').slice(-1);
  el.value = v; LG.otp[i] = v;
  const n = $$('.otp input')[i + 1]; if (v && n) n.focus();
  const b = $('#lgVerify'); if (b) b.disabled = !LG.otp.every(x => x);
};
Object.assign(A, {
  lgLang: d => { S.lang = d.k; store.set('zf_lang', d.k); document.documentElement.lang = d.k; drawLogin(); },
  lgMode: d => { LG.mode = d.v; LG.err = ''; drawLogin(); },
  lgTogPw: () => { LG.showPw = !LG.showPw; drawLogin(); },
  lgGoogleOpen: () => { LG.step = 'google'; LG.err = ''; drawLogin(); },
  lgPickGoogle: d => {
    const acc = _googleAccountList().find(a => a.email.toLowerCase() === String(d.email || '').toLowerCase());
    if (!acc) return;
    haptic(8);
    LG.gEmail = acc.email;
    LG.gUser = acc.username || '';
    LG.gPhone = acc.phone || '';
    LG.err = '';
    drawLogin();
    toast(t('autoFilled') + ' · @' + (acc.username || acc.email.split('@')[0]), 'check');
  },
  lgGoogleOther: () => {
    haptic(6);
    LG.gEmail = '';
    LG.gUser = '';
    LG.gPhone = '';
    LG.err = '';
    drawLogin();
    const em = $('#gEmail'); if (em) em.focus();
  },
  lgPhoneOpen: () => { LG.step = 'phone'; LG.err = ''; drawLogin(); },
  lgBack: () => { LG.step = LG.step === 'otp' ? 'phone' : 'main'; LG.err = ''; drawLogin(); },
  lgGuest: () => _authClose(''),
  lgLogin: () => {
    const email = String(LG.email || '').trim().toLowerCase();
    if (!isValidEmail(email)) { LG.err = t('authErrEmail'); drawLogin(); return; }
    if (String(LG.password || '').length < 6) { LG.err = t('authErrPw'); drawLogin(); return; }
    const acc = (S.accounts || []).find(a => a.email === email && a.pw === demoHash(LG.password));
    if (!acc) { LG.err = t('authErrNoMatch'); drawLogin(); return; }
    S.authed = true;
    S.user = { name: acc.name || acc.username, username: acc.username, email: acc.email, phone: acc.phone, provider: acc.provider || 'email', photo: acc.photo || acc.googlePhoto || '', googlePhoto: acc.googlePhoto || '' };
    LG.err = '';
    LG.password = '';
    _authClose(t('authLoggedIn') + ' · @' + acc.username);
  },
  lgSignup: () => {
    const username = normalizeUsername(LG.username);
    const email = String(LG.email || '').trim().toLowerCase();
    const phone = String(LG.phone || '').trim();
    if (!isValidUsername(username)) { LG.err = t('authErrUsername'); drawLogin(); return; }
    if (!isValidEmail(email)) { LG.err = t('authErrEmail'); drawLogin(); return; }
    if (!isValidLkPhone(phone)) { LG.err = t('badPhone'); drawLogin(); return; }
    if (String(LG.password || '').length < 6) { LG.err = t('authErrPw'); drawLogin(); return; }
    const accs = S.accounts || (S.accounts = []);
    if (accs.some(a => a.email === email)) { LG.err = t('authErrEmailTaken'); drawLogin(); return; }
    if (accs.some(a => a.username.toLowerCase() === username.toLowerCase())) { LG.err = t('authErrUserTaken'); drawLogin(); return; }
    const acc = { id: 'u' + S.nextId++, name: username, username, email, phone: fmtPhone(phone), pw: demoHash(LG.password), provider: 'email', photo: '', googlePhoto: '', createdAt: Date.now() };
    accs.unshift(acc);
    S.authed = true;
    S.user = { name: acc.name, username: acc.username, email: acc.email, phone: acc.phone, provider: 'email', photo: '', googlePhoto: '' };
    LG.err = '';
    LG.password = '';
    _authClose(t('authCreated'));
  },
  lgGoogleSubmit: () => {
    const email = String(LG.gEmail || '').trim().toLowerCase();
    const username = normalizeUsername(LG.gUser);
    const phone = String(LG.gPhone || '').trim();
    if (!isValidEmail(email)) { LG.err = t('authErrEmail'); drawLogin(); return; }
    const demoHit = DEMO_GOOGLE_ACCOUNTS.find(a => a.email === email);
    const defaultGdp = demoHit ? demoHit.photo : makeGoogleDp(username || email, '#4285F4');
    const accs = S.accounts || (S.accounts = []);
    const existing = accs.find(a => a.email === email);
    if (existing) {
      if (username && isValidUsername(username)) existing.username = username;
      if (phone && isValidLkPhone(phone)) existing.phone = fmtPhone(phone);
      existing.provider = 'google';
      if (!existing.googlePhoto) existing.googlePhoto = defaultGdp;
      if (!existing.photo) existing.photo = existing.googlePhoto;
      S.authed = true;
      S.user = { name: existing.name || existing.username, username: existing.username, email: existing.email, phone: existing.phone, provider: 'google', photo: existing.photo, googlePhoto: existing.googlePhoto };
      LG.err = '';
      _authClose(t('authLoggedIn') + ' · @' + existing.username);
      return;
    }
    if (!isValidUsername(username)) { LG.err = t('authErrUsername'); drawLogin(); return; }
    if (!isValidLkPhone(phone)) { LG.err = t('badPhone'); drawLogin(); return; }
    if (accs.some(a => a.username.toLowerCase() === username.toLowerCase())) { LG.err = t('authErrUserTaken'); drawLogin(); return; }
    const acc = { id: 'u' + S.nextId++, name: demoHit ? demoHit.name : username, username, email, phone: fmtPhone(phone), pw: '', provider: 'google', photo: defaultGdp, googlePhoto: defaultGdp, createdAt: Date.now() };
    accs.unshift(acc);
    S.authed = true;
    S.user = { name: acc.name, username: acc.username, email: acc.email, phone: acc.phone, provider: 'google', photo: acc.photo, googlePhoto: acc.googlePhoto };
    LG.err = '';
    _authClose(t('authCreated'));
  },
  lgSend: () => {
    const username = normalizeUsername(LG.username);
    if (username && !isValidUsername(username)) { LG.err = t('authErrUsername'); drawLogin(); return; }
    if (!isValidLkPhone(LG.phone)) { LG.err = t('badPhone'); drawLogin(); return; }
    LG.err = '';
    LG.step = 'otp';
    LG.otp = ['', '', '', ''];
    drawLogin();
  },
  lgVerify: () => {
    const username = normalizeUsername(LG.username) || 'zfarm_user';
    const phone = fmtPhone(LG.phone);
    S.authed = true;
    S.user = { name: S.user.name || username, username, email: S.user.email || '', phone, provider: 'phone' };
    LG.err = '';
    _authClose(t('welcome'));
  },
  showLogin: () => { LG.step = 'main'; LG.err = ''; drawLogin(); }
});
