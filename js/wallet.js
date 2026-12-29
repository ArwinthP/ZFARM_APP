'use strict';
/* ================= ZFARM WALLET ================= */

const SL_BANKS = [
  'Bank of Ceylon (BOC)',
  "People's Bank",
  'Commercial Bank',
  'Hatton National Bank (HNB)',
  'Sampath Bank',
  'Seylan Bank',
  'Nations Trust Bank (NTB)',
  'DFCC Bank',
  'NDB Bank',
  'Pan Asia Bank',
  'Union Bank'
];

const W_PRESETS = [1000, 2500, 5000, 10000, 25000];

const W_TX_META = {
  topup:    { i: 'arrowDown', c: '#34c759' },
  refund:   { i: 'refresh',   c: '#30b0c7' },
  earning:  { i: 'chart',     c: '#34c759' },
  order:    { i: 'bag',       c: '#ff9500' },
  deposit:  { i: 'lock',      c: '#5856d6' },
  withdraw: { i: 'bank',      c: '#007aff' },
  transfer: { i: 'arrowUpRight', c: '#af52de' }
};

function walletEnsure() {
  if (!S.wallet || typeof S.wallet !== 'object') {
    S.wallet = { balance: 25000, hideBal: false, banks: [], cards: [], txns: [] };
  }
  if (!Array.isArray(S.wallet.banks)) S.wallet.banks = [];
  if (!Array.isArray(S.wallet.cards)) S.wallet.cards = [];
  if (!Array.isArray(S.wallet.txns)) S.wallet.txns = [];
  if (typeof S.wallet.balance !== 'number' || Number.isNaN(S.wallet.balance)) S.wallet.balance = 0;
  return S.wallet;
}

const walletBalance = () => Math.max(0, Math.round(walletEnsure().balance));
const walletBalText = () => walletEnsure().hideBal ? 'LKR ••••••' : lkr(walletBalance());

function walletStats() {
  const txns = walletEnsure().txns;
  let totalIn = 0, totalOut = 0;
  txns.forEach(x => {
    if (x.dir === 'in') totalIn += (+x.amt || 0);
    else totalOut += (+x.amt || 0);
  });
  return { totalIn, totalOut };
}

function walletAddTxn(dir, type, amt, title, ref = '', method = 'wallet', note = '') {
  const w = walletEnsure();
  const cleanAmt = Math.max(0, Math.round(+amt || 0));
  if (!cleanAmt) return null;
  const tx = {
    id: 'WTX-' + (1000 + S.nextId++),
    type,
    dir,
    amt: cleanAmt,
    title: Array.isArray(title) ? title : [String(title), String(title), String(title)],
    ref: ref || ('RF-' + (10000 + S.nextId++)),
    method,
    note,
    ts: Date.now()
  };
  w.txns.unshift(tx);
  if (w.txns.length > 100) w.txns.length = 100;
  return tx;
}

function walletCredit(amt, type, title, ref = '', method = 'wallet', note = '') {
  const w = walletEnsure();
  const n = Math.max(0, Math.round(+amt || 0));
  if (!n) return null;
  w.balance = Math.round(w.balance + n);
  const tx = walletAddTxn('in', type, n, title, ref, method, note);
  saveState();
  return tx;
}

function walletDebit(amt, type, title, ref = '', method = 'wallet', note = '') {
  const w = walletEnsure();
  const n = Math.max(0, Math.round(+amt || 0));
  if (!n || w.balance < n) return null;
  w.balance = Math.round(w.balance - n);
  const tx = walletAddTxn('out', type, n, title, ref, method, note);
  saveState();
  return tx;
}

function sellerAvailEarnings() {
  const com = Math.round(S.gross * S.commission / 100);
  return Math.max(0, S.gross - com - S.withdrawn);
}

