import { sb, $, ic, chrome, waLink, SUPPORT_WHATSAPP, SUPPORT_EMAIL } from '../core.js';

chrome({ tab: 'more', search: false });
const { data } = await sb.auth.getSession();
const L = (i, t, h, ext) => `<a href="${h}"${ext ? ' target="_blank" rel="noopener"' : ''}>${ic(i)}<span class="grow">${t}</span>${ic('fwd', 16)}</a>`;
$('#app').innerHTML = `<div class="wrap col" style="padding-top:18px;gap:16px;max-width:720px">
<h1 class="h2">المزيد</h1>
<div class="card" style="padding:4px 16px"><div class="kicker" style="padding-top:12px">للتجار</div><div class="menu-list">
${data.session ? L('grid', 'لوحة التحكم', 'dashboard.html') : L('store', 'افتح متجرك مجاناً', 'merchants.html') + L('lock', 'دخول التجار', 'login.html')}
${L('star', 'الباقات', 'plans.html')}${L('shield', 'دليل التراخيص', 'guide.html#license')}</div></div>
<div class="card" style="padding:4px 16px"><div class="kicker" style="padding-top:12px">للعملاء</div><div class="menu-list">
${L('help', 'كيف تطلب؟', 'guide.html#order')}${L('gift', 'العروض', 'market.html?offers=1')}${L('heart', 'المفضلة', 'favorites.html')}</div></div>
<div class="card" style="padding:4px 16px"><div class="kicker" style="padding-top:12px">الشركاء</div><div class="menu-list">
${L('truck', 'شركات التوصيل', 'partners.html?k=delivery')}${L('box', 'الموردين', 'partners.html?k=supplier')}${L('gov', 'الجهات الداعمة والرعاية', 'partners.html?k=sponsor')}</div></div>
<div class="card" style="padding:4px 16px"><div class="kicker" style="padding-top:12px">سوق المشاريع</div><div class="menu-list">
${L('users', 'من نحن', 'guide.html#about')}${L('wa', 'تواصل معنا على واتساب', waLink(SUPPORT_WHATSAPP, 'السلام عليكم، عندي استفسار عن سوق المشاريع'), true)}${L('mail', SUPPORT_EMAIL, 'mailto:' + SUPPORT_EMAIL)}${L('orders', 'الشروط', 'terms.html')}${L('lock', 'الخصوصية', 'privacy.html')}</div></div>
</div>`;
