import { sb, $, esc, ic, chrome, storeCard, loadCats, skel, n, STORE_PUBLIC, CONFIGURED } from '../core.js';

chrome({ active: '', tab: 'home', search: false });
const app = $('#app');
app.innerHTML = `
<section class="sec"><div class="wrap g split" style="gap:24px">
  <div class="col" style="gap:16px">
    <span class="kicker">سوق المشاريع المنزلية في الإمارات</span>
    <h1 class="h1">منتجات من البيت، من مشاريع قريبة منك</h1>
    <p class="lead">حلويات وأكل بيت وعطور وهدايا من أسر منتجة في الإمارات. تطلب على واتساب من صاحب المشروع مباشرة، بدون وسيط وبدون عمولة.</p>
    <form action="market.html" role="search" class="row card" style="padding:6px;padding-inline-start:14px;border-color:#E3DCD0">
      <span style="display:flex;color:#8A7B4E">${ic('search', 18)}</span>
      <label class="sr" for="q">ابحث</label>
      <input id="q" name="q" placeholder="جرّب: كيك تمر، بخور، هدية" enterkeyhint="search" style="flex:1;min-width:0;border:0;outline:0;background:transparent;font-size:16px;height:44px">
      <button class="btn btn-p" style="min-height:44px;padding:0 16px">ابحث</button>
    </form>
    <div class="row wrapx"><a class="btn btn-p" href="market.html" style="min-width:200px;min-height:52px;font-size:16px">ادخل السوق</a><a class="btn btn-o" href="#how" style="min-height:52px">كيف تطلب؟</a></div>
    <div class="row small" style="gap:8px;color:var(--ok)">${ic('shield', 18)}<span>شارة "مرخص" تعني إننا راجعنا رخصة المشروع بأنفسنا</span></div>
  </div>
  <div class="card" style="padding:18px;box-shadow:var(--sh)">
    <div class="row between" style="margin-bottom:6px"><strong class="h3">في السوق الحين</strong><span class="badge b-ok">مباشر</span></div>
    <div id="liveList" class="col" style="gap:0">${skel(3, 56)}</div>
    <div class="g sm-3" id="stats" style="gap:8px;text-align:center;background:var(--cream);border-radius:12px;padding:12px 6px;margin-top:12px"></div>
    <span class="tiny muted" style="display:block;margin-top:8px">الأرقام تتحدث تلقائياً من المنصة</span>
  </div>
</div></section>

<section><div class="wrap col" style="gap:12px">
  <div class="row between"><h2 class="h2">وش تدور عليه؟</h2><a href="market.html" class="small" style="font-weight:700">كل التصنيفات ←</a></div>
  <div class="g sm-3 md-4 lg-6" id="cats" style="gap:10px">${skel(6, 58)}</div>
</div></section>

<section class="sec" id="featWrap"><div class="wrap col" style="gap:12px">
  <div class="row between"><h2 class="h2">متاجر مميزة</h2><a href="market.html" class="small" style="font-weight:700">كل المتاجر ←</a></div>
  <div class="g sm-2 md-3 lg-4" id="feat">${skel(4)}</div>
</div></section>

<section id="newWrap" style="padding-bottom:24px"><div class="wrap col" style="gap:12px">
  <div class="row between"><h2 class="h2">وصلوا جديد</h2><a href="market.html?sort=new" class="small" style="font-weight:700">الكل ←</a></div>
  <div class="g sm-2 md-3 lg-4" id="newest">${skel(4)}</div>
</div></section>

<section class="sec" id="how" style="background:#fff;border-block:1px solid var(--line)"><div class="wrap col" style="gap:16px">
  <h2 class="h2">كيف تطلب؟ ثلاث خطوات</h2>
  <div class="g md-3" style="gap:12px">
    ${[['grid', 'اختر من السوق', 'تصفح حسب التصنيف أو الإمارة، وشوف المنتجات والأسعار.'], ['cart', 'حط طلبك في السلة', 'اختر الكميات، واكتب ملاحظاتك، وتقدر تضيف موقعك بضغطة.'], ['wa', 'أرسل على واتساب', 'الطلب يوصل صاحب المشروع برقم مرجعي، وتتفقون على التوصيل والدفع.']]
      .map(([i, t, d]) => `<div class="card pad row" style="align-items:flex-start;gap:12px"><span class="ring" style="width:46px;height:46px;background:var(--licb)">${ic(i, 22)}</span><div><strong class="h3">${t}</strong><p class="small muted" style="margin:4px 0 0">${d}</p></div></div>`).join('')}
  </div>
</div></section>

<section class="sec"><div class="wrap">
  <div class="card" style="background:var(--g);color:#fff;border:0;padding:22px;display:grid;gap:16px" id="mband">
    <div class="col" style="gap:8px"><span class="kicker" style="color:var(--gold2)">عندك مشروع من البيت؟</span>
    <strong style="font-size:22px;line-height:1.5">افتح متجرك مجاناً خلال 5 دقائق</strong>
    <span style="color:#CFE0D6;font-size:14.5px">صفحة باسمك، طلبات واتساب مرتبة برقم، إحصائيات زوارك، و QR جاهز للطباعة. بدون عمولة على مبيعاتك.</span>
    <span id="seats" class="small" style="color:var(--gold2);font-weight:800"></span></div>
    <div class="row wrapx"><a class="btn btn-g" href="merchants.html">افتح متجرك</a><a class="btn" href="plans.html" style="border:1.5px solid rgba(255,255,255,.4);color:#fff">شوف الباقات</a></div>
  </div>
</div></section>

<section style="padding-bottom:24px"><div class="wrap g md-3" style="gap:12px">
  ${[['truck', 'شركات التوصيل', 'سجل شركتك وخل التجار يوصلون لك.', 'delivery'], ['box', 'الموردين', 'مواد تغليف ومواد خام للأسر المنتجة.', 'supplier'], ['gov', 'الجهات الداعمة', 'برامج دعم ورعاية للمشاريع المنزلية.', 'sponsor']]
    .map(([i, t, d, k]) => `<a href="partners.html?k=${k}" class="card pad row" style="text-decoration:none;color:var(--ink);gap:12px">${ic(i, 26, 'style="color:var(--g);flex:none"')}<span class="grow"><strong class="h3" style="display:block">${t}</strong><span class="small muted">${d}</span></span>${ic('fwd', 18)}</a>`).join('')}
</div></section>`;

