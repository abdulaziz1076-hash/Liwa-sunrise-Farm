import { $, ic, chrome } from '../core.js';

chrome({ tab: 'more', search: false });
$('#app').innerHTML = `<div class="wrap col" style="padding-block:18px;gap:16px;max-width:820px">
<h1 class="h2">الدليل</h1>
<nav class="scroll-x" aria-label="أقسام الدليل"><a class="chip" href="#order">كيف تطلب؟</a><a class="chip" href="#license">دليل التراخيص</a><a class="chip" href="#about">من نحن</a></nav>

<section id="order" class="card pad col" style="gap:12px;scroll-margin-top:90px">
<h2 class="h3">كيف تطلب من سوق المشاريع؟</h2>
<div class="steps">
<div class="step"><div><b>تصفح السوق</b><div class="small muted">ابحث باسم المنتج، أو اختر تصنيف وإمارة.</div></div></div>
<div class="step"><div><b>أضف للسلة</b><div class="small muted">تقدر تطلب من أكثر من متجر، وكل متجر يوصله طلبه لحاله.</div></div></div>
<div class="step"><div><b>اكتب رقمك وأضف موقعك (اختياري)</b><div class="small muted">الموقع يساعد المندوب يوصل لك بدون اتصالات كثيرة.</div></div></div>
<div class="step"><div><b>أرسل الطلب على واتساب</b><div class="small muted">يطلع لك رقم طلب مثل SQ-1024، والرسالة تنفتح جاهزة في واتساب. ترسلها وتتفق مع صاحب المشروع على الدفع والتوصيل.</div></div></div>
</div>
<div class="note n-info small">سوق المشاريع يعرض المشاريع ويوصلك فيها. البيع والدفع والتوصيل بينك وبين صاحب المشروع مباشرة، وما ناخذ عمولة على طلبك. إذا صارت مشكلة مع متجر، بلّغ من صفحة المتجر.</div>
</section>

<section id="license" class="card pad col" style="gap:12px;scroll-margin-top:90px">
<h2 class="h3">دليل تراخيص المشاريع المنزلية</h2>
<p style="margin:0;line-height:1.9;color:var(--ink2)">في الإمارات أغلب الإمارات عندها رخص مخصصة للأعمال من البيت، وتختلف شروطها ورسومها حسب الإمارة ونوع النشاط. أمثلة معروفة:</p>
<ul style="margin:0;padding-inline-start:20px;line-height:2;color:var(--ink2)">
<li><b>أبوظبي:</b> رخصة "تاجر أبوظبي" من دائرة التنمية الاقتصادية.</li>
<li><b>دبي:</b> رخص الأعمال المنزلية وبرنامج "انطلاق" من دائرة الاقتصاد والسياحة.</li>
<li><b>الشارقة والإمارات الثانية:</b> رخص منزلية من الدوائر الاقتصادية المحلية.</li>
</ul>
<div class="note n-warn small">الشروط تتغير، فتأكد دايماً من الموقع الرسمي للدائرة الاقتصادية في إمارتك قبل ما تقدم. هذا الدليل للتعريف بس.</div>
<h3 class="h3" style="margin-top:4px">ليش ترفع رخصتك في سوق المشاريع؟</h3>
<ul style="margin:0;padding-inline-start:20px;line-height:2;color:var(--ink2)">
<li>متجرك يطلع بشارة ${ic('shield', 14)} <b>مرخص</b>، والعملاء يثقون فيه أكثر.</li>
<li>المتجر الجديد يظهر 7 أيام تجربة، وبعد اعتماد الرخصة يبقى ظاهر بشكل دائم.</li>
<li>الرخصة تنحفظ في مكان خاص، ما يشوفها إلا إدارة المنصة.</li>
</ul>
<a class="btn btn-p" href="dashboard.html#license" style="align-self:flex-start">ارفع رخصتك من لوحتك</a>
</section>

<section id="about" class="card pad col" style="gap:10px;scroll-margin-top:90px">
<h2 class="h3">من نحن</h2>
<p style="margin:0;line-height:1.9;color:var(--ink2)">سوق المشاريع منصة إماراتية تجمع المشاريع المنزلية في مكان واحد: العميل يلقى اللي يبيه من أسر منتجة قريبة منه، وصاحب المشروع يحصل صفحة مرتبة وطلبات واضحة بدون عمولة. وهدفنا نربط التجار بشركات التوصيل والموردين والجهات الداعمة عشان المشروع الصغير يكبر.</p>
</section>
</div>`;
if (location.hash) setTimeout(() => { const t = document.querySelector(location.hash); t && t.scrollIntoView(); }, 50);
