'use strict';
/* ================= SHIPPING ADDRESSES, GPS & PIN-ON-MAP PICKER ================= */

let _addrMap = null;
let _addrMarker = null;
let _addrAccCircle = null;
let _gpsWatchId = null;
let _gpsTimer = null;
let _gpsFinishFn = null;
let _leafletWaitBound = false;
let _geoSeq = 0;

const SL_BOUNDS = { minLat: 5.88, maxLat: 9.88, minLon: 79.60, maxLon: 81.95 };
const _isInSriLanka = (lat, lon) => lat >= 5.82 && lat <= 9.95 && lon >= 79.52 && lon <= 82.02;

const DIST_ALIASES = {
  moneragala: 'Monaragala',
  mullaitheevu: 'Mullaitivu',
  mulaitivu: 'Mullaitivu',
  mullaittivu: 'Mullaitivu',
  'nuwara-eliya': 'Nuwara Eliya',
  nuwaraeliya: 'Nuwara Eliya',
  rathnapura: 'Ratnapura',
  hambanthota: 'Hambantota',
  kegalla: 'Kegalle',
  kurunagala: 'Kurunegala',
  batticalo: 'Batticaloa',
  trinco: 'Trincomalee',
  anuradapura: 'Anuradhapura',
  polonaruwa: 'Polonnaruwa',
  kilinochi: 'Kilinochchi'
};

const addrLabelKey = lbl => 'lbl_' + (['home', 'farm', 'business', 'other'].includes(lbl) ? lbl : 'home');
const addrSummary = a => [a.street, a.city, dN(a.district), provN(a.province)].filter(Boolean).join(', ');
const addrCardInner = (a, showActions = false) => {
  const isDef = !!a.isDefault || (S.addresses.length === 1);
  return `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px">
    <b style="font-size:16px">${esc(a.name)}</b>
    <span style="color:var(--fg2);font-size:14px">${esc(fmtPhone(a.phone))}</span>
  </div>
  <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:5px">
    ${pill(t(addrLabelKey(a.label)), 'info')}
    ${isDef ? pill(t('defaultBadge'), 'ok') : ''}
    ${a.lat != null && a.lon != null ? pill(ic('pin', 11) + t('gpsPinned'), 'warn') : ''}
  </div>
  <div class="r2" style="line-height:1.38">${esc(addrSummary(a))}</div>
  ${showActions ? `<div class="addr-acts">
    ${!isDef ? `<button class="addr-act" data-a="setDefaultAddr" data-id="${a.id}">${ic('check', 14)}${t('setDefaultAddr')}</button>` : ''}
    <button class="addr-act" data-a="editAddr" data-id="${a.id}">${ic('edit', 14)}${t('editAddr')}</button>
    <button class="addr-act red" data-a="askDelAddr" data-id="${a.id}">${ic('trash', 14)}${t('delete')}</button>
  </div>` : ''}`;
};

/* ---- Saved Addresses List Page ---- */
P.addresses = () => {
  const L = S.addresses;
  return {
    title: t('shippingAddrs'),
    body: L.length
      ? L.map(a => `<div class="card">${addrCardInner(a, true)}</div>`).join('')
      : empty('pin', t('noAddrs'), t('noAddrsSub'), `<button class="btn sm" data-a="newAddr" style="margin-top:8px">${ic('plus', 17)}${t('addNewAddr')}</button>`),
    footer: `<div class="pfoot"><button class="btn" data-a="newAddr">${ic('plus', 20)}${t('addNewAddr')}</button></div>`
  };
};

