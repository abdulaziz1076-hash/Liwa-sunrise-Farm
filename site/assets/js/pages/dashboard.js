import { sb, $, $$, esc, ic, qs, money, n, ago, dateAr, toast, sheet, confirmBox, share, busy, errMsg, waLink, normPhone, thumb, initial, loadCats, EMIRATES, MODES, ORDER_STATUS, PLANS, storeUrl, SUPPORT_WHATSAPP, setTitle, CONFIGURED } from '../core.js';
import { uploadImage, removeImage, compress } from '../image.js';
import { pickMap, gmaps } from '../map.js';

const app = $('#app');
let U, S, LOC, CATS = [], OPEN_ORDERS = 0, OPEN_TICKETS = 0;
const NAV = [
  ['home', 'الرئيسية', 'home'], ['orders', 'الطلبات', 'orders'], ['products', 'المنتجات', 'box'], ['store', 'بيانات المتجر', 'store'],
  ['ops', 'التشغيل والموقع', 'clock'], ['share', 'المشاركة و QR', 'qr'], ['license', 'الرخصة', 'shield'], ['plan', 'الباقة', 'star'], ['support', 'الدعم الفني', 'help']
];
const isPaid = () => ['founder', 'pro', 'premium'].includes(S.plan) && (!S.plan_until || new Date(S.plan_until) >= new Date(new Date().toDateString()));

// ---------- التشغيل ----------
async function boot() {
  if (!CONFIGURED) { app.innerHTML = '<div class="wrap sec"><div class="note n-warn">الموقع غير مربوط بقاعدة البيانات بعد.</div></div>'; return; }
  const { data: { session } } = await sb.auth.getSession();
  if (!session) { location.replace('login.html?next=' + encodeURIComponent('dashboard.html' + location.hash)); return; }
  U = session.user;
  await loadStore();
  if (!S) {
    const pending = JSON.parse(localStorage.getItem('sq_pending_store') || 'null');
    if (pending?.claim) { location.replace('signup.html?claim=' + encodeURIComponent(pending.claim)); return; }
    if (pending?.name) {
      const { error } = await sb.rpc('create_my_store', { p_name: pending.name, p_category: pending.category, p_emirate: pending.emirate, p_whatsapp: pending.whatsapp });
      if (!error) { localStorage.removeItem('sq_pending_store'); await loadStore(); history.replaceState(null, '', 'dashboard.html?welcome=1'); }
    }
  }
  if (!S) {
    app.innerHTML = `<div class="wrap sec" style="max-width:560px"><div class="card empty"><b>ما عندك متجر بعد</b>حسابك (${esc(U.email)}) جاهز. باقي تفتح متجرك.<div class="row" style="justify-content:center;gap:8px;margin-top:14px"><a class="btn btn-p" href="signup.html">افتح متجري</a><button class="btn btn-l" id="lo">خروج</button></div></div></div>`;
    $('#lo').onclick = logout; return;
  }
  CATS = await loadCats();
  frame();
  addEventListener('hashchange', route);
  route();
  refreshBadges(); setInterval(refreshBadges, 60000);
}
async function loadStore() {
  const { data } = await sb.from('stores').select('*').eq('owner_id', U.id).maybeSingle();
  S = data;
  if (S) { const { data: l } = await sb.from('store_locations').select('*').eq('store_id', S.id).maybeSingle(); LOC = l; }
}
async function refreshBadges() {
  const [{ count: o }, { count: t }] = await Promise.all([
    sb.from('orders').select('id', { count: 'exact', head: true }).eq('store_id', S.id).in('status', ['new', 'preparing', 'ready']),
    sb.from('tickets').select('id', { count: 'exact', head: true }).eq('store_id', S.id).eq('status', 'answered')
  ]);
  OPEN_ORDERS = o || 0; OPEN_TICKETS = t || 0;
  $$('[data-badge=orders]').forEach(e => e.textContent = OPEN_ORDERS || '');
  $$('[data-badge=support]').forEach(e => e.textContent = OPEN_TICKETS || '');
}
async function logout() { await sb.auth.signOut(); location.replace('index.html'); }

