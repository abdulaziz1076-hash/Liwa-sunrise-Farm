import { sb, $, $$, esc, ic, chrome, money, img, initial, tint, cart, fav, toast, sheet, share, track, waLink, qs, catName, loadCats, MODES, visitor, errMsg, busy, storeUrl, setTitle, CONFIGURED } from '../core.js';
import { showMap, gmaps } from '../map.js';

chrome({ active: 'market', tab: 'market', search: false });
const app = $('#app');
app.innerHTML = `<div class="sk" style="height:200px;border-radius:0"></div><div class="wrap" style="padding-top:16px"><div class="sk" style="height:90px;margin-bottom:14px"></div><div class="g sm-2 md-3 lg-4">${'<div class="sk" style="height:240px"></div>'.repeat(4)}</div></div>`;

let S, LOC = null, PRODUCTS = [], section = '', term = '';
const slug = qs('s'), id = qs('id');
if (CONFIGURED) init();

async function init() {
  await loadCats();
  let q = sb.from('stores').select('*');
  q = slug ? q.eq('slug', slug) : q.eq('id', Number(id) || 0);
  const { data } = await q.maybeSingle();
  if (!data) {
    app.innerHTML = `<div class="wrap sec"><div class="card empty"><b>المتجر غير متاح</b>يمكن الرابط غلط، أو المتجر متوقف حالياً.<div style="margin-top:14px"><a class="btn btn-p" href="market.html">ارجع للسوق</a></div></div></div>`;
    setTitle('المتجر غير متاح'); return;
  }
  S = data;
  const [{ data: prods }, { data: loc }] = await Promise.all([
    sb.from('products').select('*').eq('store_id', S.id).order('sort').order('created_at'),
    sb.from('store_locations').select('lat,lng,note').eq('store_id', S.id).maybeSingle()
  ]);
  PRODUCTS = prods || []; LOC = loc || null;
  setTitle(S.name);
  const md = document.querySelector('meta[name=description]'); if (md) md.content = (S.tagline || S.about || `${S.name} في سوق المشاريع`).slice(0, 160);
  render();
  track(S.id, 'view');
  const p = qs('p'); if (p) { const x = PRODUCTS.find(y => y.id === p); x && openProduct(x); }
}