/* ---- Match Sri Lankan District & Province from Nominatim Reverse Geocode ---- */
function _findDistByText(txt) {
  const clean = String(txt || '').toLowerCase().replace(/\bdistrict\b/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return null;
  for (const [alias, target] of Object.entries(DIST_ALIASES)) {
    if (clean.includes(alias)) {
      const hit = DIST.find(d => d.id === target);
      if (hit) return hit;
    }
  }
  for (const d of DIST) {
    const id = d.id.toLowerCase();
    const re = new RegExp(`(^|[^a-z])${id.replace(/\s+/g, '\\s+')}([^a-z]|$)`, 'i');
    if (re.test(clean)) return d;
  }
  return null;
}

function matchLkAdmin(addr) {
  if (!addr) return {};
  const matchedDist =
    _findDistByText(addr.state_district) ||
    _findDistByText(addr.county) ||
    _findDistByText(addr.city_district) ||
    _findDistByText(addr.city) ||
    _findDistByText(addr.town) ||
    _findDistByText(addr.suburb) ||
    _findDistByText(addr.village) ||
    _findDistByText(addr.state);
  const city = addr.suburb || addr.village || addr.town || addr.municipality || addr.city || '';
  const streetParts = [addr.house_number, addr.road || addr.pedestrian || addr.neighbourhood].filter(Boolean);
  return {
    district: matchedDist ? matchedDist.id : '',
    province: matchedDist ? matchedDist.prov : '',
    city,
    street: streetParts.join(', ')
  };
}

function nearestDistrict(lat, lon) {
  let best = DIST[8], bestD = Infinity;
  for (const d of DIST) {
    const dist = Math.hypot(d.lat - lat, d.lon - lon);
    if (dist < bestD) { bestD = dist; best = d; }
  }
  return best;
}

function _renderGpsAccNote(acc, custom = '') {
  const box = $('#gps-acc-note');
  if (!box) return;
  if (custom) {
    box.hidden = false;
    box.className = 'gps-acc warn';
    box.innerHTML = `${ic('info', 14)}<span>${esc(custom)}</span>`;
    return;
  }
  if (!(acc > 0)) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }
  box.hidden = false;
  if (acc <= 150) {
    box.className = 'gps-acc ok';
    box.innerHTML = `${ic('check', 14)}<span>${t('gpsHighAcc').replace('{m}', Math.round(acc))}</span>`;
  } else if (acc <= 500) {
    box.className = 'gps-acc warn';
    box.innerHTML = `${ic('info', 14)}<span>${t('gpsMedAcc').replace('{m}', Math.round(acc))}</span>`;
  } else {
    box.className = 'gps-acc err';
    const kmTxt = (acc / 1000).toFixed(acc >= 10000 ? 0 : 1);
    box.innerHTML = `${ic('info', 14)}<span>${t('gpsLowAcc').replace('{km}', kmTxt)}</span>`;
  }
}

function _updateCoordPill(lat, lon) {
  const coordEl = $('#addr-coord');
  if (!coordEl) return;
  if (lat == null || lon == null) {
    coordEl.hidden = true;
    return;
  }
  coordEl.hidden = false;
  coordEl.innerHTML = `${ic('pin', 11)} ${Number(lat).toFixed(4)}, ${Number(lon).toFixed(4)}`;
}

function _syncAddrFieldsInPlace() {
  const f = S.f;
  const provEl = $('select[data-f="province"]');
  if (provEl) {
    provEl.value = f.province || '';
    if (f.province) provEl.classList.remove('err');
  }
  const distEl = $('select[data-f="district"]');
  if (distEl) {
    const distList = f.province ? DIST.filter(d => d.prov === f.province) : DIST;
    distEl.innerHTML = `<option value="">${esc(f.province ? t('choose') : t('chooseDistrictFirst'))}</option>` +
      distList.map(d => `<option value="${esc(d.id)}" ${f.district === d.id ? 'selected' : ''}>${esc(tr(d.n))}</option>`).join('');
    distEl.value = f.district || '';
    if (f.district) distEl.classList.remove('err');
  }
  const cityBtn = $('.city-btn');
  if (cityBtn) {
    cityBtn.disabled = !f.district;
    if (f.city) cityBtn.classList.remove('err');
    const sp = cityBtn.querySelector('span');
    if (sp) {
      sp.textContent = f.city || t('chooseCity');
      sp.style.color = f.city ? 'var(--fg)' : 'var(--fg2)';
    }
  }
  const stEl = $('textarea[data-f="street"]');
  if (stEl && f.street !== undefined) {
    stEl.value = f.street;
    if (f.street) stEl.classList.remove('err');
  }
  if (Array.isArray(f.err)) {
    f.err = f.err.filter(k => !String(f[k] || '').trim());
  }
}

async function _reverseViaBigDataCloud(lat, lon) {
  const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const d = await res.json();
  const info = d.localityInfo && Array.isArray(d.localityInfo.administrative) ? d.localityInfo.administrative : [];
  const adminNames = [d.principalSubdivision, d.city, d.locality, ...info.map(x => x.name)].filter(Boolean);
  let matchedDist = null;
  for (const name of adminNames) {
    matchedDist = _findDistByText(name);
    if (matchedDist) break;
  }
  return {
    district: matchedDist ? matchedDist.id : '',
    province: matchedDist ? matchedDist.prov : '',
    city: d.locality || d.city || '',
    street: ''
  };
}

