import { sb, $, $$, esc, ic, chrome, qs, EMIRATES, errMsg, busy, toast, CONFIGURED } from '../core.js';

chrome({ active: 'partners', tab: 'more', search: false });
const K = {
  delivery: { t: 'شركات التوصيل', i: 'truck', h: 'وصّل طلبات المشاريع المنزلية', d: 'التجار عندنا يحتاجون توصيل يومي داخل الإمارة وبين الإمارات. سجل شركتك وبنعرضها للتجار في دليل التوصيل لما نطلقه، ونرسل لك طلبات الربط.', b: ['ظهور في دليل التوصيل للتجار', 'طلبات ربط مباشرة من التجار', 'موقع كل متجر محدد على الخريطة للمندوب'], f: 'المناطق اللي تغطونها، أنواع التوصيل (عادي، مبرد، نفس اليوم)، والأسعار التقريبية' },
  supplier: { t: 'الموردين', i: 'box', h: 'ورّد للأسر المنتجة', d: 'مواد التغليف، العلب، الملصقات، والمواد الخام. التجار يدورون مورد موثوق بسعر مناسب للكميات الصغيرة.', b: ['وصول لتجار في كل الإمارات', 'عروض خاصة توصل للتجار في لوحاتهم', 'شراكة طويلة مع مشاريع تكبر'], f: 'وش توردون، أقل كمية للطلب، والمناطق اللي توصلون لها' },
  sponsor: { t: 'الجهات الداعمة والرعاية', i: 'gov', h: 'ادعم المشاريع المنزلية الإماراتية', d: 'للجهات الحكومية والبلديات وبرامج دعم رواد الأعمال والشركات الراعية. نبني معكم برامج تدريب، رعاية مواسم، أو دعم رخص للأسر المنتجة.', b: ['شريك داعم: ظهور شعاركم في صفحة الشركاء', 'راعي موسم: حملة في رمضان أو الأعياد أو اليوم الوطني', 'شريك استراتيجي: برنامج دعم مشترك وتقارير أثر'], f: 'اسم البرنامج أو المبادرة، ونوع الشراكة اللي تفكرون فيها' }
};
let kind = K[qs('k')] ? qs('k') : 'delivery';
const app = $('#app');
function draw() {
  const k = K[kind];
  app.innerHTML = `<div class="wrap col" style="padding-block:18px;gap:16px">
  <div><h1 class="h2">الشركاء</h1><p class="small muted" style="margin:4px 0 0">نربط المشاريع المنزلية بكل اللي يحتاجونه عشان يكبرون.</p></div>
  <div class="g sm-3" style="gap:8px" role="tablist">${Object.entries(K).map(([key, v]) => `<button role="tab" aria-selected="${key === kind}" class="card" data-k="${key}" style="padding:12px 6px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;font-weight:800;font-size:13px;${key === kind ? 'border:2px solid var(--g);background:#fff' : 'background:var(--cream)'}">${ic(v.i, 24, 'style="color:var(--g)"')}${v.t.split(' ')[0] === 'الجهات' ? 'الجهات الداعمة' : v.t}</button>`).join('')}</div>
  <div class="g lg-2" style="gap:16px;align-items:start">
    <div class="card pad col" style="gap:12px"><h2 class="h3">${k.h}</h2><p style="margin:0;line-height:1.9;color:var(--ink2)">${k.d}</p>
      <ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px">${k.b.map(x => `<li class="row" style="gap:8px;align-items:flex-start"><span style="color:var(--ok);margin-top:3px">${ic('check', 16)}</span>${x}</li>`).join('')}</ul></div>
    <form class="card pad col" id="pf" novalidate style="gap:12px"><h2 class="h3">سجل اهتمامك</h2>
      <div class="field"><label class="label" for="org">${kind === 'sponsor' ? 'اسم الجهة' : 'اسم الشركة'}</label><input class="input" id="org" maxlength="120" required></div>
      <div class="field"><label class="label" for="cn">اسم الشخص المسؤول</label><input class="input" id="cn" maxlength="80" autocomplete="name"></div>
      <div class="field"><label class="label" for="em2">الإمارة</label><select class="select" id="em2"><option value="">كل الإمارات</option>${EMIRATES.map(e => `<option>${e}</option>`).join('')}</select></div>
      <div class="g sm-1 md-2" style="gap:10px"><div class="field"><label class="label" for="ph">الهاتف</label><input class="input" id="ph" inputmode="tel" dir="ltr" style="text-align:right" autocomplete="tel"></div>
      <div class="field"><label class="label" for="ml">الإيميل</label><input class="input" id="ml" type="email" dir="ltr" style="text-align:right" autocomplete="email"></div></div>
      <div class="field"><label class="label" for="dt">التفاصيل</label><textarea class="textarea" id="dt" maxlength="1500" placeholder="${esc(k.f)}"></textarea></div>
      <div class="err" id="er" role="alert"></div>
      <button class="btn btn-p">أرسل</button>
      <span class="tiny muted">بياناتك توصل إدارة سوق المشاريع بس، ونتواصل معك خلال أيام العمل.</span></form>
  </div></div>`;
  $$('[data-k]').forEach(b => b.onclick = () => { kind = b.dataset.k; history.replaceState(null, '', 'partners.html?k=' + kind); draw(); });
  $('#pf').onsubmit = async ev => {
    ev.preventDefault();
    if (!CONFIGURED) return;
    const v = id => $(id).value.trim();
    if (v('#org').length < 2) return $('#er').textContent = 'اكتب الاسم';
    if (!v('#ph') && !v('#ml')) return $('#er').textContent = 'اكتب الهاتف أو الإيميل عشان نتواصل معك';
    const b = ev.submitter; busy(b, true); $('#er').textContent = '';
    const { error } = await sb.rpc('submit_partner', { p_kind: kind, p_org: v('#org'), p_contact: v('#cn') || null, p_emirate: v('#em2') || null, p_phone: v('#ph') || null, p_email: v('#ml') || null, p_details: v('#dt') || null });
    busy(b, false);
    if (error) return $('#er').textContent = errMsg(error);
    $('#pf').innerHTML = `<div class="col" style="gap:10px;align-items:center;text-align:center;padding:20px 0"><span class="ring" style="background:var(--okb);color:var(--ok)">${ic('check', 30)}</span><b class="h3">وصلنا طلبك</b><p class="small muted" style="margin:0">شكراً لك. بنتواصل معك قريب.</p></div>`;
    toast('وصلنا طلبك');
  };
}
draw();