const wMethodLabel = m => {
  if (m === 'card') return t('wMethodCard');
  if (m === 'qr') return 'LankaQR';
  if (m === 'bank') return t('wMethodBank');
  if (m === 'seller') return t('wSellerPayout');
  return t('walletTitle');
};

const fmtDateTime = ts => {
  try {
    return new Date(ts).toLocaleString(LOC(), { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return new Date(ts).toLocaleString('en-GB');
  }
};

/* ---- Home / Compact Wallet Card Helper ---- */
const walletHomeCard = () => {
  const bal = walletBalText();
  return `<div class="card w-home-card tap" data-a="go" data-p="wallet" role="button" tabindex="0">
    <span class="w-home-ic">${ic('wallet', 20)}</span>
    <div style="flex:1;min-width:0">
      <div class="w-home-lbl">${t('walletTitle')}</div>
      <b class="w-home-bal">${bal}</b>
    </div>
    <button class="w-home-btn" data-a="wHomeTopup" aria-label="${t('wTopup')}">${ic('plus', 14)}<span>${t('wTopup')}</span></button>
  </div>`;
};

A.wHomeTopup = (_d, _el, ev) => {
  if (ev && ev.stopPropagation) ev.stopPropagation();
  go('wallet');
  setTimeout(() => A.wTopupSheet(), 280);
};

/* ---- Main Wallet Page ---- */
P.wallet = () => {
  const w = walletEnsure();
  const st = walletStats();
  const filt = S.f.wt || 'all';
  const txns = w.txns.filter(x => filt === 'all' ? true : x.dir === filt);
  const avail = sellerAvailEarnings();
  const holder = S.authed && S.user && (S.user.name || S.user.username) ? esc(S.user.name || '@' + S.user.username) : t('walletMember');

  return {
    title: t('walletTitle'),
    large: false,
    body: `
    <div class="w-card">
      <div class="w-card-glow" aria-hidden="true"></div>
      <div class="w-card-top">
        <div class="w-card-brand">${ic('wallet', 18)}<span>${t('walletTitle')}</span></div>
        <span class="w-demo-pill">${t('demo')}</span>
      </div>
      <div class="w-bal-lbl">${t('wAvailBalance')}</div>
      <div class="w-bal-row">
        <div class="w-bal">${walletBalText()}</div>
        <button class="w-eye-btn" data-a="wToggleHide" aria-label="${w.hideBal ? t('wShowBal') : t('wHideBal')}">${ic(w.hideBal ? 'eyeOff' : 'eye', 18)}</button>
      </div>
      <div class="w-card-foot">
        <span class="w-card-holder">${holder}</span>
        <span class="w-card-cur">LKR · ${dN(S.district)}</span>
      </div>
      <div class="w-actions">
        <button class="w-act" data-a="wTopupSheet"><span>${ic('plus', 20)}</span><b>${t('wTopup')}</b></button>
        <button class="w-act" data-a="wWithdrawSheet"><span>${ic('arrowDown', 20)}</span><b>${t('withdraw')}</b></button>
        <button class="w-act" data-a="wSendSheet"><span>${ic('arrowUpRight', 20)}</span><b>${t('wSend')}</b></button>
      </div>
    </div>

    <div class="kpis">
      <div class="kpi w-kpi">
        <span>${ic('arrowDown', 13)} ${t('wMoneyIn')}</span>
        <b style="color:var(--ok)">${w.hideBal ? '••••' : lkr(st.totalIn)}</b>
      </div>
      <div class="kpi w-kpi">
        <span>${ic('arrowUp', 13)} ${t('wMoneyOut')}</span>
        <b>${w.hideBal ? '••••' : lkr(st.totalOut)}</b>
      </div>
    </div>

    ${avail >= 1000 ? `<div class="card w-earn-bar tap" data-a="wPullSeller" role="button" tabindex="0">
      <span class="ibox" style="background:#34c759">${ic('chart', 18)}</span>
      <div style="flex:1;min-width:0">
        <b style="font-size:15px">${t('wMoveEarnings')}</b>
        <div class="r2">${t('available')}: <b style="color:var(--ok)">${lkr(avail)}</b></div>
      </div>
      <span class="pill ok">${t('wInstant')}</span>
    </div>` : ''}

    <section>
      ${sech(t('wPaymentMethods'), `<button class="w-sech-btn" data-a="wAddMenu">${ic('plus', 14)}<span>${t('add')}</span></button>`)}
      ${grp([
        ...w.banks.map(b => row({
          i: 'bank', c: '#007aff',
          h: esc(b.bank),
          s: `${esc(b.holder)} · ${esc(b.acc)}${b.branch ? ' · ' + esc(b.branch) : ''}`,
          r: b.isDefault ? pill(t('defaultBadge'), 'ok') : '',
          a: 'wAskDelBank', d: `data-id="${b.id}"`, chev: false
        })),
        ...w.cards.map(c => row({
          i: 'card', c: '#5856d6',
          h: `${esc(c.brand)} •••• ${esc(c.last4)}`,
          s: `${esc(c.holder)} · ${t('wExpires')} ${esc(c.exp)}`,
          r: c.isDefault ? pill(t('defaultBadge'), 'ok') : '',
          a: 'wAskDelCard', d: `data-id="${c.id}"`, chev: false
        })),
        (!w.banks.length && !w.cards.length) ? row({ i: 'plus', c: '#8e8e93', h: t('wNoMethods'), s: t('wNoMethodsSub'), a: 'wAddMenu' }) : ''
      ].filter(Boolean))}
    </section>

    <section>
      ${sech(t('wHistory'))}
      ${seg([['all', t('all')], ['in', t('wMoneyIn')], ['out', t('wMoneyOut')]], filt, 'wt')}
      <div style="height:10px"></div>
      ${txns.length ? grp(txns.map(tx => {
        const meta = W_TX_META[tx.type] || W_TX_META.topup;
        const isIn = tx.dir === 'in';
        return row({
          i: meta.i,
          c: meta.c,
          h: esc(tr(tx.title)),
          s: `${tx.ref ? esc(tx.ref) + ' · ' : ''}${ago(tx.ts)}`,
          r: `<b class="w-amt ${isIn ? 'in' : ''}">${w.hideBal ? '••••' : (isIn ? '+' : '−') + lkr(tx.amt)}</b>`,
          a: 'wTxnDetail',
          d: `data-id="${tx.id}"`,
          chev: false
        });
      })) : empty('wallet', t('wNoTxns'), t('wNoTxnsSub'))}
    </section>

    <p class="ftr">${t('wDemoNote')}</p>`
  };
};

A.wToggleHide = () => {
  haptic(6);
  const w = walletEnsure();
  w.hideBal = !w.hideBal;
  saveState();
  refresh();
};

/* ---- Add Payment Method Action Sheet ---- */
A.wAddMenu = () => {
  actionSheet({
    title: t('wPaymentMethods'),
    message: t('wAddMethodSub'),
    actions: [
      { label: t('wAddBank'), run: () => A.wAddBankSheet() },
      { label: t('wAddCard'), run: () => A.wAddCardSheet() }
    ]
  });
};

/* ---- Top Up Sheet ---- */
A.wTopupSheet = () => {
  const w = walletEnsure();
  S.f.wAmt = S.f.wAmt || '5000';
  S.f.wTopM = S.f.wTopM || (w.cards.length ? 'card' : 'qr');
  sheet(() => shead(t('wTopup')) + `<div class="sbody">
    <div class="card" style="text-align:center">
      <div class="r2">${t('wAvailBalance')}</div>
      <b style="font-size:26px;letter-spacing:-.5px">${lkr(walletBalance())}</b>
    </div>
    <div class="w-presets">${W_PRESETS.map(p => `<button class="chip ${+S.f.wAmt === p ? 'on' : ''}" data-a="wPreset" data-v="${p}">${lkr(p).replace('LKR ', '')}</button>`).join('')}</div>
    ${fld(t('amount') + ' (LKR)', `<input class="in" id="wTopAmt" type="number" inputmode="numeric" min="100" step="100" data-f="wAmt" value="${esc(S.f.wAmt)}" placeholder="5000">`)}
    <section>
      <div class="ftr" style="padding:0 4px 6px">${t('wTopupMethod')}</div>
      ${grp([
        radioRow(t('wMethodCard'), w.cards.length ? `${esc(w.cards[0].brand)} •••• ${esc(w.cards[0].last4)}` : t('wMethodCardSub'), S.f.wTopM === 'card', 'setfs', 'data-k="wTopM" data-v="card"'),
        radioRow('LankaQR', t('wMethodQrSub'), S.f.wTopM === 'qr', 'setfs', 'data-k="wTopM" data-v="qr"'),
        radioRow(t('wMethodBank'), t('wMethodBankSub'), S.f.wTopM === 'bank', 'setfs', 'data-k="wTopM" data-v="bank"')
      ])}
    </section>
    <div class="infobox">${ic('info', 18)}<div>${t('wTopupNote')}</div></div>
    <button class="btn" data-a="wDoTopup">${ic('plus', 19)}${t('wConfirmTopup')}</button>
  </div>`);
};

A.wPreset = d => {
  haptic(5);
  S.f.wAmt = d.v;
  reSheet();
};

A.wDoTopup = () => {
  const amt = Math.round(+(S.f.wAmt || 0));
  if (!(amt >= 100) || amt > 500000) {
    toast(t('wTopupErr'), 'info');
    return;
  }
  const m = S.f.wTopM || 'card';
  const w = walletEnsure();
  const note = m === 'card' && w.cards.length ? `${w.cards[0].brand} •••• ${w.cards[0].last4}` : '';
  const ref = 'TOP-' + (10000 + S.nextId++);
  walletCredit(amt, 'topup', ['Wallet top-up', 'පසුම්බියට මුදල් එක් කිරීම', 'பணப்பை நிரப்பல்'], ref, m, note);
  haptic(14);
  notify('wallet', '#34c759', [`${lkr(amt)} added to ZFARM Wallet`, `ZFARM පසුම්බියට ${lkr(amt)} එක් කළා`, `ZFARM பணப்பையில் ${lkr(amt)} சேர்க்கப்பட்டது`]);
  sheetClose();
  refresh();
  toast(`${t('wTopupDone')} · ${lkr(amt)}`, 'wallet');
};

/* ---- Withdraw to Bank Sheet ---- */
A.wWithdrawSheet = () => {
  const w = walletEnsure();
  const bal = walletBalance();
  if (!w.banks.length) {
    sheet(() => shead(t('withdraw')) + `<div class="sbody">
      ${empty('bank', t('wNoBankYet'), t('wNoBankYetSub'), `<button class="btn sm" data-a="wAddBankSheet" style="margin-top:8px">${ic('plus', 17)}${t('wAddBank')}</button>`)}
    </div>`);
    return;
  }
  S.f.wWdAmt = S.f.wWdAmt || String(Math.min(bal, Math.max(0, Math.floor(bal / 1000) * 1000)));
  S.f.wBankId = S.f.wBankId && w.banks.some(b => b.id === S.f.wBankId) ? S.f.wBankId : w.banks[0].id;
  sheet(() => shead(t('withdraw')) + `<div class="sbody">
    <div class="card"><div class="kv"><span>${t('wAvailBalance')}</span><b>${lkr(bal)}</b></div></div>
    ${fld(t('amount') + ' (LKR)', `<input class="in" type="number" inputmode="numeric" min="500" max="${bal}" data-f="wWdAmt" value="${esc(S.f.wWdAmt)}" placeholder="1000">`)}
    <section>
      <div class="ftr" style="padding:0 4px 6px">${t('wToBank')}</div>
      ${grp(w.banks.map(b => radioRow(esc(b.bank), `${esc(b.holder)} · ${esc(b.acc)}`, S.f.wBankId === b.id, 'setfs', `data-k="wBankId" data-v="${b.id}"`)))}
    </section>
    <div class="infobox">${ic('info', 18)}<div>${t('payoutNote')}</div></div>
    <button class="btn" data-a="wDoWithdraw" ${bal >= 500 ? '' : 'disabled'}>${t('requestWithdrawal')}</button>
  </div>`);
};

A.wDoWithdraw = () => {
  const amt = Math.round(+(S.f.wWdAmt || 0));
  const bal = walletBalance();
  if (!(amt >= 500) || amt > bal) {
    toast(t('wWdErr'), 'info');
    return;
  }
  const b = walletEnsure().banks.find(x => x.id === S.f.wBankId) || walletEnsure().banks[0];
  const ref = 'WD-' + (10000 + S.nextId++);
  walletDebit(amt, 'withdraw', ['Bank withdrawal', 'බැංකු මුදල් ආපසු ගැනීම', 'வங்கிப் பணம் எடுத்தல்'], ref, 'bank', b ? `${b.bank} ${b.acc}` : '');
  haptic(14);
  notify('bank', '#007aff', [`Withdrawal ${lkr(amt)} requested`, `${lkr(amt)} මුදල් ආපසු ගැනීම ඉල්ලුවා`, `${lkr(amt)} திரும்பப்பெறல் கோரப்பட்டது`]);
  sheetClose();
  refresh();
  toast(t('withdrawalRequested'), 'wallet');
};

/* ---- Send / Transfer to Seller/Farmer ---- */
A.wSendSheet = () => {
  const bal = walletBalance();
  const recips = S.sellers.filter(s => s.id !== 'me').slice(0, 6);
  S.f.wSendTo = S.f.wSendTo || recips[0]?.id || '';
  S.f.wSendAmt = S.f.wSendAmt || '';
  S.f.wSendNote = S.f.wSendNote || '';
  sheet(() => shead(t('wSend')) + `<div class="sbody">
    <div class="card"><div class="kv"><span>${t('wAvailBalance')}</span><b>${lkr(bal)}</b></div></div>
    <section>
      <div class="ftr" style="padding:0 4px 6px">${t('wRecipient')}</div>
      <div class="hs" style="padding-bottom:4px">${recips.map(s => `<button class="chip ${S.f.wSendTo === s.id ? 'on' : ''}" data-a="wPickRecip" data-id="${s.id}">${esc(s.name.split(' ')[0])}</button>`).join('')}</div>
    </section>
    ${fld(t('amount') + ' (LKR)', `<input class="in" type="number" inputmode="numeric" min="50" max="${bal}" data-f="wSendAmt" value="${esc(S.f.wSendAmt)}" placeholder="1500">`)}
    ${fld(t('wNoteOpt'), `<input class="in" data-f="wSendNote" value="${esc(S.f.wSendNote)}" placeholder="${t('wNotePh')}">`)}
    <button class="btn" data-a="wDoSend" ${bal >= 50 ? '' : 'disabled'}>${ic('send', 18)}${t('wSendNow')}</button>
  </div>`);
};

A.wPickRecip = d => {
  haptic(5);
  S.f.wSendTo = d.id;
  reSheet();
};

A.wDoSend = () => {
  const amt = Math.round(+(S.f.wSendAmt || 0));
  const bal = walletBalance();
  const s = findS(S.f.wSendTo);
  if (!s || !(amt >= 50) || amt > bal) {
    toast(t('wSendErr'), 'info');
    return;
  }
  const ref = 'TR-' + (10000 + S.nextId++);
  const note = [s.name, String(S.f.wSendNote || '').trim()].filter(Boolean).join(' · ');
  walletDebit(amt, 'transfer', ['Sent to ' + s.name, s.name + ' වෙත යැවුවා', s.name + ' க்கு அனுப்பியது'], ref, 'wallet', note);
  haptic(14);
  notify('send', '#af52de', [`Sent ${lkr(amt)} to ${s.name}`, `${s.name} වෙත ${lkr(amt)} යැවුවා`, `${s.name} க்கு ${lkr(amt)} அனுப்பப்பட்டது`]);
  sheetClose();
  refresh();
  toast(`${t('wSentOk')} · ${lkr(amt)}`, 'check');
};

/* ---- Pull Seller Available Earnings to Wallet ---- */
A.wPullSeller = () => {
  const avail = sellerAvailEarnings();
  if (avail < 1000) {
    toast(t('invalidAmount'), 'info');
    return;
  }
  actionSheet({
    title: t('wMoveEarnings'),
    message: `${lkr(avail)} → ${t('walletTitle')}`,
    actions: [{
      label: `${t('wTransferNow')} · ${lkr(avail)}`,
      run: () => {
        S.withdrawn += avail;
        S.wlog.unshift({ amt: avail, ts: Date.now(), to: 'wallet' });
        const ref = 'SLR-' + (10000 + S.nextId++);
        walletCredit(avail, 'earning', ['Seller earnings payout', 'විකුණුම් ආදායම් මාරුව', 'விற்பனையாளர் வருமானம்'], ref, 'seller', t('wInstant'));
        haptic(14);
        notify('wallet', '#34c759', [`${lkr(avail)} moved from Seller Earnings`, `විකුණුම් ආදායමෙන් ${lkr(avail)} පසුම්බියට මාරු කළා`, `விற்பனையாளர் வருமானத்திலிருந்து ${lkr(avail)} மாற்றப்பட்டது`]);
        refresh();
        toast(`${t('earningsAdded')} ${lkr(avail)}`, 'wallet');
      }
    }]
  });
};

/* ---- Add / Delete Bank Account ---- */
A.wAddBankSheet = () => {
  S.f.wbBank = S.f.wbBank || SL_BANKS[2];
  S.f.wbHolder = S.f.wbHolder || (S.user && S.user.name) || '';
  S.f.wbAcc = '';
  S.f.wbBranch = '';
  sheet(() => shead(t('wAddBank')) + `<div class="sbody">
    ${fld(t('wBankName'), sel('wbBank', SL_BANKS.map(b => [b, b])))}
    ${fld(t('wAccHolder'), inp('wbHolder', 'Kamal Perera'))}
    ${fld(t('wAccNumber'), inp('wbAcc', '0012 3456 7890', 'text', 'inputmode="numeric"'))}
    ${fld(t('wBranchOpt'), inp('wbBranch', 'Colombo 03'))}
    <p class="ftr">${t('wBankMaskNote')}</p>
    <button class="btn" data-a="wSaveBank">${t('wSaveBank')}</button>
  </div>`);
};

A.wSaveBank = () => {
  const bank = S.f.wbBank || SL_BANKS[0];
  const holder = String(S.f.wbHolder || '').trim();
  const digits = String(S.f.wbAcc || '').replace(/\D/g, '');
  const branch = String(S.f.wbBranch || '').trim();
  if (!holder || digits.length < 6) {
    toast(t('wBankErr'), 'info');
    return;
  }
  const w = walletEnsure();
  const last4 = digits.slice(-4);
  const b = { id: 'b' + S.nextId++, bank, holder, acc: '•••• ' + last4, branch, isDefault: !w.banks.length };
  w.banks.unshift(b);
  saveState();
  haptic(10);
  sheetClose();
  refresh();
  toast(t('wBankSaved'), 'check');
};

A.wAskDelBank = d => {
  const w = walletEnsure();
  const b = w.banks.find(x => x.id === d.id);
  if (!b) return;
  actionSheet({
    title: b.bank,
    message: `${b.holder} · ${b.acc}`,
    actions: [
      ...(!b.isDefault ? [{ label: t('setDefaultAddr'), run: () => { w.banks.forEach(x => x.isDefault = (x.id === b.id)); saveState(); refresh(); } }] : []),
      { label: t('delete'), destructive: true, run: () => { w.banks = w.banks.filter(x => x.id !== b.id); if (w.banks.length && !w.banks.some(x => x.isDefault)) w.banks[0].isDefault = true; saveState(); refresh(); toast(t('deleted'), 'trash'); } }
    ]
  });
};

/* ---- Add / Delete Saved Card (Demo, Masked Last 4 Only) ---- */
A.wAddCardSheet = () => {
  S.f.wcBrand = S.f.wcBrand || 'Visa';
  S.f.wcHolder = S.f.wcHolder || (S.user && S.user.name) || '';
  S.f.wcNum = '';
  S.f.wcExp = '';
  sheet(() => shead(t('wAddCard')) + `<div class="sbody">
    ${seg([['Visa', 'Visa'], ['Mastercard', 'Mastercard']], S.f.wcBrand, 'wcBrand', 'setfs')}
    ${fld(t('wCardHolder'), inp('wcHolder', 'Kamal Perera'))}
    ${fld(t('wCardLast4'), inp('wcNum', '3914', 'text', 'inputmode="numeric" maxlength="4"'))}
    ${fld(t('wCardExp'), inp('wcExp', '08/28', 'text', 'maxlength="5"'))}
    <div class="infobox">${ic('lock', 18)}<div>${t('wCardSafeNote')}</div></div>
    <button class="btn" data-a="wSaveCard">${t('wSaveCard')}</button>
  </div>`);
};

A.wSaveCard = () => {
  const holder = String(S.f.wcHolder || '').trim();
  const digits = String(S.f.wcNum || '').replace(/\D/g, '');
  const exp = String(S.f.wcExp || '').trim();
  if (!holder || digits.length !== 4 || !/^\d{2}\/\d{2}$/.test(exp)) {
    toast(t('wCardErr'), 'info');
    return;
  }
  const w = walletEnsure();
  w.cards.unshift({ id: 'c' + S.nextId++, brand: S.f.wcBrand || 'Visa', last4: digits, exp, holder, isDefault: !w.cards.length });
  saveState();
  haptic(10);
  sheetClose();
  refresh();
  toast(t('wCardSaved'), 'check');
};

A.wAskDelCard = d => {
  const w = walletEnsure();
  const c = w.cards.find(x => x.id === d.id);
  if (!c) return;
  actionSheet({
    title: `${c.brand} •••• ${c.last4}`,
    message: `${c.holder} · ${t('wExpires')} ${c.exp}`,
    actions: [
      ...(!c.isDefault ? [{ label: t('setDefaultAddr'), run: () => { w.cards.forEach(x => x.isDefault = (x.id === c.id)); saveState(); refresh(); } }] : []),
      { label: t('delete'), destructive: true, run: () => { w.cards = w.cards.filter(x => x.id !== c.id); if (w.cards.length && !w.cards.some(x => x.isDefault)) w.cards[0].isDefault = true; saveState(); refresh(); toast(t('deleted'), 'trash'); } }
    ]
  });
};

/* ---- Transaction Detail Receipt Sheet ---- */
A.wTxnDetail = d => {
  const tx = walletEnsure().txns.find(x => x.id === d.id);
  if (!tx) return;
  const isIn = tx.dir === 'in';
  const meta = W_TX_META[tx.type] || W_TX_META.topup;
  sheet(() => shead(t('wReceipt')) + `<div class="sbody">
    <div class="card" style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px;padding:16px 14px">
      <span class="ibox" style="width:46px;height:46px;border-radius:14px;background:${meta.c}">${ic(meta.i, 22)}</span>
      <b style="font-size:16px">${esc(tr(tx.title))}</b>
      <div style="font-size:30px;font-weight:800;letter-spacing:-.8px;color:${isIn ? 'var(--ok)' : 'var(--fg)'}">${isIn ? '+' : '−'}${lkr(tx.amt)}</div>
      ${pill(t('completed'), 'ok')}
    </div>
    ${grp([
      row({ h: t('wTxId'), r: `<span style="font-family:ui-monospace,monospace;font-size:13.5px">${esc(tx.id)}</span>`, chev: false }),
      tx.ref ? row({ h: t('wRef'), r: `<span style="font-family:ui-monospace,monospace;font-size:13.5px">${esc(tx.ref)}</span>`, chev: false }) : '',
      row({ h: t('wMethod'), r: esc(wMethodLabel(tx.method)), chev: false }),
      row({ h: t('wDateTime'), r: esc(fmtDateTime(tx.ts)), chev: false }),
      tx.note ? row({ h: t('details'), r: esc(tx.note), chev: false }) : ''
    ].filter(Boolean))}
    ${tx.ref ? `<button class="btn gray" data-a="wCopyRef" data-ref="${esc(tx.ref)}">${ic('copy', 18)}${t('wCopyRef')}</button>` : ''}
  </div>`);
};

A.wCopyRef = d => {
  const txt = d.ref || '';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).catch(() => {});
  }
  toast(t('wCopied'), 'check');
};