async function reverseGeocodeAndFill(lat, lon, autoFillFields = true) {
  const seq = ++_geoSeq;
  const f = S.f;
  f.lat = +lat.toFixed(6);
  f.lon = +lon.toFixed(6);
  _updateCoordPill(f.lat, f.lon);
  if (!autoFillFields) return;

  if (!_isInSriLanka(lat, lon)) {
    _renderGpsAccNote(0, t('gpsOutsideLk'));
    if (topP().p === 'addrForm') toast(t('gpsOutsideLk'), 'info');
    return;
  }

  let resolved = null;
  let displayName = '';
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`, {
      headers: { 'Accept-Language': 'en' }
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    resolved = matchLkAdmin(data.address);
    displayName = data.display_name || '';
  } catch (e) {
    resolved = null;
  }

  if (seq !== _geoSeq) return; // Ignore stale response

  if (!resolved || (!resolved.district && !resolved.city)) {
    try {
      const bdc = await _reverseViaBigDataCloud(lat, lon);
      resolved = {
        district: (resolved && resolved.district) || bdc.district,
        province: (resolved && resolved.province) || bdc.province,
        city: (resolved && resolved.city) || bdc.city,
        street: (resolved && resolved.street) || bdc.street
      };
    } catch (e2) {}
  }

  if (seq !== _geoSeq) return;

  const near = (resolved && resolved.district) ? DIST.find(x => x.id === resolved.district) : nearestDistrict(lat, lon);
  if (near) {
    f.province = near.prov;
    f.district = near.id;
  }
  f.city = (resolved && resolved.city) ? resolved.city : '';
  if (resolved && resolved.street) f.street = resolved.street;
  else if (displayName) f.street = displayName.split(',').slice(0, 2).join(', ').trim();

  if (topP().p === 'addrForm') {
    _syncAddrFieldsInPlace();
    toast(t('gpsFound') + (f.city ? ' · ' + f.city : near ? ' · ' + tr(near.n) : ''), 'pin');
  }
}

/* ---- Interactive Map Initializer (Leaflet OSM + Offline SVG fallback) ---- */
function stopGpsWatch() {
  if (_gpsWatchId != null && navigator.geolocation) {
    try { navigator.geolocation.clearWatch(_gpsWatchId); } catch (e) {}
    _gpsWatchId = null;
  }
  if (_gpsTimer) { clearTimeout(_gpsTimer); _gpsTimer = null; }
  _gpsFinishFn = null;
}

function _destroyMapOnly() {
  if (_addrMap) {
    try { _addrMap.remove(); } catch (e) {}
    _addrMap = null;
    _addrMarker = null;
    _addrAccCircle = null;
  }
}

function destroyAddrMap() {
  stopGpsWatch();
  _destroyMapOnly();
}

function _clearAccCircle() {
  if (_addrMap && _addrAccCircle) {
    try { _addrMap.removeLayer(_addrAccCircle); } catch (e) {}
    _addrAccCircle = null;
  }
}

function updateMapPin(lat, lon, pan = true, accuracy = 0) {
  if (_addrMap && _addrMarker && typeof L !== 'undefined') {
    _addrMarker.setLatLng([lat, lon]);
    _clearAccCircle();
    if (accuracy > 10 && _isInSriLanka(lat, lon)) {
      const col = accuracy <= 150 ? '#34c759' : accuracy <= 500 ? '#ff9500' : '#ff3b30';
      _addrAccCircle = L.circle([lat, lon], { radius: accuracy, color: col, fillColor: col, fillOpacity: 0.12, weight: 1.5 }).addTo(_addrMap);
    }
    if (pan) {
      if (_addrAccCircle && accuracy > 250) {
        try { _addrMap.fitBounds(_addrAccCircle.getBounds(), { padding: [18, 18], maxZoom: 15, animate: true }); }
        catch (e) { _addrMap.setView([lat, lon], accuracy > 2000 ? 11 : 13, { animate: true }); }
      } else {
        const z = accuracy > 0 && accuracy <= 50 ? 17 : accuracy > 0 && accuracy <= 150 ? 16 : 15;
        _addrMap.setView([lat, lon], Math.max(_addrMap.getZoom(), z), { animate: true });
      }
    }
  }
  const dot = $('#fb-pin');
  if (dot) {
    const xPct = Math.max(4, Math.min(96, ((lon - SL_BOUNDS.minLon) / (SL_BOUNDS.maxLon - SL_BOUNDS.minLon)) * 100));
    const yPct = Math.max(4, Math.min(96, (1 - (lat - SL_BOUNDS.minLat) / (SL_BOUNDS.maxLat - SL_BOUNDS.minLat)) * 100));
    dot.style.left = xPct + '%';
    dot.style.top = yPct + '%';
  }
}

function _bindLeafletUpgrade() {
  if (_leafletWaitBound || typeof L !== 'undefined') return;
  const sc = document.querySelector('script[src*="leaflet"]');
  if (!sc) return;
  _leafletWaitBound = true;
  sc.addEventListener('load', () => {
    _leafletWaitBound = false;
    if (topP().p === 'addrForm') initAddrMap();
  }, { once: true });
}

function initAddrMap() {
  const box = $('#addr-map');
  if (!box) return;
  const f = S.f;
  const dObj = DIST.find(x => x.id === f.district) || DIST[8];
  const hasPin = f.lat != null && f.lon != null;
  const lat = hasPin ? f.lat : dObj.lat;
  const lon = hasPin ? f.lon : dObj.lon;

  if (typeof L !== 'undefined' && navigator.onLine !== false) {
    _destroyMapOnly();
    box.innerHTML = '';
    box.classList.remove('fb-map');
    box.onclick = null;
    _addrMap = L.map(box, { zoomControl: true, attributionControl: true }).setView([lat, lon], hasPin ? 15 : 11);
    if (_addrMap.attributionControl && _addrMap.attributionControl.setPrefix) _addrMap.attributionControl.setPrefix(false);
    let fellBack = false;
    const primaryTiles = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      maxNativeZoom: 18,
      maxZoom: 19,
      attribution: 'Tiles &copy; Esri'
    }).addTo(_addrMap);
    primaryTiles.on('tileerror', () => {
      if (fellBack || !_addrMap) return;
      fellBack = true;
      try { _addrMap.removeLayer(primaryTiles); } catch (e) {}
      L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
        maxZoom: 17,
        attribution: '&copy; OpenTopoMap'
      }).addTo(_addrMap);
    });
    _addrMarker = L.marker([lat, lon], { draggable: true }).addTo(_addrMap);
    if (f.gpsAcc > 10 && hasPin && _isInSriLanka(lat, lon)) {
      const col = f.gpsAcc <= 150 ? '#34c759' : f.gpsAcc <= 500 ? '#ff9500' : '#ff3b30';
      _addrAccCircle = L.circle([lat, lon], { radius: f.gpsAcc, color: col, fillColor: col, fillOpacity: 0.12, weight: 1.5 }).addTo(_addrMap);
    }
    _addrMarker.on('dragend', () => {
      const pos = _addrMarker.getLatLng();
      _clearAccCircle();
      S.f.gpsAcc = 0;
      _renderGpsAccNote(0);
      reverseGeocodeAndFill(pos.lat, pos.lng, true);
    });
    _addrMap.on('click', e => {
      _addrMarker.setLatLng(e.latlng);
      _clearAccCircle();
      S.f.gpsAcc = 0;
      _renderGpsAccNote(0);
      reverseGeocodeAndFill(e.latlng.lat, e.latlng.lng, true);
    });
    setTimeout(() => { _addrMap && _addrMap.invalidateSize(); }, 180);
  } else {
    if (navigator.onLine !== false) _bindLeafletUpgrade();
    _destroyMapOnly();
    box.classList.add('fb-map');
    const xPct = Math.max(4, Math.min(96, ((lon - SL_BOUNDS.minLon) / (SL_BOUNDS.maxLon - SL_BOUNDS.minLon)) * 100));
    const yPct = Math.max(4, Math.min(96, (1 - (lat - SL_BOUNDS.minLat) / (SL_BOUNDS.maxLat - SL_BOUNDS.minLat)) * 100));
    box.innerHTML = `
      <svg class="fb-sl" viewBox="0 0 120 200" aria-hidden="true">
        <path d="M52 8 C62 12 68 28 74 44 C82 64 98 88 102 114 C106 138 96 164 78 184 C64 194 48 192 38 178 C24 156 18 126 20 96 C22 68 32 42 40 20 Z" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>
      </svg>
      <div id="fb-pin" class="fb-pin" style="left:${xPct}%;top:${yPct}%">${ic('pin', 26)}</div>
      <div class="fb-note">${t('mapOfflineNote')}</div>`;
    box.onclick = e => {
      const r = box.getBoundingClientRect();
      const px = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      const py = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
      const newLon = SL_BOUNDS.minLon + px * (SL_BOUNDS.maxLon - SL_BOUNDS.minLon);
      const newLat = SL_BOUNDS.maxLat - py * (SL_BOUNDS.maxLat - SL_BOUNDS.minLat);
      S.f.gpsAcc = 0;
      _renderGpsAccNote(0);
      updateMapPin(newLat, newLon, false);
      reverseGeocodeAndFill(newLat, newLon, true);
    };
  }
  _renderGpsAccNote(f.gpsAcc || 0);
}

/* ---- Add / Edit Address Form ---- */
P.addrForm = c => {
  const f = S.f;
  const provOpts = Object.keys(PROV).map(pk => [pk, tr(PROV[pk])]);
  const distList = f.province ? DIST.filter(d => d.prov === f.province) : DIST;
  const distOpts = distList.map(d => [d.id, tr(d.n)]);
  const lbl = f.label || 'home';
  const hasPin = f.lat != null && f.lon != null;
  const err = f.err || [];

  return {
    title: c.id ? t('editAddr') : t('addNewAddr'),
    large: false,
    body: `
    <section class="addr-map-wrap">
      <div class="sech" style="margin-bottom:8px">
        <h2 style="font-size:16px">${t('pinOnMap')}</h2>
        <span id="addr-coord" class="pill warn" style="font-size:11.5px" ${hasPin ? '' : 'hidden'}>${hasPin ? `${ic('pin', 11)} ${Number(f.lat).toFixed(4)}, ${Number(f.lon).toFixed(4)}` : ''}</span>
      </div>
      <div class="map-search-row">
        <div class="search" style="flex:1">${ic('search', 16)}<input id="mapSearchIn" placeholder="${esc(t('mapSearchPh'))}" autocomplete="off" onkeydown="if(event.key==='Enter'){event.preventDefault();A.mapSearch()}" aria-label="${esc(t('mapSearchPh'))}"></div>
        <button type="button" class="btn sm tint" style="height:clamp(36px,10cqi,44px);flex:none" data-a="mapSearch" aria-label="${esc(t('mapSearchPh'))}">${ic('search', 16)}</button>
      </div>
      <div id="addr-map" class="addr-map" role="application" aria-label="${t('pinOnMap')}"></div>
      <button id="gpsBtn" type="button" class="btn ${f.gpsBusy ? 'warn' : 'tint'} sm" style="width:100%;height:42px;border-radius:12px;margin-top:8px" data-a="getGps">${f.gpsBusy ? '<span class="gps-spin"></span>' : ic('pin', 18)}<span>${f.gpsBusy ? t('gpsStopWait') : t('gpsBtn')}</span></button>
      <div id="gps-acc-note" class="gps-acc" hidden></div>
      <p class="ftr" style="padding:4px 2px 0">${t('gpsPreciseTip')}</p>
    </section>

    ${fld(t('fullName'), inp('name', t('fullNamePh')))}
    ${fld(t('mobileNumber'), `<div style="display:flex;gap:8px"><div class="in" style="width:auto;display:flex;align-items:center;font-weight:600;flex:none">+94</div><input class="in ${err.includes('phone') ? 'err' : ''}" data-f="phone" inputmode="tel" autocomplete="tel-national" placeholder="${t('mobilePh')}" value="${esc(f.phone ?? '')}"></div>`)}

    ${fld(t('province'), `<select class="in ${bad('province')}" data-f="province" data-on="addrProv"><option value="">${esc(t('chooseProvince'))}</option>${provOpts.map(([v, l]) => `<option value="${esc(v)}" ${f.province === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`)}

    ${fld(t('district'), `<select class="in ${bad('district')}" data-f="district" data-on="addrDist"><option value="">${esc(f.province ? t('choose') : t('chooseDistrictFirst'))}</option>${distOpts.map(([v, l]) => `<option value="${esc(v)}" ${f.district === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`)}

    ${fld(t('cityTown'), `<button type="button" class="in city-btn ${bad('city')}" data-a="pickCitySheet" ${f.district ? '' : 'disabled'}><span style="${f.city ? 'color:var(--fg)' : 'color:var(--fg2)'}">${f.city ? esc(f.city) : esc(t('chooseCity'))}</span>${ic('chevD', 17)}</button>`)}

    ${fld(t('streetAddr'), `<textarea class="in ${bad('street')}" data-f="street" placeholder="${t('streetAddrPh')}">${esc(f.street || '')}</textarea>`)}

    <section><div class="ftr" style="padding:0 4px 6px">${t('addrLabel')}</div>${seg([['home', t('lbl_home')], ['farm', t('lbl_farm')], ['business', t('lbl_business')], ['other', t('lbl_other')]], lbl, 'label', 'setAddrLabel')}</section>

    ${grp([switchRow(t('setDefaultAddr'), f.isDefault, 'toggleAddrDef')])}`,
    footer: `<div class="pfoot"><button class="btn" data-a="saveAddr">${ic('check', 20)}${t('saveAddr')}</button></div>`,
    init() {
      initAddrMap();
    }
  };
};

/* ---- In-place label & default switch (keeps map intact, zero flicker) ---- */
A.setAddrLabel = (d, el) => {
  haptic(5);
  S.f.label = d.v;
  const bar = el && el.closest('.seg');
  if (bar) {
    $$('button', bar).forEach(b => {
      const on = b.dataset.v === d.v;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
    });
  }
};

A.toggleAddrDef = (_d, el) => {
  haptic(5);
  S.f.isDefault = !S.f.isDefault;
  if (el) {
    el.setAttribute('aria-checked', String(!!S.f.isDefault));
    const sw = el.querySelector('.switch');
    if (sw) sw.classList.toggle('on', !!S.f.isDefault);
  }
};

/* ---- Province / District cascade handlers ---- */
I.addrProv = el => {
  S.f.province = el.value;
  const valid = S.f.district && DIST.some(d => d.id === S.f.district && d.prov === el.value);
  if (!valid) {
    S.f.district = '';
    S.f.city = '';
    const first = DIST.find(d => d.prov === el.value);
    if (first && S.f.lat == null) {
      S.f.lat = first.lat;
      S.f.lon = first.lon;
    }
  }
  _syncAddrFieldsInPlace();
};

I.addrDist = el => {
  S.f.district = el.value;
  S.f.city = '';
  const dObj = DIST.find(d => d.id === el.value);
  if (dObj) {
    S.f.province = dObj.prov;
    S.f.lat = dObj.lat;
    S.f.lon = dObj.lon;
    S.f.gpsAcc = 0;
    _renderGpsAccNote(0);
    _updateCoordPill(dObj.lat, dObj.lon);
    updateMapPin(dObj.lat, dObj.lon, true, 0);
  }
  _syncAddrFieldsInPlace();
};

/* ---- Searchable City / Town Bottom Sheet ---- */
function citySheetList(distId, query) {
  const list = (SL_CITIES[distId] || []).slice();
  const q = norm(query || '').trim();
  const filtered = q ? list.filter(c => c.toLowerCase().includes(q)) : list;
  const rows = filtered.map(c => radioRow(esc(c), '', S.f.city === c, 'setAddrCity', `data-v="${esc(c)}"`));
  if (q && !list.some(c => c.toLowerCase() === q)) {
    rows.unshift(row({ i: 'plus', c: '#34c759', h: `${t('useCustomCity')} “${esc(query.trim())}”`, a: 'setAddrCity', d: `data-v="${esc(query.trim())}"` }));
  }
  return rows.length ? grp(rows) : `<p class="ftr" style="text-align:center;padding:18px 0">${t('noResults')}</p>`;
}

A.pickCitySheet = () => {
  if (!S.f.district) return;
  S.f.cq = '';
  sheet(() => shead(`${t('cityTown')} · ${dN(S.f.district)}`) + `
    <div class="sbody">
      <div class="search sticky">${ic('search', 18)}<input id="cityq" data-on="cityq" value="${esc(S.f.cq || '')}" placeholder="${t('searchCity')}" autocomplete="off" aria-label="${t('searchCity')}"><button id="cityqclr" class="s-clear" data-a="clearCityQ" aria-label="${t('clear')}" ${S.f.cq ? '' : 'hidden'}>${ic('close', 13)}</button></div>
      <div id="city-list">${citySheetList(S.f.district, S.f.cq)}</div>
    </div>`);
  setTimeout(() => { const el = $('#cityq'); el && el.focus(); }, 180);
};
I.cityq = el => {
  S.f.cq = el.value;
  const box = $('#city-list');
  if (box) box.innerHTML = citySheetList(S.f.district, el.value);
  const clr = $('#cityqclr');
  if (clr) clr.hidden = !el.value;
};
A.clearCityQ = () => {
  S.f.cq = '';
  const el = $('#cityq'); if (el) { el.value = ''; el.focus(); }
  const clr = $('#cityqclr'); if (clr) clr.hidden = true;
  const box = $('#city-list'); if (box) box.innerHTML = citySheetList(S.f.district, '');
};
A.setAddrCity = d => {
  haptic(6);
  S.f.city = d.v;
  S.f.err = (S.f.err || []).filter(k => k !== 'city');
  sheetClose();
  _syncAddrFieldsInPlace();
};

/* ---- Search Sri Lankan place/town to jump pin on map ---- */
A.mapSearch = async () => {
  const qEl = $('#mapSearchIn');
  const q = String(qEl ? qEl.value : '').trim();
  if (!q) return;
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=lk&q=${encodeURIComponent(q)}`, {
      headers: { 'Accept-Language': 'en' }
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const arr = await res.json();
    if (!arr || !arr[0]) { toast(t('placeNotFound'), 'info'); return; }
    const lat = parseFloat(arr[0].lat);
    const lon = parseFloat(arr[0].lon);
    S.f.lat = +lat.toFixed(6);
    S.f.lon = +lon.toFixed(6);
    S.f.gpsAcc = 0;
    _renderGpsAccNote(0);
    updateMapPin(lat, lon, true, 0);
    reverseGeocodeAndFill(lat, lon, true);
  } catch (e) {
    const low = q.toLowerCase();
    for (const d of DIST) {
      if (d.id.toLowerCase().includes(low) || (SL_CITIES[d.id] || []).some(c => c.toLowerCase().includes(low))) {
        S.f.province = d.prov;
        S.f.district = d.id;
        const cityHit = (SL_CITIES[d.id] || []).find(c => c.toLowerCase().includes(low));
        if (cityHit) S.f.city = cityHit;
        S.f.lat = d.lat;
        S.f.lon = d.lon;
        S.f.gpsAcc = 0;
        _renderGpsAccNote(0);
        _updateCoordPill(d.lat, d.lon);
        updateMapPin(d.lat, d.lon, true, 0);
        _syncAddrFieldsInPlace();
        toast(t('gpsFound') + ' · ' + (cityHit || tr(d.n)), 'pin');
        return;
      }
    }
    toast(t('placeNotFound'), 'info');
  }
};

/* ---- GPS Auto Location (strict high-accuracy lock + automatic network fallback) ---- */
function _setGpsBtn(busy, lbl) {
  S.f.gpsBusy = busy;
  const btn = $('#gpsBtn');
  if (!btn) return;
  btn.classList.toggle('warn', busy);
  btn.classList.toggle('tint', !busy);
  btn.innerHTML = `${busy ? '<span class="gps-spin"></span>' : ic('pin', 18)}<span>${esc(lbl || (busy ? t('gpsStopWait') : t('gpsBtn')))}</span>`;
}

A.getGps = () => {
  if (!window.isSecureContext) {
    _renderGpsAccNote(0, t('gpsInsecure'));
    toast(t('gpsInsecure'), 'info');
    return;
  }
  if (!navigator.geolocation) {
    toast(t('gpsUnavailable'), 'info');
    return;
  }
  if (_gpsWatchId != null && typeof _gpsFinishFn === 'function') {
    _gpsFinishFn();
    return;
  }
  stopGpsWatch();
  _setGpsBtn(true, t('gpsStopWait'));

  let best = null;
  let finished = false;
  let fallbackTried = false;

  const applyBestAndGeocode = (coords, isNetFallback = false) => {
    const { latitude, longitude, accuracy } = coords;
    const acc = Math.round(accuracy || 0);
    S.f.lat = +latitude.toFixed(6);
    S.f.lon = +longitude.toFixed(6);
    S.f.gpsAcc = acc;
    _updateCoordPill(S.f.lat, S.f.lon);
    updateMapPin(latitude, longitude, true, acc);
    if (isNetFallback && acc > 0 && _isInSriLanka(latitude, longitude)) {
      _renderGpsAccNote(0, t('gpsFallbackNet').replace('{m}', acc));
    } else if (_isInSriLanka(latitude, longitude)) {
      _renderGpsAccNote(acc);
    } else {
      _renderGpsAccNote(0, t('gpsOutsideLk'));
    }
    reverseGeocodeAndFill(latitude, longitude, true);
  };

  const tryNetworkFallback = () => {
    if (finished || fallbackTried) return;
    fallbackTried = true;
    navigator.geolocation.getCurrentPosition(
      pos => {
        if (finished) return;
        finished = true;
        stopGpsWatch();
        _setGpsBtn(false, t('gpsBtn'));
        applyBestAndGeocode(pos.coords, true);
      },
      err => {
        if (finished) return;
        finished = true;
        stopGpsWatch();
        _setGpsBtn(false, t('gpsBtn'));
        toast(err && err.code === 1 ? t('gpsDenied') : t('gpsUnavailable'), 'info');
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  };

  const finish = () => {
    if (finished) return;
    if (best) {
      finished = true;
      stopGpsWatch();
      _setGpsBtn(false, t('gpsBtn'));
      applyBestAndGeocode(best, false);
    } else if (!fallbackTried) {
      tryNetworkFallback();
    } else {
      finished = true;
      stopGpsWatch();
      _setGpsBtn(false, t('gpsBtn'));
      toast(t('gpsUnavailable'), 'info');
    }
  };

  _gpsFinishFn = finish;
  _gpsTimer = setTimeout(finish, 15000);

  try {
    _gpsWatchId = navigator.geolocation.watchPosition(
      pos => {
        if (finished) return;
        const c = pos.coords;
        const acc = c.accuracy || 999999;
        if (!best || acc < (best.accuracy || 999999)) {
          best = c;
          S.f.lat = +c.latitude.toFixed(6);
          S.f.lon = +c.longitude.toFixed(6);
          S.f.gpsAcc = Math.round(acc);
          _updateCoordPill(S.f.lat, S.f.lon);
          updateMapPin(c.latitude, c.longitude, true, acc);
          if (_isInSriLanka(c.latitude, c.longitude)) _renderGpsAccNote(acc);
          else _renderGpsAccNote(0, t('gpsOutsideLk'));
          const accTxt = acc >= 1000 ? `${(acc / 1000).toFixed(1)} km` : `${Math.round(acc)} m`;
          _setGpsBtn(true, t('gpsLockingAcc').replace('{m} m', accTxt));
        }
        // Lock complete once we hit street-level precision (<= 15 m)
        if (acc <= 15) finish();
      },
      err => {
        if (finished) return;
        if (best) {
          finish();
          return;
        }
        if (err && err.code === 1) {
          finished = true;
          stopGpsWatch();
          _setGpsBtn(false, t('gpsBtn'));
          toast(t('gpsDenied'), 'info');
          return;
        }
        // POSITION_UNAVAILABLE (2) or TIMEOUT (3): fall back to Wi-Fi/cell/OS location
        tryNetworkFallback();
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  } catch (e) {
    tryNetworkFallback();
  }
};

/* ---- Address CRUD Actions ---- */
function _openAddrForm(params, formState) {
  haptic(6);
  destroyAddrMap();
  S.stacks[S.tab].push({ p: 'addrForm', ...params });
  S.f = formState;
  render('push');
}

A.newAddr = d => {
  const fromCo = d && d.from === 'co' ? 1 : 0;
  const curDist = DIST.find(x => x.id === (fromCo ? S.co.district : S.district)) || DIST[8];
  _openAddrForm({ fromCo }, {
    name: S.user.name || '',
    phone: S.user.phone ? S.user.phone.replace(/^\+94\s*/, '') : '',
    province: curDist.prov,
    district: curDist.id,
    city: '',
    street: '',
    label: 'home',
    isDefault: S.addresses.length === 0,
    lat: null,
    lon: null,
    gpsAcc: 0
  });
};

A.editAddr = d => {
  const a = findAddr(d.id);
  if (!a) return;
  _openAddrForm({ id: a.id, fromCo: d.from === 'co' ? 1 : 0 }, {
    ...a,
    phone: String(a.phone || '').replace(/^\+94\s*/, ''),
    gpsAcc: 0
  });
};

A.saveAddr = () => {
  const f = S.f;
  const need = ['name', 'phone', 'province', 'district', 'city', 'street'].filter(k => !String(f[k] || '').trim());
  if (f.phone && !isValidLkPhone(f.phone)) {
    if (!need.includes('phone')) need.push('phone');
    toast(t('badPhone'), 'info');
  } else if (need.length) {
    toast(t('fillReq'), 'info');
  }
  if (need.length) {
    S.f.err = need;
    refresh();
    return;
  }
  haptic(10);
  const cur = topP();
  const cleanPhone = fmtPhone(f.phone);
  const record = {
    id: cur.id || ('ad' + S.nextId++),
    name: f.name.trim(),
    phone: cleanPhone,
    province: f.province,
    district: f.district,
    city: f.city.trim(),
    street: f.street.trim(),
    label: f.label || 'home',
    isDefault: !!f.isDefault || S.addresses.length === 0,
    lat: f.lat != null ? +f.lat : null,
    lon: f.lon != null ? +f.lon : null
  };
  if (record.isDefault) S.addresses.forEach(x => { x.isDefault = false; });
  const idx = S.addresses.findIndex(x => x.id === record.id);
  if (idx >= 0) S.addresses[idx] = record;
  else S.addresses.unshift(record);
  if (!S.addresses.some(x => x.isDefault)) S.addresses[0].isDefault = true;

  if (cur.fromCo || record.isDefault) {
    S.co.addrId = record.id;
    S.co.district = record.district;
    S.co.town = record.city;
  }
  destroyAddrMap();
  S.district = S.district || record.district;
  saveState();
  back();
  toast(t('addrSaved'), 'check');
};

A.setDefaultAddr = d => {
  haptic(8);
  S.addresses.forEach(a => { a.isDefault = a.id === d.id; });
  const def = getDefaultAddr();
  if (def) { S.co.addrId = def.id; S.co.district = def.district; S.co.town = def.city; }
  refresh();
  toast(t('addrSaved'), 'check');
};

A.askDelAddr = d => {
  actionSheet({
    title: t('deleteAddr'),
    message: t('confirmDeleteAddr'),
    actions: [{
      label: t('deleteAddr'),
      destructive: true,
      run: () => {
        S.addresses = S.addresses.filter(a => a.id !== d.id);
        if (S.addresses.length && !S.addresses.some(a => a.isDefault)) S.addresses[0].isDefault = true;
        if (S.co.addrId === d.id) {
          const def = getDefaultAddr();
          S.co.addrId = def ? def.id : '';
          if (def) { S.co.district = def.district; S.co.town = def.city; }
        }
        refresh();
        toast(t('addrDeleted'), 'trash');
      }
    }]
  });
};

/* ---- Checkout Address Selector Sheet ---- */
A.pickShipAddr = () => {
  sheet(() => shead(t('chooseShipAddr')) + `<div class="sbody">
    ${S.addresses.length ? S.addresses.map(a => {
      const selOn = S.co.addrId === a.id || (!S.co.addrId && a.isDefault);
      return `<div class="card tap ${selOn ? 'addr-sel' : ''}" data-a="useShipAddr" data-id="${a.id}" role="button" tabindex="0" style="display:flex;gap:10px;align-items:flex-start">
        <span class="radio ${selOn ? 'on' : ''}" style="margin-top:3px"></span>
        <div style="flex:1;min-width:0">${addrCardInner(a, false)}</div>
        <button class="navbtn ib" style="padding:4px" data-a="editAddrFromSheet" data-id="${a.id}" aria-label="${t('editAddr')}">${ic('edit', 18)}</button>
      </div>`;
    }).join('') : `<p class="ftr" style="text-align:center">${t('noAddrsSub')}</p>`}
    <button class="btn" data-a="addAddrFromSheet">${ic('plus', 20)}${t('addNewAddr')}</button>
  </div>`);
};

A.useShipAddr = d => {
  const a = findAddr(d.id);
  if (!a) return;
  haptic(6);
  S.co.addrId = a.id;
  S.co.district = a.district;
  S.co.town = a.city;
  sheetClose();
  refresh();
};

A.addAddrFromSheet = () => {
  sheetClose();
  setTimeout(() => A.newAddr({ from: 'co' }), 160);
};

A.editAddrFromSheet = d => {
  sheetClose();
  setTimeout(() => A.editAddr({ id: d.id, from: 'co' }), 160);
};
