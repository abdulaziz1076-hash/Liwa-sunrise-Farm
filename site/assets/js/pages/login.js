import { sb, $, ic, qs, errMsg, busy, siteUrl, toast, CONFIGURED } from '../core.js';

document.body.insertAdjacentHTML('afterbegin', `<header class="hdr"><div class="wrap"><div class="hdr-in"><a class="logo" href="index.html"><span class="logo-m">س</span><span><b>سوق المشاريع</b><small>دخول التجار</small></span></a><span class="grow"></span><a class="pill" href="signup.html">حساب جديد</a></div></div></header>`);
const app = $('#app');
const next = qs('next') && !/^(https?:)?\/\//.test(qs('next')) ? qs('next') : 'dashboard.html';
const box = inner => app.innerHTML = `<div class="wrap" style="max-width:480px;padding-block:28px"><div class="card col" style="gap:14px;padding:22px">${inner}</div></div>`;

function login() {
  box(`<div><h1 class="h2">أهلاً فيك</h1><p class="small muted" style="margin:4px 0 0">ادخل لوحة متجرك.</p></div>
  <form id="f" class="col" novalidate>
    <div class="field"><label class="label" for="em">الإيميل</label><input class="input" id="em" type="email" autocomplete="email" dir="ltr" style="text-align:right" required></div>
    <div class="field"><label class="label" for="pw">كلمة المرور</label><div style="position:relative"><input class="input" id="pw" type="password" autocomplete="current-password" required style="padding-left:52px"><button type="button" class="ibtn" id="eye" aria-label="إظهار كلمة المرور" style="position:absolute;left:2px;top:2px;border:0;background:transparent">${ic('eye', 18)}</button></div></div>
    <div class="err" id="er" role="alert"></div>
    <button class="btn btn-p">دخول</button>
    <button type="button" class="link small" id="fg" style="align-self:center">نسيت كلمة المرور؟</button>
  </form>
  <div class="hr"></div><p class="small" style="margin:0;text-align:center">ما عندك متجر؟ <a href="signup.html" style="font-weight:800">افتح متجرك مجاناً</a></p>`);
  $('#em').focus();
  $('#eye').onclick = () => { const p = $('#pw'); p.type = p.type === 'password' ? 'text' : 'password'; };
  $('#fg').onclick = forgot;
  $('#f').onsubmit = async ev => {
    ev.preventDefault(); const b = ev.submitter; busy(b, true, 'ندخلك…'); $('#er').textContent = '';
    const { error } = await sb.auth.signInWithPassword({ email: $('#em').value.trim(), password: $('#pw').value });
    busy(b, false);
    if (error) return $('#er').textContent = errMsg(error);
    location.replace(next);
  };
}
function forgot() {
  box(`<div><h1 class="h2">استرجاع كلمة المرور</h1><p class="small muted" style="margin:4px 0 0">نرسل لك رابط على إيميلك تغير فيه كلمة المرور.</p></div>
  <form id="f" class="col" novalidate><div class="field"><label class="label" for="em">الإيميل</label><input class="input" id="em" type="email" dir="ltr" style="text-align:right" required></div>
  <div class="err" id="er" role="alert"></div><button class="btn btn-p">أرسل الرابط</button><button type="button" class="link small" id="bk" style="align-self:center">رجوع للدخول</button></form>`);
  $('#em').focus(); $('#bk').onclick = login;
  $('#f').onsubmit = async ev => {
    ev.preventDefault(); const b = ev.submitter; busy(b, true);
    const { error } = await sb.auth.resetPasswordForEmail($('#em').value.trim(), { redirectTo: siteUrl() + 'login.html?reset=1' });
    busy(b, false);
    if (error) return $('#er').textContent = errMsg(error);
    box(`<div class="col" style="gap:10px;text-align:center;align-items:center"><span class="ring" style="background:var(--licb)">${ic('mail', 30)}</span><h1 class="h2">شيك على إيميلك</h1><p class="lead" style="margin:0">إذا الإيميل مسجل عندنا، بيوصلك رابط تغيير كلمة المرور خلال دقائق.</p><a class="btn btn-l" href="login.html">رجوع للدخول</a></div>`);
  };
}
function newPassword() {
  box(`<div><h1 class="h2">كلمة مرور جديدة</h1></div>
  <form id="f" class="col" novalidate><div class="field"><label class="label" for="pw">كلمة المرور الجديدة</label><input class="input" id="pw" type="password" autocomplete="new-password" minlength="8" required><span class="hint">8 أحرف أو أكثر.</span></div>
  <div class="err" id="er" role="alert"></div><button class="btn btn-p">احفظ</button></form>`);
  $('#pw').focus();
  $('#f').onsubmit = async ev => {
    ev.preventDefault(); const pw = $('#pw').value; if (pw.length < 8) return $('#er').textContent = 'كلمة المرور لازم 8 أحرف أو أكثر';
    const b = ev.submitter; busy(b, true);
    const { error } = await sb.auth.updateUser({ password: pw }); busy(b, false);
    if (error) return $('#er').textContent = errMsg(error);
    toast('تغيرت كلمة المرور'); setTimeout(() => location.replace('dashboard.html'), 700);
  };
}

if (!CONFIGURED) box('<div class="note n-warn">الموقع غير مربوط بقاعدة البيانات بعد.</div>');
else {
  let recovering = !!qs('reset');
  sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') { recovering = true; newPassword(); } });
  const { data: { session } } = await sb.auth.getSession();
  if (recovering && session) newPassword();
  else if (session && !recovering) location.replace(next);
  else login();
}
