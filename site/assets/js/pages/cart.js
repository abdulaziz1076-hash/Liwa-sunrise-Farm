import { sb, $, $$, esc, ic, chrome, money, cart, toast, sheet, errMsg, busy, waLink, normPhone, thumb, initial, siteUrl, track, MODES, CONFIGURED } from '../core.js';
import { gmaps } from '../map.js';

chrome({ tab: 'cart', search: false });
const app = $('#app');
const me = { name: localStorage.getItem('sq_name') || '', wa: localStorage.getItem('sq_me') || '', loc: sessionStorage.getItem('sq_loc') || '' };
let STORES = {}, LIVE = {};

async function load() {
  const items = cart.all();
  if (!items.length) return draw();
  const sids = [...new Set(items.map(i => i.store_id))];
  const [{ data: st }, { data: pr }] = await Promise.all([
    sb.from('stores').select('id,slug,name,whatsapp,phone,mode,min_order,delivery_fee,pickup,emirate').in('id', sids),
    sb.from('products').select('id,name,price,is_available,images').in('id', items.map(i => i.id))
  ]);
  STORES = Object.fromEntries((st || []).map(s => [s.id, s]));
  LIVE = Object.fromEntries((pr || []).map(p => [p.id, p]));
  // تحديث الأسعار والأسماء من القاعدة
  cart.save(items.map(i => LIVE[i.id] ? { ...i, name: LIVE[i.id].name, price: LIVE[i.id].price, img: (LIVE[i.id].images || [])[0] || '' } : i));
  draw();
}

function draw() {
  const items = cart.all();
  if (!items.length) {
    app.innerHTML = `<div class="wrap sec"><div class="card empty"><span style="display:inline-flex;color:var(--gold);margin-bottom:8px">${ic('cart', 40)}</span><b>سلتك فاضية</b>تصفح السوق وأضف اللي يعجبك، وبعدها ترسل طلبك على واتساب.<div style="margin-top:16px"><a class="btn btn-p" href="market.html">ادخل السوق</a></div></div></div>`;
    return;
  }
  const groups = {};
  items.forEach(i => (groups[i.store_id] ||= []).push(i));
  app.innerHTML = `<div class="wrap" style="padding-top:18px">
<h1 class="h2" style="margin-bottom:4px">السلة</h1>
<p class="small muted" style="margin:0 0 14px">كل متجر يوصله طلب مستقل على واتساب برقم مرجعي. الدفع والتوصيل تتفقون عليه مع صاحب المشروع.</p>
<div class="g side-l" style="gap:16px">
<div class="col" style="gap:14px" id="groups">${Object.entries(groups).map(([sid, list]) => group(+sid, list)).join('')}</div>
<aside class="card pad col" style="gap:12px;position:sticky;top:84px">
  <h2 class="h3">بياناتك للطلب</h2>
  <div class="field"><label class="label" for="cname">اسمك</label><input class="input" id="cname" value="${esc(me.name)}" autocomplete="name" maxlength="60"></div>
  <div class="field"><label class="label" for="cwa">رقم واتسابك</label><input class="input" id="cwa" value="${esc(me.wa)}" inputmode="tel" autocomplete="tel" placeholder="05xxxxxxxx" dir="ltr" style="text-align:right"><span class="hint">يوصل لصاحب المشروع عشان يتواصل معك.</span></div>
  <div class="field"><span class="label">موقع التوصيل (اختياري)</span>
    <div id="locBox">${locView()}</div></div>
  <p class="tiny muted" style="margin:0">بياناتك تنحفظ في جهازك بس، عشان ما تكتبها كل مرة.</p>
</aside></div></div>`;
  bind();
}

function locView() {
  return me.loc ? `<div class="row card" style="padding:10px;gap:8px">${ic('pin', 18, 'style="color:var(--ok)"')}<span class="small grow">انضاف موقعك</span><a class="small" href="${esc(me.loc)}" target="_blank" rel="noopener">عرض</a><button class="link small" id="locX">شيل</button></div>`
    : `<button class="btn btn-l btn-block" id="locBtn" type="button">${ic('locate', 18)} أضف موقعي الحالي</button><span class="hint">يحتاج تسمح للمتصفح يعرف موقعك. يفيد المندوب يوصل لك بسرعة.</span>`;
}