function render() {
  const lic = S.license_status === 'approved';
  const mode = MODES[S.mode] || MODES.open;
  const sections = [...new Set(PRODUCTS.map(p => p.section).filter(Boolean))];
  const socials = [
    S.instagram && ['insta', 'انستقرام', 'https://instagram.com/' + S.instagram.replace(/^@/, '')],
    S.tiktok && ['share', 'تيك توك', 'https://www.tiktok.com/@' + S.tiktok.replace(/^@/, '')],
    S.snapchat && ['share', 'سناب شات', 'https://www.snapchat.com/add/' + S.snapchat.replace(/^@/, '')],
    S.website && ['globe', 'الموقع', /^https?:/.test(S.website) ? S.website : 'https://' + S.website],
    S.public_email && ['mail', S.public_email, 'mailto:' + S.public_email]
  ].filter(Boolean);
  const info = [
    [ic('pin', 16), [S.emirate, S.area].filter(Boolean).join(' · ')],
    S.prep_time && [ic('clock', 16), 'التجهيز: ' + S.prep_time],
    S.delivery_fee && [ic('truck', 16), 'التوصيل: ' + S.delivery_fee],
    S.min_order && [ic('cart', 16), 'أقل طلب: ' + money(S.min_order)],
    S.pickup && [ic('store', 16), 'استلام من المكان متاح'],
    [ic('globe', 16), { emirate: 'يخدم إمارته', uae: 'يوصل لكل الإمارات', gcc: 'يوصل للخليج' }[S.coverage]]
  ].filter(Boolean);

  app.innerHTML = `
<div style="position:relative;background:${tint(S.id)}" class="store-cover">
  <div style="aspect-ratio:16/7;max-height:340px;width:100%;overflow:hidden">${S.cover_url ? img(S.cover_url, '', { sizes: '100vw', eager: true, full: true, cls: 'cvimg' }) : ''}</div>
</div>
<div class="wrap" style="margin-top:-40px;position:relative">
  <div class="card pad col" style="gap:12px;box-shadow:var(--sh)">
    <div class="row" style="align-items:flex-start;gap:14px">
      <span style="width:78px;height:78px;border-radius:50%;border:4px solid #fff;background:var(--g);color:var(--gold);font-size:30px;font-weight:800;display:flex;align-items:center;justify-content:center;overflow:hidden;flex:none;margin-top:-36px;box-shadow:0 4px 12px rgba(0,0,0,.1)">${S.logo_url ? `<img src="${esc(S.logo_url)}" alt="شعار ${esc(S.name)}" style="width:100%;height:100%;object-fit:cover">` : initial(S.name)}</span>
      <div class="grow col" style="gap:4px">
        <h1 class="h2" style="line-height:1.35">${esc(S.name)}</h1>
        <div class="row wrapx" style="gap:6px">${lic ? `<span class="badge b-lic">${ic('shield', 13)} مشروع مرخص</span>` : '<span class="badge b-new">متجر جديد</span>'}${S.is_featured ? '<span class="badge b-feat">مميز</span>' : ''}<span class="badge ${mode[1]}">${mode[0]}</span><span class="small muted">${esc(catName(S.category))}</span></div>
      </div>
      <button class="ibtn md-up" id="favBtn" aria-pressed="false" aria-label="أضف للمفضلة">${ic('heart')}</button>
    </div>
    ${S.tagline ? `<p class="lead" style="margin:0">${esc(S.tagline)}</p>` : ''}
    ${S.notice || S.mode !== 'open' ? `<div class="note ${S.mode === 'closed' ? 'n-bad' : 'n-warn'}">${S.mode === 'closed' ? `المتجر مغلق مؤقتاً${S.closed_until ? ' لين ' + new Date(S.closed_until).toLocaleDateString('ar-AE', { day: 'numeric', month: 'long' }) : ''}. تقدر تتصفح وتتواصل، بس الطلبات متوقفة.` : S.mode === 'busy' ? 'عليه ضغط طلبات الحين، يمكن يتأخر التجهيز.' : ''}${S.notice ? `<div>${esc(S.notice)}</div>` : ''}</div>` : ''}
    <div class="row wrapx small muted" style="gap:6px 16px">${info.map(([i, t]) => `<span class="row" style="gap:5px">${i}${esc(t)}</span>`).join('')}</div>
    <div class="row wrapx" style="gap:8px">
      ${S.whatsapp ? `<a class="btn btn-wa grow" style="min-width:150px" href="${waLink(S.whatsapp, `السلام عليكم، شفت متجركم "${S.name}" في سوق المشاريع`)}" target="_blank" rel="noopener" data-contact>${ic('wa')} تواصل واتساب</a>` : ''}
      ${S.phone ? `<a class="btn btn-o" href="tel:${esc(S.phone)}" data-contact>${ic('phone', 18)} اتصال</a>` : ''}
      <button class="btn btn-l" id="shareBtn">${ic('share', 18)} مشاركة</button>
      <button class="btn btn-l sm-only" id="favBtn2" aria-pressed="false">${ic('heart', 18)} <span>المفضلة</span></button>
    </div>
  </div>
</div>

<div class="wrap g side-l" style="padding-top:18px;gap:18px">
  <section class="col" style="gap:12px" aria-labelledby="ph">
    <div class="row between"><h2 class="h2" id="ph">المنتجات <span class="small muted">(${PRODUCTS.length})</span></h2></div>
    ${PRODUCTS.length > 8 ? `<div class="hsearch card" style="border-color:var(--line2)">${ic('search', 18)}<label class="sr" for="ps">ابحث في المتجر</label><input id="ps" placeholder="ابحث في منتجات المتجر"></div>` : ''}
    ${sections.length > 1 ? `<div class="scroll-x" id="secs"><button class="chip on" data-sec="">الكل</button>${sections.map(s => `<button class="chip" data-sec="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}
    <div class="g sm-2 md-3" id="prods"></div>
  </section>
  <aside class="col" style="gap:14px">
    ${S.about ? `<div class="card pad col" style="gap:8px"><h2 class="h3">عن المتجر</h2><p style="margin:0;white-space:pre-line;font-size:14.5px;line-height:1.9;color:var(--ink2)">${esc(S.about)}</p></div>` : ''}
    ${S.delivery_note ? `<div class="card pad col" style="gap:6px"><h2 class="h3">التوصيل والاستلام</h2><p style="margin:0;font-size:14px;color:var(--ink2);white-space:pre-line">${esc(S.delivery_note)}</p></div>` : ''}
    <div class="card pad col" style="gap:10px"><h2 class="h3">الموقع</h2>
      <span class="row small" style="gap:6px">${ic('pin', 16)}${esc([S.area, S.emirate].filter(Boolean).join('، '))}</span>
      ${LOC ? `<div class="mapbox" id="map" role="img" aria-label="موقع المتجر على الخريطة"></div>${LOC.note ? `<span class="small muted">${esc(LOC.note)}</span>` : ''}
      <div class="row wrapx" style="gap:8px"><a class="btn btn-o btn-sm" href="${gmaps(LOC.lat, LOC.lng)}" target="_blank" rel="noopener">${ic('pin', 16)} افتح في خرائط Google</a><button class="btn btn-l btn-sm" id="shareLoc">${ic('share', 16)} أرسل الموقع للمندوب</button></div>` : '<span class="small muted">الموقع الدقيق يرسله صاحب المشروع للمندوب عند الطلب.</span>'}
    </div>
    ${socials.length ? `<div class="card pad col" style="gap:4px"><h2 class="h3">حسابات المتجر</h2><div class="menu-list">${socials.map(([i, t, h]) => `<a href="${esc(h)}" target="_blank" rel="noopener">${ic(i)}<span class="grow clamp1" dir="auto">${esc(t)}</span>${ic('fwd', 16)}</a>`).join('')}</div></div>` : ''}
    <div class="small muted" style="padding:0 4px">في المتجر منذ ${new Date(S.created_at).toLocaleDateString('ar-AE', { month: 'long', year: 'numeric' })} · <button class="link small" id="report" style="color:var(--mute)">${ic('flag', 13)} بلّغ عن المتجر</button></div>
  </aside>
</div>
<div id="cartbar"></div>`;

  drawProducts();
  $$('[data-sec]').forEach(b => b.onclick = () => { section = b.dataset.sec; $$('[data-sec]').forEach(x => x.classList.toggle('on', x === b)); drawProducts(); });
  const ps = $('#ps'); if (ps) ps.oninput = () => { term = ps.value.trim(); drawProducts(); };
  $$('[data-contact]').forEach(a => a.addEventListener('click', () => track(S.id, 'contact')));
  $('#shareBtn').onclick = () => { track(S.id, 'share'); share(S.name, storeUrl(S.slug), S.tagline || ''); };
  const favSync = () => { const on = fav.has(S.id); ['#favBtn', '#favBtn2'].forEach(s => { const b = $(s); if (!b) return; b.setAttribute('aria-pressed', on); b.style.color = on ? '#B23B3B' : ''; b.querySelector('svg').setAttribute('fill', on ? 'currentColor' : 'none'); }); };
  ['#favBtn', '#favBtn2'].forEach(s => $(s) && ($(s).onclick = () => { const on = fav.toggle(S.id); favSync(); toast(on ? 'انضاف للمفضلة' : 'انشال من المفضلة'); }));
  favSync();
  $('#report').onclick = report;
  if (LOC) {
    showMap($('#map'), LOC.lat, LOC.lng).catch(() => { $('#map').innerHTML = '<div class="empty small">تعذر تحميل الخريطة</div>'; });
    $('#shareLoc').onclick = () => share('موقع ' + S.name, gmaps(LOC.lat, LOC.lng), `موقع ${S.name}${LOC.note ? ' - ' + LOC.note : ''}`);
  }
  cartBar();
}

function drawProducts() {
  const t = term.toLowerCase();
  const list = PRODUCTS.filter(p => (!section || p.section === section) && (!t || (p.name + ' ' + (p.description || '')).toLowerCase().includes(t)));
  $('#prods').innerHTML = list.length ? list.map(p => {
    const off = p.old_price && p.price && p.old_price > p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0;
    return `<div class="card pcard">
<button class="im" data-open="${p.id}" aria-label="تفاصيل ${esc(p.name)}">${p.images?.[0] ? img(p.images[0], p.name, { sizes: '(min-width:1100px) 22vw, (min-width:700px) 33vw, 50vw' }) : `<span class="ph" style="background:${tint(S.id)}">${initial(p.name)}</span>`}</button>
${off ? `<span class="off">-${off}%</span>` : ''}${p.is_available ? '' : '<span class="soldout" style="bottom:auto;aspect-ratio:1/1">غير متوفر</span>'}
<div class="bd"><button class="nm clamp2" data-open="${p.id}">${esc(p.name)}</button>
<div class="row between" style="margin-top:auto;gap:6px"><span><span class="price">${p.price != null ? money(p.price) : '<span class="small">السعر حسب الطلب</span>'}</span>${off ? ` <span class="oldp">${money(p.old_price)}</span>` : ''}</span>
${p.is_available && S.mode !== 'closed' ? `<button class="ibtn" style="width:38px;height:38px;background:var(--g);color:#fff;border:0" data-add="${p.id}" aria-label="أضف ${esc(p.name)} للسلة">${ic('plus', 18)}</button>` : ''}</div></div></div>`;
  }).join('') : `<div class="card empty" style="grid-column:1/-1"><b>${PRODUCTS.length ? 'ما فيه نتائج' : 'المنتجات قريباً'}</b>${PRODUCTS.length ? 'جرّب كلمة ثانية' : 'تقدر تتواصل مع المتجر على واتساب وتسأل عن المتوفر.'}</div>`;
  $$('[data-open]').forEach(b => b.onclick = () => openProduct(PRODUCTS.find(p => p.id === b.dataset.open)));
  $$('[data-add]').forEach(b => b.onclick = () => { cart.add(PRODUCTS.find(p => p.id === b.dataset.add), S); toast('انضاف للسلة'); cartBar(); });
}

function openProduct(p) {
  track(S.id, 'product_view', p.id);
  history.replaceState(null, '', `store.html?s=${encodeURIComponent(S.slug)}&p=${p.id}`);
  let qty = 1, i = 0;
  const imgs = p.images || [];
  const s = sheet(p.name, `<div class="col" style="gap:12px">
${imgs.length ? `<div style="position:relative;border-radius:14px;overflow:hidden;background:var(--sand);aspect-ratio:1/1"><img id="pimg" src="${esc(imgs[0])}" alt="${esc(p.name)}" style="width:100%;height:100%;object-fit:cover">
${imgs.length > 1 ? `<div class="row" style="position:absolute;bottom:10px;left:0;right:0;justify-content:center;gap:6px">${imgs.map((_, k) => `<button data-i="${k}" aria-label="صورة ${k + 1}" style="width:10px;height:10px;border-radius:50%;border:0;padding:0;background:${k ? 'rgba(255,255,255,.6)' : '#fff'};cursor:pointer"></button>`).join('')}</div>` : ''}</div>` : ''}
<div class="row between"><span><span class="price" style="font-size:20px">${p.price != null ? money(p.price) : 'السعر حسب الطلب'}</span> ${p.old_price && p.price && p.old_price > p.price ? `<span class="oldp">${money(p.old_price)}</span>` : ''}</span>${p.section ? `<span class="badge b-new">${esc(p.section)}</span>` : ''}</div>
${p.description ? `<p style="margin:0;white-space:pre-line;line-height:1.9;color:var(--ink2)">${esc(p.description)}</p>` : ''}
${p.is_available && S.mode !== 'closed' ? `<div class="row"><div class="row card" style="padding:4px;gap:4px"><button class="ibtn" style="border:0" data-q="-1" aria-label="أقل">${ic('minus', 18)}</button><b id="qv" class="num" style="min-width:28px;text-align:center" aria-live="polite">1</b><button class="ibtn" style="border:0" data-q="1" aria-label="أكثر">${ic('plus', 18)}</button></div>
<button class="btn btn-p grow" id="addBtn">${ic('cart', 18)} أضف للسلة</button></div>` : `<div class="note n-warn">${p.is_available ? 'المتجر مغلق مؤقتاً' : 'هذا المنتج غير متوفر حالياً'}</div>`}
${S.whatsapp ? `<a class="btn btn-l" href="${waLink(S.whatsapp, `السلام عليكم، عندي استفسار عن "${p.name}" من متجركم في سوق المشاريع`)}" target="_blank" rel="noopener" data-c>${ic('wa', 18)} اسأل عن المنتج</a>` : ''}
</div>`, { onClose: () => history.replaceState(null, '', `store.html?s=${encodeURIComponent(S.slug)}`) });
  $$('[data-i]', s.body).forEach(b => b.onclick = () => { i = +b.dataset.i; $('#pimg', s.body).src = imgs[i]; $$('[data-i]', s.body).forEach((x, k) => x.style.background = k === i ? '#fff' : 'rgba(255,255,255,.6)'); });
  $$('[data-q]', s.body).forEach(b => b.onclick = () => { qty = Math.max(1, Math.min(50, qty + +b.dataset.q)); $('#qv', s.body).textContent = qty; });
  const ab = $('#addBtn', s.body); if (ab) ab.onclick = () => { cart.add(p, S, qty); s.close(); toast('انضاف للسلة'); cartBar(); };
  const c = $('[data-c]', s.body); if (c) c.onclick = () => track(S.id, 'contact');
}

function cartBar() {
  const items = cart.all().filter(i => i.store_id === S.id);
  const el = $('#cartbar'); if (!el) return;
  if (!items.length) { el.innerHTML = ''; return; }
  const q = items.reduce((a, i) => a + i.qty, 0), t = items.reduce((a, i) => a + (i.price || 0) * i.qty, 0);
  el.innerHTML = `<div style="position:fixed;inset-inline:12px;bottom:calc(var(--bn) + 10px + env(safe-area-inset-bottom));z-index:44;max-width:560px;margin-inline:auto" class="cbar"><a href="cart.html#s${S.id}" class="btn btn-p btn-block" style="justify-content:space-between;box-shadow:0 8px 24px rgba(15,61,46,.3);min-height:54px"><span class="row" style="gap:8px">${ic('cart', 20)} السلة (${q})</span><span>${t ? money(t) + ' · ' : ''}أكمل الطلب ←</span></a></div>`;
}
const st = document.createElement('style'); st.textContent = '@media(min-width:700px){.cbar{bottom:20px!important}}.cvimg{width:100%;height:100%;object-fit:cover}';
document.head.appendChild(st);

function report() {
  const s = sheet('بلّغ عن المتجر', `<form class="col" id="rf">
<p class="small muted" style="margin:0">بلاغك يوصل إدارة سوق المشاريع مباشرة، وما نشارك بياناتك مع المتجر.</p>
<div class="field"><label class="label" for="rr">السبب</label><select class="select" id="rr" required><option value="no_reply">ما يرد على الطلبات</option><option value="quality">مشكلة في الجودة أو الطلب</option><option value="wrong_info">معلومات غلط</option><option value="unlicensed">أشك إنه غير مرخص</option><option value="other">شي ثاني</option></select></div>
<div class="field"><label class="label" for="rd">التفاصيل</label><textarea class="textarea" id="rd" maxlength="1000" required></textarea></div>
<div class="field"><label class="label" for="rc">رقمك أو إيميلك (اختياري، عشان نرد عليك)</label><input class="input" id="rc" maxlength="80"></div>
<button class="btn btn-p">أرسل البلاغ</button></form>`);
  $('#rf', s.body).onsubmit = async e => {
    e.preventDefault(); const b = e.submitter; busy(b, true);
    const { error } = await sb.rpc('submit_report', { p_store: S.id, p_reason: $('#rr', s.body).value, p_details: $('#rd', s.body).value, p_contact: $('#rc', s.body).value, p_visitor: visitor() });
    busy(b, false);
    if (error) return toast(errMsg(error), true);
    s.close(); toast('وصلنا بلاغك، شكراً لك');
  };
}
