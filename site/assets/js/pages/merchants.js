import { sb, $, esc, ic, chrome, n, initial, CONFIGURED } from '../core.js';

chrome({ active: 'merchants', tab: 'more', search: false });
const app = $('#app');
app.innerHTML = `
<section class="sec" style="background:var(--g);color:#fff"><div class="wrap g split" style="gap:26px">
  <div class="col" style="gap:14px">
    <span class="kicker" style="color:var(--gold2)">لأصحاب المشاريع المنزلية في الإمارات</span>
    <h1 class="h1" style="color:#fff">متجرك جاهز خلال 5 دقائق، والطلبات توصلك مرتبة على واتساب</h1>
    <p class="lead" style="color:#CFE0D6">بدل ما ترسل صور منتجاتك وأسعارها لكل عميل، عطه رابط متجرك. يختار ويرسل لك طلب كامل برقم مرجعي. بدون عمولة على مبيعاتك.</p>
    <div class="row wrapx"><a class="btn btn-g" href="signup.html" id="cta1" style="min-height:54px;font-size:16px;min-width:210px">افتح متجرك مجاناً</a><a class="btn" href="plans.html" style="border:1.5px solid rgba(255,255,255,.4);color:#fff;min-height:54px">الباقات والأسعار</a></div>
    <span id="seats" class="small" style="color:var(--gold2);font-weight:800"></span>
  </div>
  <div class="card pad col" style="gap:12px;color:var(--ink)">
    <strong class="h3">جرّب: اكتب اسم مشروعك وشوف متجرك</strong>
    <label class="sr" for="pv">اسم مشروعك</label><input class="input" id="pv" placeholder="مثال: حلويات أم سالم" maxlength="60">
    <div class="card" style="overflow:hidden;border-color:var(--line2)">
      <div style="height:84px;background:linear-gradient(135deg,#E9F2EC,#F4EBD9)"></div>
      <div style="padding:0 14px 14px;margin-top:-28px" class="col">
        <span id="pvAv" style="width:56px;height:56px;border-radius:50%;border:3px solid #fff;background:var(--g);color:var(--gold);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:22px">م</span>
        <b id="pvName" style="font-size:17px;color:var(--g)">اسم مشروعك</b>
        <div class="row" style="gap:6px"><span class="badge b-lic">${ic('shield', 13)} مشروع مرخص</span><span class="badge b-ok">مفتوح</span></div>
        <div class="tiny muted" dir="ltr" style="text-align:right" id="pvUrl">souq.../store.html?s=…</div>
        <div class="btn btn-wa btn-sm" style="pointer-events:none">${ic('wa', 16)} تواصل واتساب</div>
      </div>
    </div>
    <button class="btn btn-p" id="cta2">احجز هذا المتجر ←</button>
  </div>
</div></section>

<section class="sec"><div class="wrap col" style="gap:16px">
  <h2 class="h2">كل اللي يحتاجه مشروعك، في مكان واحد</h2>
  <div class="g sm-1 md-2 lg-3" style="gap:12px">
  ${[['store', 'صفحة متجر باسمك', 'شعارك وصورك ومنتجاتك بأقسام، ورابط واحد تحطه في البايو.'],
     ['orders', 'طلبات مرتبة برقم', 'كل طلب يوصلك على واتساب برقم مثل SQ-1024، وتتابعه من لوحتك: جديد، قيد التجهيز، جاهز، تم التسليم.'],
     ['chart', 'تعرف مين يزورك', 'كم زائر شاف متجرك، كم واحد تواصل، وأكثر المنتجات مشاهدة.'],
     ['qr', 'QR جاهز للطباعة', 'حطه على العلب والكروت، وأي أحد يمسحه يوصل متجرك مباشرة.'],
     ['pin', 'موقعك للمندوب', 'حدد موقعك على الخريطة مرة وحدة، وأرسله لأي مندوب بضغطة.'],
     ['shield', 'شارة مرخص', 'ارفع رخصتك ويطلع متجرك بشارة توثيق تزيد ثقة العملاء.']]
    .map(([i, t, d]) => `<div class="card pad row" style="align-items:flex-start;gap:12px"><span class="ring" style="width:46px;height:46px;background:var(--licb);flex:none">${ic(i, 22)}</span><div><strong class="h3">${t}</strong><p class="small muted" style="margin:4px 0 0;line-height:1.8">${d}</p></div></div>`).join('')}
  </div>
</div></section>

<section class="sec" style="background:#fff;border-block:1px solid var(--line)"><div class="wrap col" style="gap:14px">
  <h2 class="h2">ليش ما أكتفي بالواتساب؟</h2>
  <div class="tscroll card"><table class="tbl">
    <thead><tr><th></th><th>واتساب بس</th><th>متجرك عندنا</th></tr></thead>
    <tbody>
    ${[['عرض المنتجات والأسعار', 'ترسل صور لكل عميل', 'رابط واحد فيه كل شي'],
       ['الطلبات', 'رسائل متفرقة تضيع', 'طلب كامل برقم وتفاصيل'],
       ['عملاء جدد', 'من معارفك بس', 'ناس تبحث في السوق'],
       ['ثقة العميل', 'يسأل: مرخص؟', 'شارة مرخص ظاهرة'],
       ['تعرف أداءك', 'ما تدري', 'زيارات وتواصل ومنتجات']]
      .map(r => `<tr><th scope="row" style="background:none">${r[0]}</th><td class="muted">${r[1]}</td><td><span class="row" style="gap:6px;color:var(--ok);font-weight:700">${ic('check', 16)}${r[2]}</span></td></tr>`).join('')}
    </tbody></table></div>
  <p class="small muted" style="margin:0">ونفس الشي: الطلب يوصلك على واتساب، فما تغير طريقة شغلك.</p>
</div></section>

<section class="sec"><div class="wrap g lg-2" style="gap:16px">
  <div class="card pad col" style="gap:12px"><h2 class="h3">كيف تبدأ؟</h2>
    <div class="steps">
      <div class="step"><div><b>سجل بإيميلك</b><div class="small muted">دقيقة وحدة.</div></div></div>
      <div class="step"><div><b>اكتب اسم مشروعك ورقم الواتساب</b><div class="small muted">متجرك يصير جاهز فوراً.</div></div></div>
      <div class="step"><div><b>أضف منتجاتك وصورك</b><div class="small muted">الصور تنضغط تلقائياً وتطلع واضحة وخفيفة.</div></div></div>
      <div class="step"><div><b>ارفع رخصتك</b><div class="small muted">عندك 7 أيام تجربة، وبعد الاعتماد يبقى متجرك ظاهر بشكل دائم.</div></div></div>
    </div></div>
  <div class="card pad col" style="gap:4px"><h2 class="h3" style="margin-bottom:6px">أسئلة متكررة</h2>
    ${[['هل فيه عمولة على المبيعات؟', 'لا. البيع بينك وبين العميل مباشرة، وما ناخذ أي نسبة.'],
       ['أحتاج رخصة؟', 'تقدر تفتح متجرك وتجربه 7 أيام. عشان يبقى ظاهر لازم ترفع رخصة منزلية سارية من إمارتك.'],
       ['كيف أستلم الفلوس؟', 'تتفق مع العميل على طريقة الدفع اللي تناسبك: تحويل، كاش عند الاستلام، أو غيرها.'],
       ['أقدر ألغي؟', 'أكيد. الباقة المجانية دائمة، والمدفوعة تلغيها متى ما تبي.'],
       ['مين يوصل الطلبات؟', 'أنت تحدد: توصيل بنفسك، استلام من المكان، أو شركة توصيل. ونشتغل على ربطك بشركات توصيل مسجلة عندنا.']]
      .map(([q, a]) => `<details style="border-bottom:1px solid #F0EBE2;padding:10px 0"><summary style="cursor:pointer;font-weight:800;color:var(--g)">${q}</summary><p class="small" style="margin:8px 0 0;line-height:1.9;color:var(--ink2)">${a}</p></details>`).join('')}
  </div>
</div></section>

<section style="padding-bottom:28px"><div class="wrap"><div class="card pad row wrapx between" style="gap:12px;background:var(--licb);border-color:#EBDDB8">
  <div><strong class="h3">جاهز تبدأ؟</strong><div class="small" style="color:#5A430A">التسجيل مجاني وما يحتاج بطاقة.</div></div>
  <a class="btn btn-p" href="signup.html">افتح متجرك الحين</a></div></div></section>`;

const pv = $('#pv');
pv.oninput = () => {
  const v = pv.value.trim();
  $('#pvName').textContent = v || 'اسم مشروعك';
  $('#pvAv').innerHTML = v ? initial(v) : 'م';
  $('#pvUrl').textContent = location.host + '/store.html?s=…';
};
$('#cta2').onclick = () => { location.href = 'signup.html' + (pv.value.trim() ? '?name=' + encodeURIComponent(pv.value.trim()) : ''); };
if (CONFIGURED) sb.rpc('public_stats').then(({ data: s }) => {
  if (!s) return; const left = Math.max(0, s.founder_total - s.founder_taken);
  if (left) $('#seats').textContent = `عرض المؤسس: باقي ${n(left)} مقعد من 50 · 3 شهور مجاناً ثم 29 درهم ثابتة`;
});