/* ---- Quick Pay Deposit Sheet (for Equipment Rentals) ---- */
A.wDepositSheet = d => {
  const b = S.bookings.find(x => x.id === d.id);
  if (!b) return;
  const bal = walletBalance();
  const canW = bal >= b.dep;
  S.f.depPay = canW ? 'wallet' : 'online';
  sheet(() => shead(t('payDeposit')) + `<div class="sbody">
    <div class="card">
      <div class="kv"><span>${t('deposit')} (${t('refundable')})</span><b>${lkr(b.dep)}</b></div>
      <div class="kv"><span>${b.id}</span><span class="pm">${eN(findE(b.eq))}</span></div>
    </div>
    ${grp([
      radioRow(t('walletTitle'), `${t('available')}: ${lkr(bal)}${!canW ? ' · ' + t('wInsufficient') : ''}`, S.f.depPay === 'wallet', 'setfs', 'data-k="depPay" data-v="wallet"'),
      radioRow(t('online'), t('onlineSub'), S.f.depPay === 'online', 'setfs', 'data-k="depPay" data-v="online"')
    ])}
    ${!canW && S.f.depPay === 'wallet' ? `<button class="btn tint" data-a="wGoTopup">${ic('plus', 18)}${t('wTopup')}</button>` : `<button class="btn" data-a="wConfirmDeposit" data-id="${b.id}">${t('payDeposit')} · ${lkr(b.dep)}</button>`}
  </div>`);
};

A.wConfirmDeposit = d => {
  const b = S.bookings.find(x => x.id === d.id);
  if (!b) return;
  if (S.f.depPay === 'wallet') {
    const tx = walletDebit(b.dep, 'deposit', ['Equipment deposit', 'උපකරණ තැන්පතුව', 'உபகரண வைப்பு'], b.id, 'wallet', tr(findE(b.eq)?.name || ''));
    if (!tx) { toast(t('wInsufficient'), 'info'); return; }
    b.depPaidVia = 'wallet';
  } else {
    b.depPaidVia = 'online';
  }
  b.st = 'confirmed';
  saveState();
  haptic(14);
  sheetClose();
  refresh();
  toast(t('depositPaid'), 'check');
};

A.wGoTopup = () => {
  sheetClose();
  setTimeout(() => {
    go('wallet');
    setTimeout(() => A.wTopupSheet(), 260);
  }, 200);
};
