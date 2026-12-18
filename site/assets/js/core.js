// سوق المشاريع — الأساسيات المشتركة لكل الصفحات
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_ANON_KEY, SUPPORT_WHATSAPP, SUPPORT_EMAIL, SITE_URL } from './config.js';

export { SUPPORT_WHATSAPP, SUPPORT_EMAIL };
export const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});
export const CONFIGURED = !SUPABASE_URL.includes('YOUR-PROJECT');

// ---------- أدوات صغيرة ----------
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const qs = k => new URLSearchParams(location.search).get(k);
export const siteUrl = () => (SITE_URL || location.origin + location.pathname.replace(/[^/]*$/, '')).replace(/\/?$/, '/');
export const storeUrl = slug => siteUrl() + 'store.html?s=' + encodeURIComponent(slug);
const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
export const money = v => v == null || v === '' ? '' : nf.format(Number(v)) + ' د.إ';
export const n = v => nf.format(Number(v || 0));
export const debounce = (fn, ms = 300) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
export const ago = d => {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return 'الحين';
  if (s < 3600) return `قبل ${Math.floor(s / 60)} د`;
  if (s < 86400) return `قبل ${Math.floor(s / 3600)} ساعة`;
  if (s < 86400 * 7) return `قبل ${Math.floor(s / 86400)} يوم`;
  return new Date(d).toLocaleDateString('ar-AE', { day: 'numeric', month: 'short' });
};
export const dateAr = d => d ? new Date(d).toLocaleDateString('ar-AE', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

export const EMIRATES = ['أبوظبي', 'دبي', 'الشارقة', 'عجمان', 'أم القيوين', 'رأس الخيمة', 'الفجيرة'];
export const MODES = { open: ['مفتوح', 'b-ok'], busy: ['مشغول (الطلبات تتأخر)', 'b-warn'], closed: ['مغلق مؤقتاً', 'b-bad'] };
export const ORDER_STATUS = { new: ['جديد', 'b-new'], preparing: ['قيد التجهيز', 'b-warn'], ready: ['جاهز', 'b-lic'], delivered: ['تم التسليم', 'b-ok'], cancelled: ['ملغي', 'b-bad'] };
export const PLANS = { free: 'المجانية', founder: 'المؤسس', pro: 'الاحترافية', premium: 'المميزة' };

// رقم إماراتي إلى صيغة واتساب
export function normPhone(v) {
  let d = String(v || '').replace(/[^0-9]/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('05')) d = '971' + d.slice(1);
  else if (d.length === 9 && d.startsWith('5')) d = '971' + d;
  return d;
}
export const waLink = (num, text) => `https://wa.me/${normPhone(num)}${text ? '?text=' + encodeURIComponent(text) : ''}`;

// رسائل الأخطاء بالعربي
const ERR = {
  not_allowed: 'ما عندك صلاحية لهذي العملية', status_locked: 'حالة المتجر مقفلة من الإدارة',
  plan_limit_products: 'وصلت حد الباقة المجانية (15 منتج). رقّ باقتك عشان تضيف أكثر',
  store_unavailable: 'المتجر غير متاح حالياً', store_closed: 'المتجر مغلق مؤقتاً وما يستقبل طلبات',
  bad_whatsapp: 'رقم الواتساب غير صحيح', bad_items: 'السلة فاضية', too_many_orders: 'وصلت الحد اليومي للطلبات، جرب بكرة',
  product_unavailable: 'فيه منتج في سلتك صار غير متوفر. حدّث السلة وجرب مرة ثانية',
  wait_for_admin: 'انتظر رد الدعم قبل ما ترسل رسالة ثانية', too_many: 'وصلت الحد اليومي، جرب بكرة',
  contact_required: 'اكتب رقم الهاتف أو الإيميل', no_store: 'ما عندك متجر بعد', login_required: 'سجل دخول أول',
  'Invalid login credentials': 'الإيميل أو كلمة المرور غلط', 'Email not confirmed': 'فعّل حسابك من الرسالة اللي وصلتك على الإيميل أول',
  'User already registered': 'هذا الإيميل مسجل من قبل. سجل دخول بدل التسجيل',
  'duplicate key value violates unique constraint "stores_slug_key"': 'هذا الرابط مستخدم، اختر رابط ثاني',
  'Failed to fetch': 'ما قدرنا نتصل. تأكد من الإنترنت وجرب مرة ثانية'
};
export function errMsg(e) {
  const m = (e && (e.message || e.error_description || e.msg)) || String(e || '');
  for (const k in ERR) if (m.includes(k)) return ERR[k];
  if (/check constraint/.test(m)) return 'فيه حقل قيمته غير مقبولة، راجع البيانات';
  if (/rate limit/i.test(m)) return 'محاولات كثيرة، انتظر شوي وجرب';
  if (/Password should be/i.test(m)) return 'كلمة المرور لازم تكون 6 أحرف أو أكثر';
  return 'صار خطأ: ' + m;
}

// ---------- أيقونات ----------
const P = {
  home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h11.5l2-8H6.5"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  wa: '<path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z"/><path d="M9 9.5c.4 2 1.7 3.6 3.8 4.6l1.2-1 2 .8c-.2 1.2-1.1 1.8-2.2 1.6-3-.6-5.6-3.2-6.2-6.2-.2-1.1.4-2 1.6-2.2l.8 2z"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  truck: '<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".8"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  orders: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  box: '<path d="M21 8l-9-5-9 5 9 5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
  store: '<path d="M3 9l2-5h14l2 5"/><path d="M4 9v11h16V9"/><path d="M3 9h18"/><path d="M9 20v-6h6v6"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 17h4v4h-4"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><path d="M12 17.5v.01"/>',
  logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  back: '<path d="M9 6l6 6-6 6"/>',
  fwd: '<path d="M15 6l-6 6 6 6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  gov: '<path d="M3 21h18"/><path d="M5 21V10l7-5 7 5v11"/><path d="M9 21v-6h6v6"/>',
  gift: '<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8C9 8 7.5 4 10 4c1.5 0 2 2 2 4zM12 8c3 0 4.5-4 2-4-1.5 0-2 2-2 4z"/>',
  bolt: '<path d="M13 3L4 14h7l-1 7 9-11h-7z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  locate: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7"/>'
};
export const ic = (k, s = 20, extra = '') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${P[k] || ''}</svg>`;

// ---------- زائر مجهول (للعدادات فقط) ----------
export function visitor() {
  let v = localStorage.getItem('sq_v');
  if (!v) { v = 'v' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem('sq_v', v); }
  return v;
}
export function track(store, kind, product = null) {
  if (!CONFIGURED) return;
  sb.rpc('track_event', { p_store: store, p_kind: kind, p_visitor: visitor(), p_product: product }).then(() => {}, () => {});
}

// ---------- السلة ----------
const CK = 'sq_cart_v2';
export const cart = {
  all() { try { return JSON.parse(localStorage.getItem(CK)) || []; } catch { return []; } },
  save(a) { localStorage.setItem(CK, JSON.stringify(a)); updateCounts(); },
  count() { return this.all().reduce((s, i) => s + i.qty, 0); },
  add(p, store, qty = 1) {
    const a = this.all(); const f = a.find(i => i.id === p.id);
    if (f) f.qty = Math.min(50, f.qty + qty);
    else a.push({ id: p.id, name: p.name, price: p.price, img: (p.images || [])[0] || '', qty, store_id: store.id, store_name: store.name, store_slug: store.slug });
    this.save(a);
  },
  setQty(id, q) { let a = this.all(); const f = a.find(i => i.id === id); if (!f) return; if (q <= 0) a = a.filter(i => i.id !== id); else f.qty = Math.min(50, q); this.save(a); },
  clearStore(sid) { this.save(this.all().filter(i => i.store_id !== sid)); }
};
// ---------- المفضلة ----------
const FK = 'sq_fav_v2';
export const fav = {
  all() { try { return JSON.parse(localStorage.getItem(FK)) || []; } catch { return []; } },
  has(id) { return this.all().includes(id); },
  toggle(id) { let a = this.all(); a = a.includes(id) ? a.filter(x => x !== id) : [id, ...a]; localStorage.setItem(FK, JSON.stringify(a)); updateCounts(); return a.includes(id); }
};
export function updateCounts() {
  const c = cart.count();
  $$('[data-cart-count]').forEach(e => e.textContent = c ? c : '');
}

// ---------- الصور ----------
export const thumb = u => u ? u.replace(/(\.\w+)(\?.*)?$/, '_t$1') : '';
export function img(u, alt, { sizes = '(min-width:1100px) 25vw, 50vw', cls = '', eager = false, full = false } = {}) {
  if (!u) return '';
  const t = thumb(u);
  return `<img src="${esc(full ? u : t)}" srcset="${esc(t)} 480w, ${esc(u)} 1200w" sizes="${esc(sizes)}" alt="${esc(alt || '')}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" class="${cls}" onerror="this.onerror=null;if(this.src!=='${esc(u)}'){this.removeAttribute('srcset');this.src='${esc(u)}'}">`;
}
export const initial = name => esc((String(name || '؟').trim()[0]) || '؟');

// ---------- تنبيهات ونوافذ ----------
export function toast(msg, bad = false) {
  $$('.toast').forEach(t => t.remove());
  const t = document.createElement('div');
  t.className = 'toast' + (bad ? ' bad' : ''); t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 3200);
}
export function sheet(title, body, { onClose, wide = false } = {}) {
  const prev = document.activeElement;
  const o = document.createElement('div'); o.className = 'ovl';
  o.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}" style="${wide ? 'max-width:720px' : ''}"><div class="sheet-h"><strong class="h3">${esc(title)}</strong><button class="ibtn" data-close aria-label="إغلاق">${ic('x')}</button></div><div data-body></div></div>`;
  const b = $('[data-body]', o); if (typeof body === 'string') b.innerHTML = body; else b.appendChild(body);
  const close = () => { o.remove(); document.removeEventListener('keydown', key); document.body.style.overflow = ''; onClose && onClose(); prev && prev.focus && prev.focus(); };
  const key = e => { if (e.key === 'Escape') close(); };
  o.addEventListener('click', e => { if (e.target === o || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', key);
  document.body.appendChild(o); document.body.style.overflow = 'hidden';
  setTimeout(() => ($('input,select,textarea', b) || $('[data-close]', o)).focus(), 30);
  return { el: o, body: b, close };
}
export function confirmBox(text, okLabel = 'تأكيد', bad = false) {
  return new Promise(res => {
    const s = sheet('تأكيد', `<p class="lead" style="margin-bottom:16px">${esc(text)}</p><div class="row"><button class="btn ${bad ? 'btn-bad' : 'btn-p'} grow" data-ok>${esc(okLabel)}</button><button class="btn btn-l grow" data-close>رجوع</button></div>`, { onClose: () => res(false) });
    $('[data-ok]', s.body).onclick = () => { res(true); s.close(); };
  });
}
export async function share(title, url, text = '') {
  if (navigator.share) { try { await navigator.share({ title, text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); toast('نسخنا الرابط'); } catch { prompt('انسخ الرابط', url); }
}
export function busy(btn, on, label) {
  if (!btn) return;
  if (on) { btn.dataset.t = btn.innerHTML; btn.disabled = true; btn.innerHTML = label || 'لحظة…'; }
  else { btn.disabled = false; if (btn.dataset.t) btn.innerHTML = btn.dataset.t; }
}

// ---------- الهيدر والفوتر والشريط السفلي ----------
export function chrome({ active = '', tab = '', search = true, bottom = true } = {}) {
  const a = (k, l, h) => `<a href="${h}"${k === active ? ' class="on" aria-current="page"' : ''}>${l}</a>`;
  const q = esc(qs('q') || '');
  const hdr = document.createElement('header'); hdr.className = 'hdr';
  hdr.innerHTML = `<div class="wrap"><div class="hdr-in">
<a class="logo" href="index.html" aria-label="سوق المشاريع، الرئيسية"><span class="logo-m">س</span><span><b>سوق المشاريع</b><small>المشاريع المنزلية في الإمارات</small></span></a>
<nav class="nav md-up" aria-label="القائمة الرئيسية" style="gap:2px;margin-inline-start:12px">${a('market', 'السوق', 'market.html')}${a('merchants', 'للتجار', 'merchants.html')}${a('plans', 'الباقات', 'plans.html')}${a('partners', 'الشركاء', 'partners.html')}</nav>
<span class="grow"></span>
<form class="hsearch hsearch-d lg-up" action="market.html" role="search">${ic('search', 18)}<label class="sr" for="hq">ابحث</label><input id="hq" name="q" value="${q}" placeholder="ابحث عن منتج أو متجر" enterkeyhint="search"></form>
<a href="cart.html" class="ibtn md-up" aria-label="السلة">${ic('cart')}<span class="cnt" data-cart-count></span></a>
<a class="btn btn-g btn-sm md-up" href="dashboard.html" data-acct style="min-height:42px">دخول التجار</a>
<a class="pill sm-only" href="merchants.html" data-acct-sm>للتجار</a>
</div>${search ? `<form class="sm-only" action="market.html" role="search" style="padding-bottom:12px"><div class="hsearch grow">${ic('search', 18)}<label class="sr" for="hq2">ابحث</label><input id="hq2" name="q" value="${q}" placeholder="ابحث عن منتج أو متجر" enterkeyhint="search"></div></form>` : ''}</div>`;
  document.body.prepend(hdr);

  const ftr = document.createElement('footer'); ftr.className = 'ftr';
  ftr.innerHTML = `<div class="wrap" style="padding-block:28px">
<div class="g sm-2 lg-4" style="gap:22px">
<div class="col" style="gap:8px"><strong>للعملاء</strong><a href="market.html">السوق</a><a href="market.html?offers=1">العروض</a><a href="favorites.html">المفضلة</a><a href="guide.html#order">كيف تطلب؟</a></div>
<div class="col" style="gap:8px"><strong>للتجار</strong><a href="merchants.html">افتح متجرك</a><a href="plans.html">الباقات</a><a href="guide.html#license">دليل التراخيص</a><a href="dashboard.html">دخول التجار</a></div>
<div class="col" style="gap:8px"><strong>الشركاء</strong><a href="partners.html?k=delivery">شركات التوصيل</a><a href="partners.html?k=supplier">الموردين</a><a href="partners.html?k=sponsor">الجهات الداعمة والرعاية</a></div>
<div class="col" style="gap:8px"><strong>عن المنصة</strong><a href="guide.html#about">من نحن</a><a href="${waLink(SUPPORT_WHATSAPP)}" target="_blank" rel="noopener">تواصل معنا</a><a href="terms.html">الشروط</a><a href="privacy.html">الخصوصية</a></div>
</div>
<div style="margin-top:22px;padding-top:14px;border-top:1px solid rgba(255,255,255,.12);font-size:12px;color:#A9C2B5">© ${new Date().getFullYear()} سوق المشاريع · منصة إماراتية للمشاريع المنزلية</div></div>`;
  document.body.appendChild(ftr);

  if (bottom) {
    const t = (k, l, h, i, x = '') => `<a href="${h}"${k === tab ? ' class="on" aria-current="page"' : ''}>${ic(i, 22)}${x}${l}</a>`;
    const bn = document.createElement('nav'); bn.className = 'botnav'; bn.setAttribute('aria-label', 'التنقل');
    bn.innerHTML = t('home', 'الرئيسية', 'index.html', 'home') + t('market', 'السوق', 'market.html', 'grid') + t('cart', 'السلة', 'cart.html', 'cart', '<span class="cnt" data-cart-count></span>') + t('fav', 'المفضلة', 'favorites.html', 'heart') + t('more', 'المزيد', 'more.html', 'more');
    document.body.appendChild(bn); document.body.classList.add('has-bn');
  }
  updateCounts();
  if (!CONFIGURED) {
    const w = document.createElement('div'); w.className = 'wrap'; w.style.paddingTop = '12px';
    w.innerHTML = '<div class="note n-warn">الموقع غير مربوط بقاعدة البيانات. افتح <b>assets/js/config.js</b> وحط رابط Supabase والمفتاح العام.</div>';
    hdr.after(w);
  }
  sb.auth.getSession().then(({ data }) => {
    if (data.session) { $$('[data-acct]').forEach(e => e.textContent = 'لوحتي'); $$('[data-acct-sm]').forEach(e => { e.textContent = 'لوحتي'; e.href = 'dashboard.html'; }); }
  });
  window.addEventListener('storage', updateCounts);
}

// ---------- بطاقة متجر ----------
export function storeCard(s, { sizes } = {}) {
  const lic = s.license_status === 'approved';
  const cat = catName(s.category);
  return `<a class="card scard" href="store.html?s=${encodeURIComponent(s.slug)}">
<div class="cv">${s.cover_url ? img(s.cover_url, '', { sizes }) : s.logo_url ? `<div class="ph" style="background:${tint(s.id)}"><img src="${esc(s.logo_url)}" alt="" loading="lazy" style="width:44%;height:auto;border-radius:50%;box-shadow:0 4px 14px rgba(0,0,0,.08)"></div>` : `<div class="ph" style="background:${tint(s.id)}">${initial(s.name)}</div>`}
<div class="tags">${s.is_featured ? '<span class="badge b-feat">مميز</span>' : ''}${s.mode === 'closed' ? '<span class="badge b-bad">مغلق مؤقتاً</span>' : ''}</div>
${s.cover_url ? `<span class="lg">${s.logo_url ? `<img src="${esc(s.logo_url)}" alt="" loading="lazy">` : initial(s.name)}</span>` : ''}</div>
<div class="bd"><strong class="clamp1" style="font-size:15px">${esc(s.name)}</strong>
<span class="small muted clamp1">${esc(s.emirate)}${cat ? ' · ' + esc(cat) : ''}</span>
<span class="row" style="gap:4px;flex-wrap:wrap;margin-top:2px">${lic ? `<span class="badge b-lic">${ic('shield', 13)} مرخص</span>` : '<span class="badge b-new">جديد</span>'}</span></div></a>`;
}
const TINTS = ['#E9F2EC', '#F4EBD9', '#EAEFF4', '#F3E6E1', '#ECEAF3', '#E6F0EE'];
export const tint = id => TINTS[Number(id || 0) % TINTS.length];

// ---------- التصنيفات ----------
let CATS = JSON.parse(sessionStorage.getItem('sq_cats2') || 'null');
export const catName = slug => (CATS || []).find(c => c.slug === slug)?.name || '';
export async function loadCats() {
  if (CATS) return CATS;
  const { data } = await sb.from('categories').select('slug,name,sort').order('sort');
  CATS = data || []; if (CATS.length) sessionStorage.setItem('sq_cats2', JSON.stringify(CATS)); return CATS;
}

export const STORE_PUBLIC = 'id,slug,name,tagline,category,emirate,area,logo_url,cover_url,mode,license_status,is_featured,plan,created_at';

export function skel(n = 4, h = 220) { return Array.from({ length: n }, () => `<div class="sk" style="height:${h}px"></div>`).join(''); }
export function setTitle(t) { document.title = t ? `${t} · سوق المشاريع` : 'سوق المشاريع'; }