function group(sid, list) {
  const s = STORES[sid];
  const name = s?.name || list[0].store_name;
  const total = list.reduce((a, i) => a + (i.price || 0) * i.qty, 0);
  const unpriced = list.some(i => i.price == null);
  const gone = list.filter(i => LIVE[i.id] && !LIVE[i.id].is_available || !LIVE[i.id] && Object.keys(LIVE).length);
  const closed = !s || s.mode === 'closed';
  const below = s?.min_order && !unpriced && total < s.min_order;
  return `<section class="card" id="s${sid}" aria-label="طلب ${esc(name)}">
<div class="row between pad" style="border-bottom:1px solid var(--line);padding-block:12px"><a href="store.html?s=${encodeURIComponent(s?.slug || list[0].store_slug)}" class="row" style="text-decoration:none;color:var(--ink);gap:8px">${ic('store', 18, 'style="color:var(--g)"')}<strong>${esc(name)}</strong></a>${s ? `<span class="badge ${MODES[s.mode][1]}">${MODES[s.mode][0].split(' ')[0]}</span>` : '<span class="badge b-bad">غير متاح</span>'}</div>
<div class="col" style="gap:0">${list.map(i => `<div class="row pad" style="gap:12px;border-bottom:1px solid #F3EEE6;padding-block:12px">
<span style="width:60px;height:60px;border-radius:10px;overflow:hidden;background:var(--sand);flex:none;display:flex;align-items:center;justify-content:center;font-weight:800;color:#7A6A44">${i.img ? `<img src="${esc(thumb(i.img))}" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover" onerror="this.onerror=null;this.src='${esc(i.img)}'">` : initial(i.name)}</span>
<div class="grow col" style="gap:4px"><strong class="clamp2" style="font-size:14px">${esc(i.name)}</strong>
<span class="small ${gone.includes(i) ? 'err' : 'muted'}">${gone.includes(i) ? 'غير متوفر الحين' : i.price != null ? money(i.price) : 'السعر حسب الطلب'}</span></div>
<div class="row card" style="padding:2px;gap:0"><button class="ibtn" style="border:0;width:36px;height:36px" data-q="${i.id}" data-d="-1" aria-label="أقل">${ic(i.qty > 1 ? 'minus' : 'trash', 16)}</button><b class="num" style="min-width:24px;text-align:center">${i.qty}</b><button class="ibtn" style="border:0;width:36px;height:36px" data-q="${i.id}" data-d="1" aria-label="أكثر">${ic('plus', 16)}</button></div></div>`).join('')}</div>
<div class="pad col" style="gap:10px">
<div class="field"><label class="label" for="n${sid}">ملاحظات للمتجر</label><textarea class="textarea" id="n${sid}" maxlength="300" style="min-height:70px" placeholder="مثال: بدون مكسرات، التوصيل بعد العصر"></textarea></div>
<div class="row between"><span class="muted">المجموع${s?.delivery_fee ? ' (بدون التوصيل)' : ''}</span><b class="price num" style="font-size:18px">${total ? money(total) : '—'}${unpriced ? ' <span class="small muted">+ أصناف بسعر حسب الطلب</span>' : ''}</b></div>
${s?.delivery_fee ? `<span class="small muted">${ic('truck', 15)} التوصيل: ${esc(s.delivery_fee)}</span>` : ''}
${below ? `<div class="note n-warn small">أقل طلب عند هذا المتجر ${money(s.min_order)}</div>` : ''}
${closed ? `<div class="note n-bad small">${s ? 'المتجر مغلق مؤقتاً وما يستقبل طلبات.' : 'المتجر غير متاح حالياً.'}</div>` : !s.whatsapp ? `<div class="note n-warn small">المتجر ما أضاف رقم واتساب.${s.phone ? ` تقدر تتصل: <a href="tel:${esc(s.phone)}">${esc(s.phone)}</a>` : ''}</div>` : `<button class="btn btn-wa btn-block" data-send="${sid}" ${gone.length || below ? 'disabled' : ''}>${ic('wa')} أرسل الطلب على واتساب</button>`}
</div></section>`;
}