function frame() {
  setTitle('لوحة ' + S.name);
  document.body.insertAdjacentHTML('afterbegin', `<header class="hdr"><div class="wrap"><div class="hdr-in">
<a class="logo" href="index.html" aria-label="سوق المشاريع"><span class="logo-m">س</span><span class="md-up" style="flex-direction:column"><b>سوق المشاريع</b><small>لوحة التاجر</small></span></a>
<span class="grow row" style="gap:8px;min-width:0"><span style="width:34px;height:34px;border-radius:50%;background:var(--cream);overflow:hidden;flex:none;display:flex;align-items:center;justify-content:center;color:var(--g);font-weight:800" id="hLogo"></span><b class="clamp1" id="hName" style="font-size:15px"></b></span>
<a class="btn btn-g btn-sm" href="${storeUrl(S.slug)}" target="_blank" rel="noopener" id="viewStore">${ic('eye', 16)}<span class="md-up" style="display:inline">عرض متجري</span></a>
</div></div></header>`);
  hdr();
  app.innerHTML = `<div class="wrap dash">
<nav class="dnav" aria-label="أقسام اللوحة">${NAV.map(([k, l, i]) => `<a href="#${k}" data-nav="${k}">${ic(i, 19)}<span>${l}</span>${k === 'orders' || k === 'support' ? `<span class="dot" data-badge="${k}"></span>` : ''}</a>`).join('')}
<div class="hr" style="margin:8px 0"></div><button id="lo1">${ic('logout', 19)}<span>خروج</span></button></nav>
<div><nav class="scroll-x dash-tabs" style="display:none;margin-bottom:14px" aria-label="أقسام اللوحة">${NAV.map(([k, l]) => `<a class="chip" href="#${k}" data-nav="${k}">${l}${k === 'orders' ? ' <span class="cnt" style="position:static" data-badge="orders"></span>' : ''}</a>`).join('')}</nav>
<section id="view" aria-live="polite"></section></div></div>
<nav class="botnav" aria-label="التنقل">${[['home', 'الرئيسية', 'home'], ['orders', 'الطلبات', 'orders'], ['products', 'المنتجات', 'box'], ['store', 'المتجر', 'store']].map(([k, l, i]) => `<a href="#${k}" data-nav="${k}">${ic(i, 22)}${k === 'orders' ? '<span class="cnt" data-badge="orders"></span>' : ''}${l}</a>`).join('')}<button id="moreBtn" data-nav="more">${ic('more', 22)}<span class="cnt" data-badge="support"></span>المزيد</button></nav>`;
  document.body.classList.add('has-bn');
  $('#lo1').onclick = logout;
  $('#moreBtn').onclick = () => {
    const s = sheet('المزيد', `<div class="menu-list">${NAV.slice(4).map(([k, l, i]) => `<a href="#${k}">${ic(i)}<span class="grow">${l}</span>${k === 'support' && OPEN_TICKETS ? `<span class="badge b-warn">${OPEN_TICKETS} رد جديد</span>` : ''}</a>`).join('')}
      <a href="${storeUrl(S.slug)}" target="_blank" rel="noopener">${ic('eye')}<span class="grow">عرض متجري</span></a>
      <a href="${waLink(SUPPORT_WHATSAPP, 'السلام عليكم، أنا صاحب متجر ' + S.name + ' في سوق المشاريع')}" target="_blank" rel="noopener">${ic('wa')}<span class="grow">كلم الإدارة على واتساب</span></a>
      <button id="lo2">${ic('logout')}<span class="grow">خروج</span></button></div>`);
    $$('a[href^="#"]', s.body).forEach(a => a.addEventListener('click', () => s.close()));
    $('#lo2', s.body).onclick = logout;
  };
}
function hdr() {
  $('#hName').textContent = S.name;
  $('#hLogo').innerHTML = S.logo_url ? `<img src="${esc(S.logo_url)}" alt="" style="width:100%;height:100%;object-fit:cover">` : initial(S.name);
  $('#viewStore').href = storeUrl(S.slug);
}
function route() {
  $$('.ovl').forEach(o => o.remove()); document.body.style.overflow = '';
  const k = (location.hash || '#home').slice(1);
  const v = VIEWS[k] ? k : 'home';
  $$('[data-nav]').forEach(a => { const on = a.dataset.nav === v || (a.dataset.nav === 'more' && NAV.slice(4).some(x => x[0] === v)); a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  $('#view').innerHTML = '<div class="sk" style="height:180px"></div>';
  scrollTo(0, 0);
  VIEWS[v]().catch(e => { console.error(e); $('#view').innerHTML = `<div class="card empty"><b>صار خطأ</b>${esc(errMsg(e))}</div>`; });
}
const H = (t, sub = '', act = '') => `<div class="row between wrapx" style="margin-bottom:14px;gap:10px"><div><h1 class="h2">${t}</h1>${sub ? `<p class="small muted" style="margin:2px 0 0">${sub}</p>` : ''}</div>${act}</div>`;

// ---------- الرئيسية ----------
async function vHome() {
  const days = isPaid() ? Number(sessionStorage.getItem('sq_days') || 7) : 7;
  const [{ data: st }, { count: pc }] = await Promise.all([
    sb.rpc('store_stats', { p_store: S.id, p_days: days }),
    sb.from('products').select('id', { count: 'exact', head: true }).eq('store_id', S.id)
  ]);
  const w = qs('welcome');
  const checks = [
    [!!S.logo_url, 'أضف شعار متجرك', '#store'], [!!S.cover_url, 'أضف صورة غلاف', '#store'], [(pc || 0) >= 3, 'أضف 3 منتجات على الأقل', '#products'],
    [!!S.tagline, 'اكتب وصف قصير لمتجرك', '#store'], [!!LOC, 'حدد موقعك للمندوب', '#ops'], [S.license_status === 'approved' || S.license_status === 'pending', 'ارفع رخصتك', '#license']
  ];
  const done = checks.filter(c => c[0]).length;
  const trialLeft = S.approved_at ? 0 : Math.ceil((new Date(S.trial_ends_at) - Date.now()) / 864e5);
  const pct = (a, b) => b ? Math.round((a - b) / b * 100) : null;
  const tr = pct(st.views, st.views_prev);
  const max = Math.max(1, ...st.series.map(x => x.views));
  $('#view').innerHTML = `
${w ? `<div class="note n-ok" style="margin-bottom:14px">${w === 'claim' ? `مبروك! استلمت متجر <b>${esc(qs('n') || S.name)}</b>. راجع بياناته ومنتجاته، وتقدر تعدل كل شي.` : 'مبروك! متجرك جاهز. كمّل الخطوات تحت عشان يطلع بأحسن شكل للعملاء.'}</div>` : ''}
${S.status === 'expired' ? `<div class="note n-bad" style="margin-bottom:14px">متجرك مخفي من السوق لأن فترة التجربة خلصت بدون رخصة معتمدة. <a href="#license"><b>ارفع رخصتك</b></a> ويرجع يظهر بعد الاعتماد.</div>`
      : S.status === 'suspended' ? `<div class="note n-bad" style="margin-bottom:14px">متجرك موقوف من الإدارة${S.status_reason ? ': ' + esc(S.status_reason) : ''}. <a href="#support"><b>تواصل مع الدعم</b></a></div>`
      : S.status === 'disabled' ? `<div class="note n-warn" style="margin-bottom:14px">متجرك مخفي بطلبك. تقدر ترجعه من <a href="#ops">التشغيل</a>.</div>`
      : !S.approved_at ? `<div class="note ${trialLeft <= 2 ? 'n-warn' : 'n-gold'}" style="margin-bottom:14px">${ic('clock', 16)} متجرك في فترة التجربة: باقي <b>${Math.max(0, trialLeft)} يوم</b>. ${S.license_status === 'pending' ? 'رخصتك قيد المراجعة.' : '<a href="#license"><b>ارفع رخصتك</b></a> عشان يبقى متجرك ظاهر.'}</div>` : ''}
${H('أهلاً 👋', 'هذي نظرة سريعة على متجرك', isPaid() ? `<div class="seg" style="min-width:210px">${[7, 30, 90].map(d => `<button data-days="${d}" class="${d === days ? 'on' : ''}">${d} يوم</button>`).join('')}</div>` : '')}
<div class="g sm-2 lg-4" style="gap:12px;margin-bottom:14px">
  <div class="card kpi"><span>الزيارات</span><b class="num">${n(st.views)}</b>${tr != null ? `<span class="trend ${tr >= 0 ? 'up' : 'dn'}">${tr >= 0 ? '▲' : '▼'} ${Math.abs(tr)}% عن الفترة اللي قبل</span>` : '<span class="tiny muted">آخر ' + days + ' أيام</span>'}</div>
  <div class="card kpi"><span>زوار مختلفين</span><b class="num">${n(st.visitors)}</b><span class="tiny muted">آخر ${days} أيام</span></div>
  <div class="card kpi"><span>تواصلوا معك</span><b class="num">${n(st.contacts)}</b><span class="tiny muted">ضغطوا واتساب أو اتصال</span></div>
  <a class="card kpi" href="#orders" style="text-decoration:none"><span>الطلبات</span><b class="num">${n(st.orders)}</b><span class="tiny ${st.orders_open ? '' : 'muted'}" style="${st.orders_open ? 'color:var(--warn);font-weight:800' : ''}">${st.orders_open ? st.orders_open + ' مفتوح يحتاج متابعة' : 'ما فيه طلبات مفتوحة'}</span></a>
</div>
<div class="g lg-2" style="gap:14px">
  <div class="card pad"><div class="row between"><b class="h3">الزيارات اليومية</b><span class="tiny muted">آخر ${Math.min(days, 14)} يوم</span></div>
    <div class="bars" role="img" aria-label="رسم الزيارات اليومية">${st.series.slice(-14).map(x => `<div title="${x.day}: ${x.views}"><span class="num" style="font-size:10px">${x.views || ''}</span><i style="height:${Math.round(x.views / max * 100)}%"></i><span>${new Date(x.day).getDate()}</span></div>`).join('')}</div></div>
  <div class="card pad col" style="gap:10px"><div class="row between"><b class="h3">جاهزية متجرك</b><span class="small" style="font-weight:800;color:var(--g)">${done}/${checks.length}</span></div>
    <div class="bar"><span style="width:${done / checks.length * 100}%"></span></div>
    <div class="col" style="gap:2px">${checks.map(([ok, t, h]) => `<a href="${h}" class="row" style="gap:10px;padding:8px 0;text-decoration:none;color:${ok ? 'var(--mute)' : 'var(--ink)'};font-size:14px"><span style="width:22px;height:22px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;${ok ? 'background:var(--okb);color:var(--ok)' : 'border:2px solid var(--line2)'}">${ok ? ic('check', 14) : ''}</span><span class="grow" style="${ok ? 'text-decoration:line-through' : 'font-weight:700'}">${t}</span>${ok ? '' : ic('fwd', 16)}</a>`).join('')}</div></div>
</div>
${st.top_products.length ? `<div class="card pad" style="margin-top:14px"><b class="h3">أكثر المنتجات مشاهدة</b>${isPaid() ? `<div class="col" style="gap:8px;margin-top:10px">${st.top_products.map(p => `<div class="row" style="gap:10px"><span class="grow clamp1">${esc(p.name)}</span><span class="num small muted">${n(p.views)}</span></div>`).join('')}</div>` : `<div class="note n-gold small" style="margin-top:10px">${ic('lock', 14)} متاحة في الباقة الاحترافية. <a href="#plan">شوف الباقات</a></div>`}</div>` : ''}
<div class="g sm-2 md-4" style="gap:10px;margin-top:14px">
  <a class="btn btn-p" href="#products" data-new>${ic('plus', 18)} منتج جديد</a>
  <button class="btn btn-l" id="shareS">${ic('share', 18)} شارك متجرك</button>
  <a class="btn btn-l" href="#share">${ic('qr', 18)} QR</a>
  <a class="btn btn-l" href="#ops">${ic('clock', 18)} حالة المتجر</a>
</div>`;
  $$('[data-days]').forEach(b => b.onclick = () => { sessionStorage.setItem('sq_days', b.dataset.days); vHome(); });
  $('#shareS').onclick = () => share(S.name, storeUrl(S.slug), S.tagline || '');
  $('[data-new]').onclick = () => sessionStorage.setItem('sq_newp', '1');
  if (w) history.replaceState(null, '', 'dashboard.html' + location.hash);
}

// ---------- الطلبات ----------
let ordFilter = 'open';
async function vOrders() {
  let q = sb.from('orders').select('*').eq('store_id', S.id).order('created_at', { ascending: false }).limit(100);
  if (ordFilter === 'open') q = q.in('status', ['new', 'preparing', 'ready']);
  const { data, error } = await q; if (error) throw error;
  $('#view').innerHTML = `${H('الطلبات', 'كل طلب يوصلك على واتساب، وهنا تتابع حالته')}
<div class="seg" style="max-width:320px;margin-bottom:14px"><button data-f="open" class="${ordFilter === 'open' ? 'on' : ''}">المفتوحة</button><button data-f="all" class="${ordFilter === 'all' ? 'on' : ''}">الكل (آخر 100)</button></div>
<div class="col" style="gap:12px">${data.length ? data.map(orderCard).join('') : `<div class="card empty"><b>${ordFilter === 'open' ? 'ما فيه طلبات مفتوحة' : 'ما وصلتك طلبات بعد'}</b>شارك رابط متجرك عشان توصلك الطلبات.<div style="margin-top:12px"><a class="btn btn-l" href="#share">شارك متجرك</a></div></div>`}</div>`;
  $$('[data-f]').forEach(b => b.onclick = () => { ordFilter = b.dataset.f; vOrders(); });
  $$('[data-st]').forEach(s => s.onchange = async () => {
    const { error } = await sb.rpc('set_order_status', { p_order: s.dataset.st, p_status: s.value });
    if (error) return toast(errMsg(error), true);
    toast('تحدثت حالة الطلب'); refreshBadges(); if (ordFilter === 'open' && ['delivered', 'cancelled'].includes(s.value)) vOrders();
    else { const b = s.closest('.card').querySelector('.badge'); b.className = 'badge ' + ORDER_STATUS[s.value][1]; b.textContent = ORDER_STATUS[s.value][0]; }
  });
}
function orderCard(o) {
  const [lbl, cls] = ORDER_STATUS[o.status];
  const msgs = { new: `السلام عليكم، استلمنا طلبك رقم ${o.number} من ${S.name}. نأكد لك التفاصيل الحين.`, preparing: `طلبك رقم ${o.number} قيد التجهيز.`, ready: `طلبك رقم ${o.number} جاهز ✅`, delivered: `شكراً لطلبك من ${S.name}! نتمنى عجبك.`, cancelled: `بخصوص طلبك رقم ${o.number}` };
  return `<article class="card pad ord">
<div class="row between"><div class="row" style="gap:8px"><b class="num" style="font-size:16px">${esc(o.number)}</b><span class="badge ${cls}">${lbl}</span></div><span class="small muted">${ago(o.created_at)}</span></div>
<ul style="margin:0;padding-inline-start:18px;font-size:14px;line-height:1.9">${o.items.map(i => `<li>${i.qty} × ${esc(i.name)}${i.price != null ? ` <span class="muted">(${money(i.price)})</span>` : ''}</li>`).join('')}</ul>
${o.customer_note ? `<div class="note n-info small" style="white-space:pre-line">${esc(o.customer_note)}</div>` : ''}
<div class="row between wrapx" style="gap:8px"><b class="price">${o.subtotal > 0 ? money(o.subtotal) : 'السعر حسب الاتفاق'}</b>
<div class="row wrapx" style="gap:6px">${o.customer_location ? `<a class="btn btn-l btn-sm" href="${esc(o.customer_location)}" target="_blank" rel="noopener">${ic('pin', 16)} موقع العميل</a>` : ''}
<a class="btn btn-wa btn-sm" href="${waLink(o.customer_whatsapp, msgs[o.status])}" target="_blank" rel="noopener">${ic('wa', 16)} العميل</a>
<label class="sr" for="st${o.id}">حالة الطلب</label><select class="select" id="st${o.id}" data-st="${o.id}" style="width:auto;min-height:38px;font-size:13.5px;padding-block:4px">${Object.entries(ORDER_STATUS).map(([k, [l]]) => `<option value="${k}" ${k === o.status ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>
</article>`;
}

// ---------- المنتجات ----------
let PRODS = [];
async function vProducts() {
  const { data, error } = await sb.from('products').select('*').eq('store_id', S.id).order('sort').order('created_at'); if (error) throw error;
  PRODS = data;
  const limit = isPaid() ? null : 15;
  $('#view').innerHTML = `${H('المنتجات', limit ? `${PRODS.length} من ${limit} في الباقة المجانية` : `${PRODS.length} منتج`, `<button class="btn btn-p" id="addP" ${limit && PRODS.length >= limit ? 'disabled' : ''}>${ic('plus', 18)} منتج جديد</button>`)}
${limit && PRODS.length >= limit ? `<div class="note n-gold small" style="margin-bottom:12px">وصلت حد الباقة المجانية. <a href="#plan"><b>رقّ باقتك</b></a> وأضف منتجات بلا حد.</div>` : ''}
<div class="col" style="gap:10px" id="plist">${PRODS.length ? PRODS.map((p, i) => `<div class="card row" style="padding:10px;gap:12px">
  <span style="width:64px;height:64px;border-radius:10px;overflow:hidden;background:var(--sand);flex:none;display:flex;align-items:center;justify-content:center;font-weight:800;color:#7A6A44">${p.images[0] ? `<img src="${esc(thumb(p.images[0]))}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover" onerror="this.onerror=null;this.src='${esc(p.images[0])}'">` : initial(p.name)}</span>
  <div class="grow col" style="gap:3px;min-width:0"><b class="clamp1">${esc(p.name)}</b><span class="small"><span class="price" style="font-size:13.5px">${p.price != null ? money(p.price) : 'حسب الطلب'}</span>${p.old_price ? ` <span class="oldp">${money(p.old_price)}</span>` : ''}${p.section ? ` · <span class="muted">${esc(p.section)}</span>` : ''}</span>
  <label class="switch small" style="font-weight:700"><input type="checkbox" data-av="${p.id}" ${p.is_available ? 'checked' : ''}><span class="tr"></span><span>${p.is_available ? 'متوفر' : 'غير متوفر'}</span></label></div>
  <div class="col" style="gap:4px"><button class="ibtn" data-ed="${p.id}" aria-label="تعديل ${esc(p.name)}">${ic('edit', 18)}</button>
  <div class="row" style="gap:4px"><button class="ibtn" style="width:36px;height:36px" data-mv="${i}" data-d="-1" ${i ? '' : 'disabled'} aria-label="لفوق">${ic('back', 16, 'style="transform:rotate(-90deg)"')}</button><button class="ibtn" style="width:36px;height:36px" data-mv="${i}" data-d="1" ${i < PRODS.length - 1 ? '' : 'disabled'} aria-label="لتحت">${ic('back', 16, 'style="transform:rotate(90deg)"')}</button></div></div>
</div>`).join('') : `<div class="card empty"><b>ما أضفت منتجات بعد</b>أضف أول منتج بصورته وسعره، ويطلع فوراً في متجرك.</div>`}</div>`;
  const ab = $('#addP'); if (ab) ab.onclick = () => editProduct(null);
  $$('[data-ed]').forEach(b => b.onclick = () => editProduct(PRODS.find(p => p.id === b.dataset.ed)));
  $$('[data-av]').forEach(c => c.onchange = async () => {
    const { error } = await sb.from('products').update({ is_available: c.checked }).eq('id', c.dataset.av);
    if (error) { c.checked = !c.checked; return toast(errMsg(error), true); }
    c.parentElement.lastElementChild.textContent = c.checked ? 'متوفر' : 'غير متوفر';
  });
  $$('[data-mv]').forEach(b => b.onclick = async () => {
    const i = +b.dataset.mv, j = i + +b.dataset.d; const a = PRODS[i], c = PRODS[j];
    PRODS[i] = c; PRODS[j] = a;
    await Promise.all(PRODS.map((p, k) => p.sort !== k ? sb.from('products').update({ sort: k }).eq('id', p.id) : null).filter(Boolean));
    vProducts();
  });
  if (sessionStorage.getItem('sq_newp')) { sessionStorage.removeItem('sq_newp'); ab && !ab.disabled && editProduct(null); }
}

function editProduct(p) {
  const isNew = !p;
  let imgs = p ? [...p.images] : [];
  const added = [];
  const sections = [...new Set(PRODS.map(x => x.section).filter(Boolean))];
  const s = sheet(isNew ? 'منتج جديد' : 'تعديل المنتج', `<form id="pf" class="col" novalidate>
  <div class="field"><span class="label">الصور <span class="muted small">(حتى 6، الأولى هي الرئيسية)</span></span><div class="thumbs" id="th"></div>
    <input type="file" id="pfile" accept="image/*" multiple hidden><span class="hint" id="upst">تنضغط تلقائياً: واضحة وخفيفة على الجوال.</span></div>
  <div class="field"><label class="label" for="pn">اسم المنتج</label><input class="input" id="pn" maxlength="80" required value="${esc(p?.name || '')}"></div>
  <div class="g sm-2" style="gap:10px"><div class="field"><label class="label" for="pp">السعر (درهم)</label><input class="input" id="pp" inputmode="decimal" value="${p?.price ?? ''}" placeholder="فاضي = حسب الطلب"></div>
  <div class="field"><label class="label" for="po">السعر قبل الخصم</label><input class="input" id="po" inputmode="decimal" value="${p?.old_price ?? ''}" placeholder="اختياري"></div></div>
  <div class="field"><label class="label" for="ps">القسم</label><input class="input" id="ps" list="secl" maxlength="40" value="${esc(p?.section || '')}" placeholder="مثال: كيك، مشروبات"><datalist id="secl">${sections.map(x => `<option value="${esc(x)}">`).join('')}</datalist></div>
  <div class="field"><label class="label" for="pd">الوصف</label><textarea class="textarea" id="pd" maxlength="600" placeholder="المكونات، الحجم، يكفي كم شخص…">${esc(p?.description || '')}</textarea></div>
  <label class="switch"><input type="checkbox" id="pa" ${!p || p.is_available ? 'checked' : ''}><span class="tr"></span><span>متوفر للطلب</span></label>
  <div class="err" id="perr" role="alert"></div>
  <div class="row" style="gap:8px"><button class="btn btn-p grow" id="psave">${isNew ? 'أضف المنتج' : 'احفظ التعديل'}</button>${isNew ? '' : `<button type="button" class="btn btn-bad" id="pdel" aria-label="حذف المنتج">${ic('trash', 18)}</button>`}</div>
</form>`, { onClose: () => { if (!saved) added.forEach(removeImage); } });
  let saved = false, uploading = 0;
  const drawT = () => {
    $('#th', s.body).innerHTML = imgs.map((u, i) => `<div class="t"><img src="${esc(thumb(u))}" alt="" onerror="this.onerror=null;this.src='${esc(u)}'">${i ? `<button type="button" data-main="${i}" title="اجعلها الرئيسية" style="left:auto;right:3px;font-size:11px">★</button>` : '<span class="badge b-feat" style="position:absolute;bottom:3px;right:3px;font-size:10px;padding:1px 6px">رئيسية</span>'}<button type="button" data-rm="${i}" aria-label="حذف الصورة">×</button></div>`).join('')
      + (imgs.length < 6 ? `<button type="button" class="t add" id="addImg">${ic('image', 22)}<span>${uploading ? 'نرفع…' : 'أضف صورة'}</span></button>` : '');
    const a = $('#addImg', s.body); if (a) a.onclick = () => $('#pfile', s.body).click();
    $$('[data-rm]', s.body).forEach(b => b.onclick = () => { imgs.splice(+b.dataset.rm, 1); drawT(); });
    $$('[data-main]', s.body).forEach(b => b.onclick = () => { const [x] = imgs.splice(+b.dataset.main, 1); imgs.unshift(x); drawT(); });
  };
  drawT();
  $('#pfile', s.body).onchange = async e => {
    const files = [...e.target.files].slice(0, 6 - imgs.length); e.target.value = '';
    for (const f of files) {
      uploading++; drawT(); $('#upst', s.body).textContent = 'نضغط ونرفع الصورة…';
      try { const u = await uploadImage(S.id, f); imgs.push(u); added.push(u); }
      catch (er) { toast(er.message === 'not_image' ? 'الملف لازم يكون صورة' : er.message === 'too_big' ? 'الصورة كبيرة جداً' : errMsg(er), true); }
      uploading--; drawT();
    }
    $('#upst', s.body).textContent = 'تنضغط تلقائياً: واضحة وخفيفة على الجوال.';
  };
  const num = v => { v = String(v).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(',', '.').trim(); return v === '' ? null : Number(v); };
  $('#pf', s.body).onsubmit = async ev => {
    ev.preventDefault();
    if (uploading) return toast('انتظر لين تخلص الصور', true);
    const row = { name: $('#pn', s.body).value.trim(), price: num($('#pp', s.body).value), old_price: num($('#po', s.body).value), section: $('#ps', s.body).value.trim() || null, description: $('#pd', s.body).value.trim() || null, is_available: $('#pa', s.body).checked, images: imgs };
    const er = !row.name ? 'اكتب اسم المنتج' : (row.price != null && (isNaN(row.price) || row.price < 0)) ? 'السعر لازم يكون رقم' : (row.old_price != null && (isNaN(row.old_price) || row.old_price < 0)) ? 'السعر قبل الخصم لازم يكون رقم' : '';
    if (er) return $('#perr', s.body).textContent = er;
    if (row.old_price != null && (row.price == null || row.old_price <= row.price)) row.old_price = null;
    const b = ev.submitter; busy(b, true);
    const res = isNew ? await sb.from('products').insert({ ...row, store_id: S.id, sort: PRODS.length }) : await sb.from('products').update(row).eq('id', p.id);
    busy(b, false);
    if (res.error) return $('#perr', s.body).textContent = errMsg(res.error);
    saved = true;
    if (p) p.images.filter(u => !imgs.includes(u)).forEach(removeImage);
    s.close(); toast(isNew ? 'انضاف المنتج' : 'انحفظ التعديل'); vProducts();
  };
  const d = $('#pdel', s.body); if (d) d.onclick = async () => {
    if (!await confirmBox(`تحذف "${p.name}"؟ ما تقدر ترجعه.`, 'احذف', true)) return;
    const { error } = await sb.from('products').delete().eq('id', p.id);
    if (error) return toast(errMsg(error), true);
    saved = true; p.images.forEach(removeImage); added.forEach(removeImage); s.close(); toast('انحذف المنتج'); vProducts();
  };
}

// ---------- بيانات المتجر ----------
async function vStore() {
  const f = (id, label, val, attrs = '', hint = '') => `<div class="field"><label class="label" for="${id}">${label}</label><input class="input" id="${id}" value="${esc(val || '')}" ${attrs}>${hint ? `<span class="hint">${hint}</span>` : ''}</div>`;
  $('#view').innerHTML = `${H('بيانات المتجر', 'هذا اللي يشوفه العميل في صفحتك')}
<form id="sf" class="col" style="gap:14px" novalidate>
<div class="card pad col" style="gap:12px"><b class="h3">الصور</b>
  <div class="row" style="gap:14px;align-items:flex-end">
    <div class="col" style="gap:6px;align-items:center"><span id="lgPrev" style="width:84px;height:84px;border-radius:50%;background:var(--g);color:var(--gold);overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:800"></span><button type="button" class="btn btn-l btn-sm" id="lgBtn">الشعار</button></div>
    <div class="grow col" style="gap:6px"><div id="cvPrev" style="aspect-ratio:16/7;border-radius:12px;background:var(--sand);overflow:hidden;display:flex;align-items:center;justify-content:center;color:var(--mute)" class="small"></div><button type="button" class="btn btn-l btn-sm" id="cvBtn" style="align-self:flex-start">صورة الغلاف</button></div>
  </div><input type="file" id="lgF" accept="image/*" hidden><input type="file" id="cvF" accept="image/*" hidden>
  <span class="hint">الشعار يتقص مربع، والغلاف يطلع عريض أعلى صفحتك. الصور تنضغط تلقائياً.</span></div>
<div class="card pad col" style="gap:12px"><b class="h3">المعلومات</b>
  ${f('sn', 'اسم المشروع', S.name, 'maxlength="60" required')}
  <div class="field"><label class="label" for="sl">رابط متجرك</label><div class="row" style="gap:0;direction:ltr"><span class="small muted" style="padding:0 10px;white-space:nowrap;border:1px solid var(--line2);border-right:0;border-radius:12px 0 0 12px;min-height:48px;display:flex;align-items:center;background:var(--cream)">store.html?s=</span><input class="input" id="sl" value="${esc(S.slug)}" style="border-radius:0 12px 12px 0;text-align:left" maxlength="40" pattern="[a-z0-9-]+"></div><span class="hint">إنجليزي صغير وأرقام وشرطة (-) بس. مثال: um-salem</span></div>
  ${f('st', 'وصف قصير (يطلع تحت الاسم)', S.tagline, 'maxlength="120"')}
  <div class="field"><label class="label" for="sa">عن المتجر</label><textarea class="textarea" id="sa" maxlength="1500">${esc(S.about || '')}</textarea></div>
  <div class="g sm-2" style="gap:10px">
    <div class="field"><label class="label" for="sc">التصنيف</label><select class="select" id="sc">${CATS.map(c => `<option value="${c.slug}" ${c.slug === S.category ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
    <div class="field"><label class="label" for="se">الإمارة</label><select class="select" id="se">${EMIRATES.map(e => `<option ${e === S.emirate ? 'selected' : ''}>${e}</option>`).join('')}</select></div></div>
  <div class="g sm-2" style="gap:10px">${f('sar', 'المنطقة', S.area, 'maxlength="60" placeholder="مثال: الخوانيج"')}
    <div class="field"><label class="label" for="scv">التوصيل لـ</label><select class="select" id="scv">${[['emirate', 'إمارتي بس'], ['uae', 'كل الإمارات'], ['gcc', 'دول الخليج']].map(([k, l]) => `<option value="${k}" ${k === S.coverage ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>
</div>
<div class="card pad col" style="gap:12px"><b class="h3">التواصل</b>
  <div class="g sm-1 md-2" style="gap:10px">
  ${f('sw', 'واتساب الطلبات', S.whatsapp ? '0' + S.whatsapp.slice(3) : '', 'inputmode="tel" dir="ltr" style="text-align:right" placeholder="05xxxxxxxx"')}
  ${f('sp', 'رقم الاتصال (اختياري)', S.phone, 'inputmode="tel" dir="ltr" style="text-align:right"')}
  ${f('si', 'انستقرام', S.instagram, 'dir="ltr" style="text-align:right" placeholder="username"')}
  ${f('stt', 'تيك توك', S.tiktok, 'dir="ltr" style="text-align:right" placeholder="username"')}
  ${f('ssc', 'سناب شات', S.snapchat, 'dir="ltr" style="text-align:right" placeholder="username"')}
  ${f('sweb', 'موقع إلكتروني', S.website, 'dir="ltr" style="text-align:right" placeholder="example.com"')}
  ${f('sem', 'إيميل عام (اختياري)', S.public_email, 'type="email" dir="ltr" style="text-align:right"', 'يظهر في صفحة متجرك فقط إذا كتبته.')}
  </div></div>
<div class="err" id="serr" role="alert"></div>
<div style="position:sticky;bottom:calc(var(--bn) + 8px);z-index:5"><button class="btn btn-p btn-block" style="box-shadow:0 6px 18px rgba(15,61,46,.25)">احفظ التغييرات</button></div>
</form>`;
  const prev = () => {
    $('#lgPrev').innerHTML = S.logo_url ? `<img src="${esc(S.logo_url)}" alt="" style="width:100%;height:100%;object-fit:cover">` : initial(S.name);
    $('#cvPrev').innerHTML = S.cover_url ? `<img src="${esc(S.cover_url)}" alt="" style="width:100%;height:100%;object-fit:cover">` : 'ما فيه غلاف';
  };
  prev();
  const up = (btn, inp, key, opts) => {
    $(btn).onclick = () => $(inp).click();
    $(inp).onchange = async e => {
      const file = e.target.files[0]; e.target.value = ''; if (!file) return;
      busy($(btn), true, 'نرفع…');
      try {
        const url = await uploadImage(S.id, file, opts);
        const old = S[key];
        const { error } = await sb.from('stores').update({ [key]: url }).eq('id', S.id); if (error) throw error;
        S[key] = url; if (old) removeImage(old); prev(); hdr(); toast('انحفظت الصورة');
      } catch (er) { toast(errMsg(er), true); }
      busy($(btn), false);
    };
  };
  up('#lgBtn', '#lgF', 'logo_url', { folder: 'brand', max: 320, thumb: 0, square: true });
  up('#cvBtn', '#cvF', 'cover_url', { folder: 'brand', max: 1600, thumb: 640 });
  $('#sf').onsubmit = async ev => {
    ev.preventDefault();
    const v = id => $(id).value.trim();
    const wa = normPhone(v('#sw'));
    const row = { name: v('#sn'), slug: v('#sl').toLowerCase(), tagline: v('#st') || null, about: v('#sa') || null, category: v('#sc'), emirate: v('#se'), area: v('#sar') || null, coverage: v('#scv'),
      whatsapp: wa || null, phone: v('#sp') || null, instagram: v('#si').replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/$/, '') || null,
      tiktok: v('#stt').replace(/^@/, '') || null, snapchat: v('#ssc').replace(/^@/, '') || null, website: v('#sweb') || null, public_email: v('#sem') || null };
    const er = row.name.length < 2 ? 'اكتب اسم المشروع' : !/^[a-z0-9][a-z0-9-]{2,39}$/.test(row.slug) ? 'الرابط لازم 3 أحرف أو أكثر، إنجليزي صغير وأرقام وشرطة بس' : (wa && !/^\d{11,15}$/.test(wa)) ? 'رقم الواتساب غير صحيح' : '';
    if (er) return $('#serr').textContent = er;
    const b = ev.submitter; busy(b, true); $('#serr').textContent = '';
    const { data, error } = await sb.from('stores').update(row).eq('id', S.id).select().single();
    busy(b, false);
    if (error) return $('#serr').textContent = errMsg(error);
    S = data; hdr(); toast('انحفظت بيانات المتجر');
  };
}

// ---------- التشغيل والموقع ----------
async function vOps() {
  $('#view').innerHTML = `${H('التشغيل والموقع', 'حالة متجرك، التوصيل، وموقعك للمندوب')}
<form id="of" class="col" style="gap:14px" novalidate>
<div class="card pad col" style="gap:12px"><b class="h3">حالة المتجر الحين</b>
  <div class="g sm-3" style="gap:8px" role="radiogroup" aria-label="حالة المتجر">${Object.entries(MODES).map(([k, [l, c]]) => `<label class="card" style="padding:12px 8px;text-align:center;cursor:pointer;display:flex;flex-direction:column;gap:6px;align-items:center;font-weight:800;font-size:13.5px"><input type="radio" name="mode" value="${k}" ${k === S.mode ? 'checked' : ''} style="accent-color:var(--g)"><span class="badge ${c}">${l.split(' ')[0]}</span><span class="tiny muted" style="font-weight:400">${{ open: 'يستقبل طلبات', busy: 'يستقبل مع تأخير', closed: 'ما يستقبل طلبات' }[k]}</span></label>`).join('')}</div>
  <div class="field" id="cuW" ${S.mode === 'closed' ? '' : 'hidden'}><label class="label" for="cu">مغلق لين تاريخ (اختياري)</label><input class="input" type="date" id="cu" value="${S.closed_until || ''}"></div>
  <div class="field"><label class="label" for="nt">رسالة للعملاء (اختياري)</label><input class="input" id="nt" maxlength="140" value="${esc(S.notice || '')}" placeholder="مثال: الطلبات لعيد الأضحى تنقفل يوم 5"></div>
</div>
<div class="card pad col" style="gap:12px"><b class="h3">التجهيز والتوصيل</b>
  <div class="g sm-2" style="gap:10px">
  <div class="field"><label class="label" for="pt">مدة التجهيز</label><input class="input" id="pt" maxlength="40" value="${esc(S.prep_time || '')}" placeholder="مثال: يوم واحد"></div>
  <div class="field"><label class="label" for="df">رسوم التوصيل</label><input class="input" id="df" maxlength="40" value="${esc(S.delivery_fee || '')}" placeholder="مثال: 15 درهم داخل العين"></div>
  <div class="field"><label class="label" for="mo">أقل طلب (درهم)</label><input class="input" id="mo" inputmode="decimal" value="${S.min_order ?? ''}"></div>
  <div class="field" style="justify-content:flex-end"><label class="switch" style="min-height:48px"><input type="checkbox" id="pk" ${S.pickup ? 'checked' : ''}><span class="tr"></span><span>استلام من المكان متاح</span></label></div></div>
  <div class="field"><label class="label" for="dn">ملاحظات التوصيل</label><textarea class="textarea" id="dn" maxlength="160" style="min-height:70px" placeholder="مثال: التوصيل يومياً من 4 العصر لين 9 الليل">${esc(S.delivery_note || '')}</textarea></div>
</div>
<div class="card pad col" style="gap:12px"><div class="row between"><b class="h3">موقعك للمندوب وشركات التوصيل</b>${LOC ? `<span class="badge b-ok">محدد</span>` : '<span class="badge b-warn">غير محدد</span>'}</div>
  <p class="small muted" style="margin:0">اضغط على الخريطة أو اسحب الدبوس لمكانك بالضبط، أو استخدم موقعك الحالي.</p>
  <div class="mapbox" id="pmap" style="height:300px"></div>
  <div class="row wrapx" style="gap:8px"><button type="button" class="btn btn-l btn-sm" id="myLoc">${ic('locate', 16)} استخدم موقعي الحالي</button><span class="small muted num" id="coords" dir="ltr"></span></div>
  <div class="field"><label class="label" for="ln">وصف يساعد المندوب</label><input class="input" id="ln" maxlength="160" value="${esc(LOC?.note || '')}" placeholder="مثال: فيلا 12، البوابة البنية جنب المسجد"></div>
  <label class="switch"><input type="checkbox" id="lp" ${!LOC || LOC.is_public ? 'checked' : ''}><span class="tr"></span><span>أظهر الموقع في صفحة متجري</span></label>
  <span class="hint" style="margin-top:-6px">إذا شلته، الموقع ما يطلع للعامة، وتقدر ترسله للمندوب بنفسك من الزر تحت.</span>
  <div class="row wrapx" style="gap:8px" id="locAct" ${LOC ? '' : 'hidden'}><button type="button" class="btn btn-wa btn-sm" id="sendLoc">${ic('wa', 16)} أرسل موقعي للمندوب</button><button type="button" class="btn btn-l btn-sm" id="copyLoc">${ic('copy', 16)} انسخ الرابط</button></div>
</div>
<div class="card pad col" style="gap:10px"><b class="h3">ظهور المتجر</b>
  <label class="switch"><input type="checkbox" id="vis" ${S.status === 'disabled' ? '' : 'checked'} ${['active', 'disabled'].includes(S.status) ? '' : 'disabled'}><span class="tr"></span><span>متجري ظاهر في السوق</span></label>
  <span class="hint">تقدر تخفي متجرك مؤقتاً بدون ما تحذف أي شي.</span></div>
<div class="err" id="oerr" role="alert"></div>
<div style="position:sticky;bottom:calc(var(--bn) + 8px);z-index:5"><button class="btn btn-p btn-block" style="box-shadow:0 6px 18px rgba(15,61,46,.25)">احفظ</button></div>
</form>`;
  $$('[name=mode]').forEach(r => r.onchange = () => { $('#cuW').hidden = r.value !== 'closed' || !r.checked; });
  let lat = LOC?.lat ?? null, lng = LOC?.lng ?? null;
  const showC = () => $('#coords').textContent = lat != null ? `${(+lat).toFixed(5)}, ${(+lng).toFixed(5)}` : '';
  showC();
  let picker;
  pickMap($('#pmap'), lat, lng, (a, b) => { lat = a; lng = b; showC(); }).then(p => picker = p).catch(() => { $('#pmap').innerHTML = '<div class="empty small">تعذر تحميل الخريطة</div>'; });
  $('#myLoc').onclick = () => {
    if (!navigator.geolocation) return toast('جهازك ما يدعم تحديد الموقع', true);
    const b = $('#myLoc'); busy(b, true, 'نحدد…');
    navigator.geolocation.getCurrentPosition(p => { busy(b, false); picker && picker.set(p.coords.latitude, p.coords.longitude, true); }, () => { busy(b, false); toast('ما قدرنا نحدد موقعك. اسمح للمتصفح', true); }, { enableHighAccuracy: true, timeout: 15000 });
  };
  const locMsg = () => `موقع ${S.name}${LOC?.note ? ' (' + LOC.note + ')' : ''}:\n${gmaps(LOC.lat, LOC.lng)}`;
  $('#sendLoc').onclick = () => open('https://wa.me/?text=' + encodeURIComponent(locMsg()), '_blank', 'noopener');
  $('#copyLoc').onclick = async () => { try { await navigator.clipboard.writeText(gmaps(LOC.lat, LOC.lng)); toast('نسخنا رابط الموقع'); } catch { prompt('انسخ الرابط', gmaps(LOC.lat, LOC.lng)); } };
  $('#of').onsubmit = async ev => {
    ev.preventDefault();
    const mode = $('[name=mode]:checked').value;
    const mo = $('#mo').value.trim();
    if (mo && (isNaN(+mo) || +mo < 0)) return $('#oerr').textContent = 'أقل طلب لازم يكون رقم';
    const row = { mode, closed_until: mode === 'closed' ? ($('#cu').value || null) : null, notice: $('#nt').value.trim() || null, prep_time: $('#pt').value.trim() || null, delivery_fee: $('#df').value.trim() || null, min_order: mo ? +mo : null, pickup: $('#pk').checked, delivery_note: $('#dn').value.trim() || null };
    const vis = $('#vis'); if (!vis.disabled) row.status = vis.checked ? 'active' : 'disabled';
    const b = ev.submitter; busy(b, true); $('#oerr').textContent = '';
    const r1 = await sb.from('stores').update(row).eq('id', S.id).select().single();
    let r2 = { error: null };
    if (lat != null) r2 = await sb.from('store_locations').upsert({ store_id: S.id, lat, lng, note: $('#ln').value.trim() || null, is_public: $('#lp').checked, updated_at: new Date().toISOString() }).select().single();
    busy(b, false);
    if (r1.error || r2.error) return $('#oerr').textContent = errMsg(r1.error || r2.error);
    S = r1.data; if (r2.data) LOC = r2.data;
    $('#locAct').hidden = !LOC; toast('انحفظ');
  };
}

// ---------- المشاركة ----------
async function vShare() {
  const url = storeUrl(S.slug);
  $('#view').innerHTML = `${H('المشاركة و QR', 'كل ما انتشر رابطك، زادت طلباتك')}
<div class="g lg-2" style="gap:14px">
<div class="card pad col" style="gap:12px"><b class="h3">رابط متجرك</b>
  <div class="row card" style="padding:6px 6px 6px 12px;gap:8px;background:var(--cream)"><span class="grow clamp1 small" dir="ltr" style="text-align:left">${esc(url)}</span><button class="btn btn-p btn-sm" id="cp">${ic('copy', 16)} نسخ</button></div>
  <div class="g sm-2" style="gap:8px"><button class="btn btn-wa" id="shW">${ic('wa', 18)} واتساب</button><button class="btn btn-l" id="shN">${ic('share', 18)} مشاركة</button></div>
  <div class="note n-info small">${ic('insta', 15)} حط الرابط في البايو حق انستقرام وتيك توك، وفي رسالة الترحيب في واتساب بزنس.</div>
  <div class="field"><label class="label" for="msg">رسالة جاهزة للحالة أو القروبات</label><textarea class="textarea" id="msg" style="min-height:110px">${esc(`صار عندنا متجر في سوق المشاريع 🛍️\n${S.name}${S.tagline ? ' - ' + S.tagline : ''}\nتصفح المنتجات واطلب مباشرة:\n${url}`)}</textarea><button class="btn btn-l btn-sm" id="cpm" style="margin-top:8px;align-self:flex-start">${ic('copy', 16)} انسخ الرسالة</button></div>
</div>
<div class="card pad col" style="gap:12px;align-items:center;text-align:center"><b class="h3">QR للطباعة</b>
  <canvas id="qrc" width="600" height="760" style="width:240px;height:auto;border-radius:14px;box-shadow:var(--sh)"></canvas>
  <span class="small muted">حطه على العلب، الكروت، أو عند الكاشير.</span>
  <button class="btn btn-p" id="dl">${ic('download', 18)} نزّل صورة QR</button></div>
</div>`;
  const msg = `تصفح متجر ${S.name} في سوق المشاريع:\n${url}`;
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(url); toast('نسخنا الرابط'); } catch { prompt('انسخ', url); } };
  $('#cpm').onclick = async () => { try { await navigator.clipboard.writeText($('#msg').value); toast('نسخنا الرسالة'); } catch { } };
  $('#shW').onclick = () => open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  $('#shN').onclick = () => share(S.name, url, S.tagline || '');
  await loadQR();
  drawQR($('#qrc'), url);
  $('#dl').onclick = () => { const a = document.createElement('a'); a.download = `qr-${S.slug}.png`; a.href = $('#qrc').toDataURL('image/png'); a.click(); };
}
function loadQR() {
  if (window.qrcode) return Promise.resolve();
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
}
function drawQR(cv, url) {
  const q = window.qrcode(0, 'M'); q.addData(url); q.make();
  const x = cv.getContext('2d'), W = cv.width, m = q.getModuleCount();
  x.fillStyle = '#0F3D2E'; x.fillRect(0, 0, W, cv.height);
  x.fillStyle = '#fff'; roundRect(x, 40, 40, W - 80, W - 80, 28); x.fill();
  const size = W - 160, cell = size / m, o = 80;
  x.fillStyle = '#0F3D2E';
  for (let r = 0; r < m; r++) for (let c = 0; c < m; c++) if (q.isDark(r, c)) x.fillRect(o + c * cell, o + r * cell, Math.ceil(cell), Math.ceil(cell));
  x.textAlign = 'center'; x.direction = 'rtl';
  x.fillStyle = '#fff'; x.font = '800 40px Almarai, Tahoma, sans-serif'; x.fillText(S.name.slice(0, 26), W / 2, W + 50);
  x.fillStyle = '#F2D57A'; x.font = '700 26px Almarai, Tahoma, sans-serif'; x.fillText('امسح واطلب · سوق المشاريع', W / 2, W + 100);
}
function roundRect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }

// ---------- الرخصة ----------
async function vLicense() {
  const { data: reqs } = await sb.from('license_requests').select('*').eq('store_id', S.id).order('created_at', { ascending: false });
  const st = { none: ['ما رفعت رخصة', 'b-warn'], pending: ['قيد المراجعة', 'b-new'], approved: ['معتمدة', 'b-ok'], rejected: ['مرفوضة', 'b-bad'] }[S.license_status];
  $('#view').innerHTML = `${H('الرخصة', 'الرخصة المعتمدة تعطي متجرك شارة "مرخص" وتخليه ظاهر بشكل دائم')}
<div class="card pad col" style="gap:12px">
  <div class="row between"><b class="h3">حالة الرخصة</b><span class="badge ${st[1]}">${st[0]}</span></div>
  ${S.license_status === 'rejected' && S.license_note ? `<div class="note n-bad small">سبب الرفض: ${esc(S.license_note)}</div>` : ''}
  ${S.license_status === 'approved' ? `<div class="note n-ok small">${ic('shield', 15)} متجرك موثّق. شارة "مشروع مرخص" ظاهرة للعملاء.</div>` : ''}
  ${S.license_status === 'pending' ? '<div class="note n-info small">استلمنا رخصتك وبنراجعها خلال يوم عمل. بيوصلك التحديث هنا.</div>' : ''}
  ${S.license_status !== 'pending' ? `<div class="field"><span class="label">${S.license_status === 'approved' ? 'تحديث الرخصة (عند التجديد)' : 'ارفع صورة الرخصة أو ملف PDF'}</span>
    <label class="card col" for="lf" style="border-style:dashed;padding:22px;align-items:center;text-align:center;cursor:pointer;gap:6px">${ic('shield', 28, 'style="color:var(--g)"')}<b>اختر الملف</b><span class="small muted">صورة واضحة أو PDF، حتى 5MB</span></label>
    <input type="file" id="lf" accept="image/*,application/pdf" class="sr"></div><div id="lst" class="small"></div>` : ''}
  <p class="tiny muted" style="margin:0">${ic('lock', 12)} الرخصة تنحفظ في مكان خاص، ما يشوفها إلا أنت وإدارة المنصة.</p>
</div>
${reqs?.length ? `<div class="card pad" style="margin-top:14px"><b class="h3">السجل</b><div class="col" style="gap:8px;margin-top:10px">${reqs.map(r => `<div class="row between small"><span>${dateAr(r.created_at)}</span><span class="badge ${{ pending: 'b-new', approved: 'b-ok', rejected: 'b-bad' }[r.status]}">${{ pending: 'قيد المراجعة', approved: 'معتمدة', rejected: 'مرفوضة' }[r.status]}</span></div>`).join('')}</div></div>` : ''}
<div class="card pad col" style="gap:6px;margin-top:14px"><b class="h3">ما عندك رخصة؟</b><p class="small muted" style="margin:0">أغلب الإمارات عندها رخص منزلية بإجراءات بسيطة. <a href="guide.html#license">شوف دليل التراخيص</a>.</p></div>`;
  const lf = $('#lf'); if (!lf) return;
  lf.onchange = async e => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return;
    if (file.size > 5 * 1024 * 1024 && file.type === 'application/pdf') return toast('الملف أكبر من 5MB', true);
    $('#lst').innerHTML = '<span class="muted">نرفع الرخصة…</span>';
    try {
      let blob = file, ext = 'pdf', type = file.type;
      if (file.type.startsWith('image/')) { const c = await compress(file, { max: 2000, thumb: 0 }); blob = c.full; ext = c.ext; type = c.full.type; }
      else if (file.type !== 'application/pdf') throw new Error('الملف لازم صورة أو PDF');
      const path = `${S.id}/${Date.now()}.${ext}`;
      const { error } = await sb.storage.from('licenses').upload(path, blob, { contentType: type });
      if (error) throw error;
      const r = await sb.rpc('submit_license', { p_path: path }); if (r.error) throw r.error;
      S.license_status = 'pending'; toast('استلمنا رخصتك'); vLicense();
    } catch (er) { $('#lst').innerHTML = `<span class="err">${esc(errMsg(er))}</span>`; }
  };
}

// ---------- الباقة ----------
async function vPlan() {
  const cur = S.plan;
  const active = isPaid();
  const rows = [['free', 'المجانية', '0', 'حتى 15 منتج، إحصائيات 7 أيام'], ['pro', 'الاحترافية', '49 درهم/شهر', 'منتجات بلا حد، إحصائيات 90 يوم، ظهور أعلى'], ['premium', 'المميزة', '149 درهم/شهر', 'كل الاحترافية + شارة مميز وظهور في الرئيسية']];
  $('#view').innerHTML = `${H('الباقة')}
<div class="card pad col" style="gap:8px;${cur !== 'free' ? 'border:2px solid var(--g)' : ''}">
  <div class="row between"><b class="h3">باقتك: ${PLANS[cur]}</b>${cur !== 'free' ? `<span class="badge ${active ? 'b-ok' : 'b-bad'}">${active ? 'فعالة' : 'منتهية'}</span>` : ''}</div>
  ${S.plan_until ? `<span class="small muted">${active ? 'تنتهي' : 'انتهت'} في ${dateAr(S.plan_until)}</span>` : ''}
  ${cur === 'founder' ? `<div class="note n-gold small">${ic('star', 14)} أنت من أول 50 تاجر. مزايا الاحترافية كاملة، وبعد الفترة المجانية سعرك ثابت 29 درهم بالشهر.</div>` : ''}
</div>
<div class="col" style="gap:10px;margin-top:14px">${rows.map(([k, t, p, d]) => `<div class="card pad row wrapx" style="gap:10px"><div class="grow"><b>${t}</b> <span class="small muted">· ${p}</span><div class="small muted">${d}</div></div>${k === cur ? '<span class="badge b-ok">باقتك</span>' : k === 'free' ? '' : `<button class="btn btn-o btn-sm" data-up="${k}">اطلب الترقية</button>`}</div>`).join('')}</div>
<p class="small muted" style="margin-top:12px">الترقية تفتح لك تذكرة دعم ونتواصل معك لطريقة الدفع، والباقة تتفعل خلال يوم عمل. <a href="plans.html">تفاصيل الباقات</a></p>`;
  $$('[data-up]').forEach(b => b.onclick = async () => {
    const name = PLANS[b.dataset.up];
    if (!await confirmBox(`نرسل طلب ترقية لباقة ${name}؟ بنتواصل معك لطريقة الدفع.`, 'أرسل الطلب')) return;
    const { error } = await sb.rpc('open_ticket', { p_subject: 'طلب ترقية إلى ' + name, p_body: `أبي أرقي متجري (${S.name}) إلى الباقة ${name}.` });
    if (error) return toast(errMsg(error), true);
    toast('وصل طلبك، بنتواصل معك'); location.hash = '#support';
  });
}

// ---------- الدعم ----------
async function vSupport() {
  const { data: t } = await sb.from('tickets').select('*').eq('store_id', S.id).order('updated_at', { ascending: false });
  const st = { open: ['بانتظار الدعم', 'b-new'], answered: ['وصلك رد', 'b-warn'], closed: ['مغلقة', 'b-ok'] };
  $('#view').innerHTML = `${H('الدعم الفني', 'نرد عليك هنا وعادة خلال يوم عمل', '<button class="btn btn-p" id="nt">' + ic('plus', 18) + ' تذكرة جديدة</button>')}
<div class="col" style="gap:10px">${t?.length ? t.map(x => `<button class="card pad row" data-t="${x.id}" style="text-align:right;cursor:pointer;gap:10px;width:100%"><span class="grow col" style="gap:2px"><b>${esc(x.subject)}</b><span class="tiny muted">#${x.id} · ${ago(x.updated_at)}</span></span><span class="badge ${st[x.status][1]}">${st[x.status][0]}</span></button>`).join('') : '<div class="card empty"><b>ما عندك تذاكر</b>إذا عندك أي مشكلة أو سؤال، افتح تذكرة ونرد عليك.</div>'}</div>`;
  $('#nt').onclick = () => {
    const s = sheet('تذكرة جديدة', `<form class="col" id="tf"><div class="field"><label class="label" for="ts">الموضوع</label><input class="input" id="ts" maxlength="120" required></div><div class="field"><label class="label" for="tb">التفاصيل</label><textarea class="textarea" id="tb" maxlength="2000" required></textarea></div><button class="btn btn-p">أرسل</button></form>`);
    $('#tf', s.body).onsubmit = async e => {
      e.preventDefault(); const b = e.submitter; busy(b, true);
      const { error } = await sb.rpc('open_ticket', { p_subject: $('#ts', s.body).value, p_body: $('#tb', s.body).value });
      busy(b, false); if (error) return toast(errMsg(error), true);
      s.close(); toast('وصلت تذكرتك'); vSupport();
    };
  };
  $$('[data-t]').forEach(b => b.onclick = () => thread(t.find(x => x.id == b.dataset.t)));
}
async function thread(t) {
  const { data: m } = await sb.from('ticket_messages').select('*').eq('ticket_id', t.id).order('created_at');
  const s = sheet(t.subject, `<div class="col" style="gap:8px;margin-bottom:12px">${m.map(x => x.sender === 'system' ? `<div class="tiny muted" style="text-align:center">${esc(x.body)} · ${ago(x.created_at)}</div>` : `<div style="max-width:85%;align-self:${x.sender === 'merchant' ? 'flex-start' : 'flex-end'};background:${x.sender === 'merchant' ? 'var(--cream)' : 'var(--okb)'};border-radius:14px;padding:10px 12px"><div class="tiny" style="font-weight:800;color:var(--g)">${x.sender === 'merchant' ? 'أنت' : 'الدعم'}</div><div style="white-space:pre-line;font-size:14px">${esc(x.body)}</div><div class="tiny muted">${ago(x.created_at)}</div></div>`).join('')}</div>
${t.status === 'answered' ? `<form class="col" id="rf"><label class="sr" for="rb">ردك</label><textarea class="textarea" id="rb" maxlength="2000" placeholder="اكتب ردك" required></textarea><div class="row" style="gap:8px"><button class="btn btn-p grow">أرسل</button><button type="button" class="btn btn-l" id="cl">انحلت، أغلق التذكرة</button></div></form>`
      : t.status === 'open' ? '<div class="note n-info small">رسالتك وصلت. تقدر ترد مرة ثانية بعد ما يرد الدعم.</div>' : '<div class="note n-ok small">التذكرة مغلقة.</div>'}`);
  const f = $('#rf', s.body); if (!f) return;
  f.onsubmit = async e => { e.preventDefault(); const b = e.submitter; busy(b, true); const { error } = await sb.rpc('reply_ticket', { p_ticket: t.id, p_body: $('#rb', s.body).value }); busy(b, false); if (error) return toast(errMsg(error), true); s.close(); toast('انرسل ردك'); vSupport(); refreshBadges(); };
  $('#cl', s.body).onclick = async () => { const { error } = await sb.rpc('reply_ticket', { p_ticket: t.id, p_body: null, p_close: true }); if (error) return toast(errMsg(error), true); s.close(); vSupport(); refreshBadges(); };
}

const VIEWS = { home: vHome, orders: vOrders, products: vProducts, store: vStore, ops: vOps, share: vShare, license: vLicense, plan: vPlan, support: vSupport };
boot();
