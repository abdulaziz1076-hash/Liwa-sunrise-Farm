import { sb, $, ic, chrome, n, waLink, SUPPORT_WHATSAPP, CONFIGURED } from '../core.js';

chrome({ active: 'plans', tab: 'more', search: false });
let yearly = false;
const PL = [
  { k: 'free', t: 'المجانية', m: 0, y: 0, d: 'تبدأ فيها بدون أي التزام', f: ['صفحة متجر برابط خاص', 'حتى 15 منتج', 'طلبات واتساب برقم مرجعي', 'QR للطباعة', 'إحصائيات آخر 7 أيام'], cta: 'ابدأ مجاناً' },
  { k: 'pro', t: 'الاحترافية', m: 49, y: 490, d: 'للمشروع اللي يبيع كل أسبوع', f: ['كل اللي في المجانية', 'منتجات بلا حد', 'إحصائيات 90 يوم وأكثر المنتجات مشاهدة', 'أولوية في الدعم الفني', 'ظهور أعلى في نتائج السوق'], cta: 'اشترك', hot: true },
  { k: 'premium', t: 'المميزة', m: 149, y: 1490, d: 'للبراند اللي يبي أكبر ظهور', f: ['كل اللي في الاحترافية', 'شارة "مميز" على متجرك', 'ظهور في "متاجر مميزة" بالصفحة الرئيسية', 'أول المتاجر في السوق', 'مراجعة شهرية لمتجرك مع اقتراحات'], cta: 'اشترك' }
];
const app = $('#app');
function draw(seats) {
  app.innerHTML = `<div class="wrap col" style="padding-block:20px;gap:18px">
  <div class="col" style="gap:8px;text-align:center;align-items:center"><h1 class="h1">باقات بسيطة، بدون عمولة</h1>
    <p class="lead" style="max-width:620px">كل الباقات بدون نسبة من مبيعاتك. تبدأ مجاناً، وترقّي لما يكبر مشروعك.</p>
    <div class="seg" style="width:260px;margin-top:6px"><button data-y="0" class="${yearly ? '' : 'on'}">شهري</button><button data-y="1" class="${yearly ? 'on' : ''}">سنوي (شهرين مجاناً)</button></div></div>
  ${seats > 0 ? `<div class="card pad row wrapx" style="gap:14px;background:var(--g);color:#fff;border:0">
    <span class="ring" style="background:rgba(212,175,55,.2);color:var(--gold2)">${ic('star', 28)}</span>
    <div class="grow col" style="gap:4px"><b style="font-size:18px">عرض المؤسس: لأول 50 تاجر بس</b>
    <span style="color:#CFE0D6;font-size:14px">كل مزايا الباقة الاحترافية <b style="color:#fff">3 شهور مجاناً</b>، بعدها <b style="color:#fff">29 درهم بالشهر</b> بدل 49، وسعرك ثابت ما دام اشتراكك مستمر.</span>
    <div class="row" style="gap:10px;margin-top:4px"><div class="bar grow" style="background:rgba(255,255,255,.15);max-width:280px"><span style="width:${(50 - seats) * 2}%"></span></div><span class="small" style="color:var(--gold2);font-weight:800">باقي ${n(seats)} من 50</span></div></div>
    <a class="btn btn-g" href="signup.html">احجز مقعدك</a></div>` : ''}
  <div class="g md-3" style="gap:14px;align-items:stretch">
  ${PL.map(p => `<div class="card pad col" style="gap:12px;${p.hot ? 'border:2px solid var(--g);box-shadow:var(--sh)' : ''}">
    <div class="row between"><b class="h3">${p.t}</b>${p.hot ? '<span class="badge b-feat">الأكثر اختياراً</span>' : ''}</div>
    <div><span style="font-size:32px;font-weight:800;color:var(--g)" class="num">${p.m ? n(yearly ? p.y : p.m) : '0'}</span> <span class="muted">${p.m ? (yearly ? 'درهم / سنة' : 'درهم / شهر') : 'درهم'}</span></div>
    <span class="small muted">${p.d}</span>
    <ul style="list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px">${p.f.map(f => `<li class="row" style="gap:8px;align-items:flex-start;font-size:14px"><span style="color:var(--ok);flex:none;margin-top:2px">${ic('check', 16)}</span>${f}</li>`).join('')}</ul>
    <span class="grow"></span>
    ${p.k === 'free' ? `<a class="btn btn-o" href="signup.html">${p.cta}</a>` : `<a class="btn ${p.hot ? 'btn-p' : 'btn-o'}" href="dashboard.html#plan" data-plan="${p.k}">${p.cta}</a>`}
  </div>`).join('')}
  </div>
  <div class="note n-info small">الدفع حالياً بالتحويل البنكي أو الرابط اللي نرسله لك، والباقة تتفعل خلال يوم عمل. تقدر تطلب الترقية من لوحتك › الباقة، أو <a href="${waLink(SUPPORT_WHATSAPP, 'السلام عليكم، أبي أشترك في باقة في سوق المشاريع')}" target="_blank" rel="noopener">راسلنا على واتساب</a>.</div>
  </div>`;
  app.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { yearly = b.dataset.y === '1'; draw(seats); });
}
draw(0);
if (CONFIGURED) sb.rpc('public_stats').then(({ data }) => data && draw(Math.max(0, data.founder_total - data.founder_taken)));