function bind() {
  $$('[data-q]').forEach(b => b.onclick = () => { const i = cart.all().find(x => x.id === b.dataset.q); cart.setQty(b.dataset.q, i.qty + +b.dataset.d); draw(); });
  $('#cname').oninput = e => localStorage.setItem('sq_name', me.name = e.target.value.trim());
  $('#cwa').oninput = e => localStorage.setItem('sq_me', me.wa = e.target.value.trim());
  bindLoc();
  $$('[data-send]').forEach(b => b.onclick = () => send(+b.dataset.send, b));
  if (location.hash) { const t = $(location.hash); t && t.scrollIntoView({ block: 'start' }); }
}
function bindLoc() {
  const lb = $('#locBtn'), lx = $('#locX');
  if (lx) lx.onclick = () => { me.loc = ''; sessionStorage.removeItem('sq_loc'); $('#locBox').innerHTML = locView(); bindLoc(); };
  if (lb) lb.onclick = () => {
    if (!navigator.geolocation) return toast('جهازك ما يدعم تحديد الموقع', true);
    busy(lb, true, 'نحدد موقعك…');
    navigator.geolocation.getCurrentPosition(p => {
      me.loc = gmaps(p.coords.latitude, p.coords.longitude); sessionStorage.setItem('sq_loc', me.loc);
      $('#locBox').innerHTML = locView(); bindLoc(); toast('انضاف موقعك');
    }, () => { busy(lb, false); toast('ما قدرنا نحدد موقعك. تأكد إنك سمحت للمتصفح', true); }, { enableHighAccuracy: true, timeout: 15000 });
  };
}

async function send(sid, btn) {
  const wa = normPhone(me.wa);
  if (wa.length < 11) { toast('اكتب رقم واتسابك صح، مثال 0501234567', true); $('#cwa').focus(); return; }
  const list = cart.all().filter(i => i.store_id === sid);
  const note = $('#n' + sid).value.trim();
  busy(btn, true, 'نجهز طلبك…');
  const { data, error } = await sb.rpc('create_order', {
    p_store: sid, p_items: list.map(i => ({ id: i.id, qty: i.qty })), p_whatsapp: wa,
    p_note: [me.name && 'الاسم: ' + me.name, note].filter(Boolean).join('\n') || null, p_location: me.loc || null
  });
  busy(btn, false);
  if (error) { toast(errMsg(error), true); if (/product_unavailable/.test(error.message)) load(); return; }
  track(sid, 'order');
  const lines = data.lines.map(l => `• ${l.qty} × ${l.name}${l.price != null ? ` (${money(l.price)})` : ''}`).join('\n');
  const msg = `السلام عليكم ${data.store_name}،\nطلب جديد من سوق المشاريع\nرقم الطلب: ${data.number}\n\n${lines}\n\nالمجموع: ${data.priced ? money(data.subtotal) : (data.subtotal ? money(data.subtotal) + ' + أصناف بسعر حسب الطلب' : 'حسب الاتفاق')}${me.name ? `\nالاسم: ${me.name}` : ''}${note ? `\nملاحظات: ${note}` : ''}${me.loc ? `\nموقعي: ${me.loc}` : ''}\n\n${siteUrl()}`;
  const link = waLink(data.store_whatsapp, msg);
  cart.clearStore(sid);
  const s = sheet('طلبك جاهز', `<div class="col" style="gap:14px;text-align:center">
<span style="margin:auto;width:64px;height:64px;border-radius:50%;background:var(--okb);color:var(--ok);display:flex;align-items:center;justify-content:center">${ic('check', 32)}</span>
<div><div class="muted small">رقم طلبك</div><b style="font-size:26px;color:var(--g)" class="num">${esc(data.number)}</b></div>
<p class="lead" style="margin:0">آخر خطوة: اضغط الزر وأرسل الرسالة في واتساب عشان يوصل الطلب لـ <b>${esc(data.store_name)}</b>.</p>
<a class="btn btn-wa btn-block" href="${esc(link)}" target="_blank" rel="noopener" style="min-height:56px;font-size:16px">${ic('wa')} افتح واتساب وأرسل</a>
<span class="tiny muted">إذا ما انفتح واتساب، تأكد إنه مثبت في جهازك.</span></div>`, { onClose: () => load() });
  $('a', s.body).addEventListener('click', () => setTimeout(() => s.close(), 600));
}

if (CONFIGURED) load(); else draw();
addEventListener('pageshow', e => { if (e.persisted) load(); });