if (CONFIGURED) load();
async function load() {
  loadCats().then(cats => {
    $('#cats').innerHTML = cats.slice(0, 12).map((c, i) => `<a href="market.html?cat=${c.slug}" class="card${i >= 6 ? ' md-up' : ''}" style="padding:16px 6px;text-align:center;text-decoration:none;font-weight:800;font-size:14px;color:var(--ink);justify-content:center">${esc(c.name)}</a>`).join('');
  });
  sb.rpc('public_stats').then(({ data: s }) => {
    if (!s) return;
    $('#stats').innerHTML = [[s.stores, 'متجر'], [s.licensed, 'مرخص'], [s.products, 'منتج']].map(([v, l]) => `<div><div class="num" style="font-size:22px;font-weight:800;color:var(--g)">${n(v)}</div><div class="small muted">${l}</div></div>`).join('');
    const left = Math.max(0, s.founder_total - s.founder_taken);
    $('#seats').textContent = left > 0 ? `باقي ${n(left)} مقعد من عرض المؤسس (أول 50 تاجر)` : '';
  });
  const [{ data: feat }, { data: latest }] = await Promise.all([
    sb.from('stores').select(STORE_PUBLIC).eq('is_featured', true).order('created_at', { ascending: false }).limit(8),
    sb.from('stores').select(STORE_PUBLIC).order('created_at', { ascending: false }).limit(8)
  ]);
  const f = feat || [], l = latest || [];
  if (f.length) $('#feat').innerHTML = f.map(s => storeCard(s)).join(''); else $('#featWrap').remove();
  if (l.length) $('#newest').innerHTML = l.map(s => storeCard(s)).join('');
  else $('#newest').innerHTML = `<div class="card empty" style="grid-column:1/-1"><b>السوق يفتح أبوابه</b>أول المتاجر في الطريق. عندك مشروع؟ <a href="merchants.html">كن من أوائل التجار</a></div>`;
  const live = (f.length ? f : l).slice(0, 3);
  $('#liveList').innerHTML = live.length ? live.map((s, i) => `<a href="store.html?s=${encodeURIComponent(s.slug)}" class="row" style="padding:10px 0;${i < live.length - 1 ? 'border-bottom:1px solid #F0EBE2;' : ''}text-decoration:none;color:var(--ink)">
<span class="avatar" style="width:44px;height:44px;border-radius:50%;background:var(--g);color:var(--gold);display:flex;align-items:center;justify-content:center;font-weight:800;overflow:hidden;flex:none">${s.logo_url ? `<img src="${esc(s.logo_url)}" alt="" style="width:100%;height:100%;object-fit:cover">` : esc(s.name[0])}</span>
<span class="grow"><strong class="clamp1" style="display:block">${esc(s.name)}</strong><span class="small muted">${esc(s.emirate)}</span></span>${s.license_status === 'approved' ? '<span class="badge b-lic">مرخص</span>' : '<span class="badge b-new">جديد</span>'}</a>`).join('')
    : '<p class="small muted" style="margin:8px 0">أول المتاجر بتظهر هنا.</p>';
}
