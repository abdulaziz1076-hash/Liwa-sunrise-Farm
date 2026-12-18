import { sb, $, $$, esc, ic, money, n, ago, dateAr, toast, sheet, confirmBox, busy, errMsg, waLink, siteUrl, storeUrl, debounce, EMIRATES, ORDER_STATUS, PLANS, setTitle, CONFIGURED } from '../core.js';

const app = $('#app');
const TABS = [['home', 'نظرة عامة', 'chart'], ['stores', 'المتاجر', 'store'], ['licenses', 'الرخص', 'shield'], ['orders', 'الطلبات', 'orders'], ['tickets', 'التذاكر', 'help'], ['reports', 'البلاغات', 'flag'], ['partners', 'الشركاء', 'users']];
const STATUS = { active: ['ظاهر', 'b-ok'], disabled: ['مخفي من التاجر', 'b-warn'], suspended: ['موقوف', 'b-bad'], expired: ['انتهت التجربة', 'b-bad'], deleted: ['محذوف', 'b-bad'] };
let OV = {};

async function boot() {
  setTitle('الإدارة');
  if (!CONFIGURED) { app.innerHTML = '<div class="wrap sec"><div class="note n-warn">الموقع غير مربوط بقاعدة البيانات.</div></div>'; return; }
  const { data: { session } } = await sb.auth.getSession();
  if (!session) { location.replace('login.html?next=admin.html'); return; }
  const { data: me } = await sb.from('admin_users').select('user_id').eq('user_id', session.user.id).maybeSingle();
  if (!me) { app.innerHTML = `<div class="wrap sec" style="max-width:560px"><div class="card empty"><b>هذي الصفحة للإدارة بس</b>حسابك (${esc(session.user.email)}) ما عنده صلاحية إدارة.<div style="margin-top:12px"><a class="btn btn-p" href="dashboard.html">لوحة متجري</a></div></div></div>`; return; }
  document.body.insertAdjacentHTML('afterbegin', `<header class="hdr"><div class="wrap"><div class="hdr-in"><a class="logo" href="index.html"><span class="logo-m">س</span><span><b>سوق المشاريع</b><small>الإدارة</small></span></a><span class="grow"></span><button class="btn btn-sm" id="lo" style="border:1px solid rgba(255,255,255,.3);color:#fff">${ic('logout', 16)} خروج</button></div></div></header>`);
  $('#lo').onclick = async () => { await sb.auth.signOut(); location.replace('index.html'); };
  app.innerHTML = `<div class="wrap dash"><nav class="dnav">${TABS.map(([k, l, i]) => `<a href="#${k}" data-nav="${k}">${ic(i, 19)}<span>${l}</span><span class="dot" data-b="${k}"></span></a>`).join('')}</nav>
  <div><nav class="scroll-x lt-lg" style="margin-bottom:14px">${TABS.map(([k, l]) => `<a class="chip" href="#${k}" data-nav="${k}">${l} <span class="cnt" style="position:static" data-b="${k}"></span></a>`).join('')}</nav><section id="view"></section></div></div>`;
  addEventListener('hashchange', route); await badges(); route();
}
async function badges() {
  const { data } = await sb.rpc('admin_overview'); OV = data || {};
  const m = { licenses: OV.licenses_pending, tickets: OV.tickets_open, reports: OV.reports_new, partners: OV.partners_new };
  $$('[data-b]').forEach(e => e.textContent = m[e.dataset.b] || '');
}
function route() {
  $$('.ovl').forEach(o => o.remove()); document.body.style.overflow = '';
  const k = (location.hash || '#home').slice(1); const v = V[k] ? k : 'home';
  $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === v));
  $('#view').innerHTML = '<div class="sk" style="height:200px"></div>';
  V[v]().catch(e => $('#view').innerHTML = `<div class="card empty"><b>صار خطأ</b>${esc(errMsg(e))}</div>`);
}
const H = (t, s = '') => `<div style="margin-bottom:14px"><h1 class="h2">${t}</h1>${s ? `<p class="small muted" style="margin:2px 0 0">${s}</p>` : ''}</div>`;

async function vHome() {
  await badges();
  const c = (v, l, h, warn) => `<a class="card kpi" href="${h}" style="text-decoration:none;${warn && v ? 'border-color:#E9C98F;background:#FFFBF2' : ''}"><span>${l}</span><b class="num">${n(v)}</b></a>`;
  $('#view').innerHTML = `${H('نظرة عامة')}
<div class="g sm-2 lg-4" style="gap:12px">
${c(OV.stores_active, 'متاجر ظاهرة', '#stores')}${c(OV.stores_trial, 'في فترة التجربة', '#stores')}${c(OV.stores_total, 'كل المتاجر', '#stores')}${c(OV.founder_taken, 'مقاعد المؤسس (من 50)', '#stores')}
${c(OV.licenses_pending, 'رخص تنتظر المراجعة', '#licenses', 1)}${c(OV.tickets_open, 'تذاكر تنتظر رد', '#tickets', 1)}${c(OV.reports_new, 'بلاغات جديدة', '#reports', 1)}${c(OV.partners_new, 'طلبات شراكة جديدة', '#partners', 1)}
${c(OV.orders_7d, 'طلبات آخر 7 أيام', '#orders')}${c(OV.views_7d, 'زيارات متاجر آخر 7 أيام', '#stores')}
</div>
<div class="note n-info small" style="margin-top:14px">المتاجر اللي ما لها صاحب (المنقولة من النسخة الأولى) تلقاها في <a href="#stores">المتاجر</a> بعلامة "بدون صاحب". افتح المتجر واضغط "رابط التسليم" وأرسله لصاحبه.</div>`;
}

let sf = { q: '', st: '' };
async function vStores() {
  $('#view').innerHTML = `${H('المتاجر')}
<div class="row wrapx" style="gap:8px;margin-bottom:12px"><div class="hsearch card grow" style="min-width:200px;border-color:var(--line2)">${ic('search', 18)}<label class="sr" for="aq">بحث</label><input id="aq" placeholder="اسم المتجر أو الرابط" value="${esc(sf.q)}"></div>
<label class="sr" for="ast">الحالة</label><select class="select" id="ast" style="width:auto;min-height:44px"><option value="">كل الحالات</option><option value="noowner">بدون صاحب</option><option value="trial">في التجربة</option>${Object.entries(STATUS).map(([k, [l]]) => `<option value="${k}">${l}</option>`).join('')}</select></div>
<div id="slist" class="col" style="gap:8px"></div>`;
  $('#ast').value = sf.st;
  const load = async () => {
    let q = sb.from('stores').select('*').order('created_at', { ascending: false }).limit(200);
    const t = sf.q.replace(/[,()*%]/g, ' ').trim(); if (t) q = q.or(`name.ilike.*${t}*,slug.ilike.*${t}*`);
    if (sf.st === 'noowner') q = q.is('owner_id', null); else if (sf.st === 'trial') q = q.is('approved_at', null).eq('status', 'active'); else if (sf.st) q = q.eq('status', sf.st);
    const { data, error } = await q; if (error) throw error;
    window.__st = data;
    $('#slist').innerHTML = data.length ? data.map(s => `<button class="card row" data-s="${s.id}" style="padding:10px 12px;gap:12px;text-align:right;cursor:pointer;width:100%">
<span style="width:44px;height:44px;border-radius:50%;background:var(--g);color:var(--gold);overflow:hidden;flex:none;display:flex;align-items:center;justify-content:center;font-weight:800">${s.logo_url ? `<img src="${esc(s.logo_url)}" alt="" style="width:100%;height:100%;object-fit:cover">` : esc(s.name[0])}</span>
<span class="grow col" style="gap:2px;min-width:0"><b class="clamp1">${esc(s.name)}</b><span class="tiny muted">${esc(s.emirate)} · ${PLANS[s.plan]} · ${ago(s.created_at)}</span></span>
<span class="col" style="gap:4px;align-items:flex-end">${s.owner_id ? '' : '<span class="badge b-warn">بدون صاحب</span>'}<span class="badge ${STATUS[s.status][1]}">${STATUS[s.status][0]}</span>${s.is_featured ? '<span class="badge b-feat">مميز</span>' : ''}${s.license_status === 'approved' ? '<span class="badge b-lic">مرخص</span>' : !s.approved_at && s.status === 'active' ? `<span class="badge b-new">تجربة: ${Math.max(0, Math.ceil((new Date(s.trial_ends_at) - Date.now()) / 864e5))} يوم</span>` : ''}</span></button>`).join('') : '<div class="card empty"><b>ما فيه نتائج</b></div>';
    $$('[data-s]').forEach(b => b.onclick = () => storeSheet(window.__st.find(x => x.id == b.dataset.s), load));
  };
  $('#aq').oninput = debounce(e => { sf.q = e.target.value; load(); }, 350);
  $('#ast').onchange = e => { sf.st = e.target.value; load(); };
  await load();
}
function storeSheet(s, reload) {
  const sh = sheet(s.name, `<div class="col" style="gap:14px">
<div class="row wrapx" style="gap:8px"><a class="btn btn-l btn-sm" href="${storeUrl(s.slug)}" target="_blank" rel="noopener">${ic('eye', 16)} صفحة المتجر</a>${s.whatsapp ? `<a class="btn btn-wa btn-sm" href="${waLink(s.whatsapp)}" target="_blank" rel="noopener">${ic('wa', 16)} واتساب المتجر</a>` : ''}</div>
${s.owner_id ? '' : `<div class="card pad col" style="gap:8px;background:var(--licb);border-color:#EBDDB8"><b>المتجر بدون صاحب حساب</b><span class="small">سوّ رابط تسليم وأرسله لصاحب المتجر. يسجل فيه ويستلم المتجر بكل منتجاته.</span><div id="claimBox"><button class="btn btn-p btn-sm" id="mkClaim">${ic('lock', 16)} سوّ رابط التسليم</button></div></div>`}
<div class="g sm-2" style="gap:10px">
<div class="field"><label class="label" for="xs">الحالة</label><select class="select" id="xs">${Object.entries(STATUS).map(([k, [l]]) => `<option value="${k}" ${k === s.status ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
<div class="field"><label class="label" for="xp">الباقة</label><select class="select" id="xp">${Object.entries(PLANS).map(([k, l]) => `<option value="${k}" ${k === s.plan ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
<div class="field"><label class="label" for="xu">الباقة لين</label><input class="input" type="date" id="xu" value="${s.plan_until || ''}"></div>
<div class="field" style="justify-content:flex-end"><label class="switch" style="min-height:48px"><input type="checkbox" id="xf" ${s.is_featured ? 'checked' : ''}><span class="tr"></span><span>متجر مميز</span></label></div></div>
<div class="field"><label class="label" for="xr">سبب الحالة (يشوفه التاجر)</label><input class="input" id="xr" value="${esc(s.status_reason || '')}" maxlength="200"></div>
${!s.approved_at ? `<div class="row between small"><span>التجربة تنتهي: <b>${dateAr(s.trial_ends_at)}</b></span><button class="btn btn-l btn-sm" id="ext">+7 أيام</button></div>` : `<span class="small muted">معتمد منذ ${dateAr(s.approved_at)}</span>`}
<button class="btn btn-p" id="xsave">احفظ</button></div>`);
  const mk = $('#mkClaim', sh.body);
  if (mk) mk.onclick = async () => {
    busy(mk, true); const { data: code, error } = await sb.rpc('admin_claim_code', { p_store: s.id }); busy(mk, false);
    if (error) return toast(errMsg(error), true);
    const link = siteUrl() + 'signup.html?claim=' + code;
    const msg = `السلام عليكم، معك إدارة سوق المشاريع 🌿\nنقلنا متجركم "${s.name}" للنسخة الجديدة من الموقع بكل منتجاته.\nاستلموا متجركم وتحكموا فيه من هذا الرابط:\n${link}`;
    $('#claimBox', sh.body).innerHTML = `<div class="col" style="gap:8px"><div class="card small" dir="ltr" style="padding:8px 10px;word-break:break-all;text-align:left">${esc(link)}</div><div class="row wrapx" style="gap:8px">${s.whatsapp ? `<a class="btn btn-wa btn-sm" href="${waLink(s.whatsapp, msg)}" target="_blank" rel="noopener">${ic('wa', 16)} أرسله لصاحب المتجر</a>` : ''}<button class="btn btn-l btn-sm" id="cpc">${ic('copy', 16)} نسخ</button></div><span class="tiny muted">الرابط يشتغل مرة وحدة. إذا سويت رابط جديد، القديم يبطل.</span></div>`;
    $('#cpc', sh.body).onclick = async () => { try { await navigator.clipboard.writeText(link); toast('نسخنا الرابط'); } catch { prompt('انسخ', link); } };
  };
  const ext = $('#ext', sh.body);
  if (ext) ext.onclick = async () => { const d = new Date(Math.max(Date.now(), new Date(s.trial_ends_at))); d.setDate(d.getDate() + 7); const { error } = await sb.from('stores').update({ trial_ends_at: d.toISOString(), status: s.status === 'expired' ? 'active' : s.status }).eq('id', s.id); if (error) return toast(errMsg(error), true); toast('تمددت التجربة'); sh.close(); reload(); };
  $('#xsave', sh.body).onclick = async e => {
    busy(e.target, true);
    const { error } = await sb.from('stores').update({ status: $('#xs', sh.body).value, plan: $('#xp', sh.body).value, plan_until: $('#xu', sh.body).value || null, is_featured: $('#xf', sh.body).checked, status_reason: $('#xr', sh.body).value.trim() || null }).eq('id', s.id);
    busy(e.target, false); if (error) return toast(errMsg(error), true);
    toast('انحفظ'); sh.close(); reload(); badges();
  };
}

async function vLicenses() {
  const { data } = await sb.from('license_requests').select('*').order('created_at', { ascending: false }).limit(100);
  const ids = [...new Set(data.map(r => r.store_id))];
  const { data: st } = ids.length ? await sb.from('stores').select('id,name,slug,emirate').in('id', ids) : { data: [] };
  const sm = Object.fromEntries(st.map(s => [s.id, s]));
  $('#view').innerHTML = `${H('الرخص', 'راجع الملف وتأكد إنه رخصة سارية باسم صاحب المشروع')}
<div class="col" style="gap:8px">${data.length ? data.map(r => `<div class="card pad row wrapx" style="gap:10px"><div class="grow"><b>${esc(sm[r.store_id]?.name || '#' + r.store_id)}</b><div class="tiny muted">${esc(sm[r.store_id]?.emirate || '')} · ${ago(r.created_at)}${r.note ? ' · ' + esc(r.note) : ''}</div></div>
<span class="badge ${{ pending: 'b-new', approved: 'b-ok', rejected: 'b-bad' }[r.status]}">${{ pending: 'تنتظر', approved: 'معتمدة', rejected: 'مرفوضة' }[r.status]}</span>
<button class="btn btn-l btn-sm" data-view="${esc(r.file_path)}">${ic('eye', 16)} الملف</button>
${r.status === 'pending' ? `<button class="btn btn-p btn-sm" data-ap="${r.id}">اعتمد</button><button class="btn btn-bad btn-sm" data-rj="${r.id}">ارفض</button>` : ''}</div>`).join('') : '<div class="card empty"><b>ما فيه رخص</b></div>'}</div>`;
  $$('[data-view]').forEach(b => b.onclick = async () => { const { data: u, error } = await sb.storage.from('licenses').createSignedUrl(b.dataset.view, 600); if (error) return toast(errMsg(error), true); open(u.signedUrl, '_blank', 'noopener'); });
  $$('[data-ap]').forEach(b => b.onclick = async () => { if (!await confirmBox('تعتمد الرخصة؟ المتجر بياخذ شارة مرخص ويبقى ظاهر بشكل دائم.', 'اعتمد')) return; const { error } = await sb.rpc('review_license', { p_request: +b.dataset.ap, p_approve: true }); if (error) return toast(errMsg(error), true); toast('اعتمدت'); badges(); vLicenses(); });
  $$('[data-rj]').forEach(b => b.onclick = () => {
    const s = sheet('سبب الرفض', `<form class="col" id="rf"><label class="sr" for="rn">السبب</label><textarea class="textarea" id="rn" required placeholder="مثال: الرخصة منتهية، أو الصورة غير واضحة"></textarea><button class="btn btn-bad">ارفض</button></form>`);
    $('#rf', s.body).onsubmit = async e => { e.preventDefault(); const { error } = await sb.rpc('review_license', { p_request: +b.dataset.rj, p_approve: false, p_note: $('#rn', s.body).value.trim() }); if (error) return toast(errMsg(error), true); s.close(); toast('انرفضت'); badges(); vLicenses(); };
  });
}

async function vOrders() {
  const { data } = await sb.from('orders').select('*').order('created_at', { ascending: false }).limit(100);
  const ids = [...new Set(data.map(o => o.store_id))];
  const { data: st } = ids.length ? await sb.from('stores').select('id,name').in('id', ids) : { data: [] };
  const sm = Object.fromEntries(st.map(s => [s.id, s.name]));
  $('#view').innerHTML = `${H('الطلبات', 'آخر 100 طلب في المنصة')}
<div class="card tscroll"><table class="tbl"><thead><tr><th>الرقم</th><th>المتجر</th><th>المنتجات</th><th>المجموع</th><th>الحالة</th><th>الوقت</th></tr></thead><tbody>
${data.length ? data.map(o => `<tr><td class="num">${esc(o.number)}</td><td>${esc(sm[o.store_id] || '')}</td><td class="small">${o.items.map(i => `${i.qty}× ${esc(i.name)}`).join('، ')}</td><td class="num">${o.subtotal > 0 ? money(o.subtotal) : '—'}</td><td><span class="badge ${ORDER_STATUS[o.status][1]}">${ORDER_STATUS[o.status][0]}</span></td><td class="small muted nowrap">${ago(o.created_at)}</td></tr>`).join('') : '<tr><td colspan="6" class="muted" style="text-align:center">ما فيه طلبات بعد</td></tr>'}
</tbody></table></div>`;
}

async function vTickets() {
  const { data } = await sb.from('tickets').select('*').order('updated_at', { ascending: false }).limit(100);
  const ids = [...new Set(data.map(t => t.store_id))];
  const { data: st } = ids.length ? await sb.from('stores').select('id,name').in('id', ids) : { data: [] };
  const sm = Object.fromEntries(st.map(s => [s.id, s.name]));
  const L = { open: ['تنتظر ردك', 'b-warn'], answered: ['رديت', 'b-new'], closed: ['مغلقة', 'b-ok'] };
  $('#view').innerHTML = `${H('التذاكر')}<div class="col" style="gap:8px">${data.length ? data.map(t => `<button class="card pad row" data-t="${t.id}" style="gap:10px;text-align:right;cursor:pointer;width:100%"><span class="grow col" style="gap:2px"><b>${esc(t.subject)}</b><span class="tiny muted">#${t.id} · ${esc(sm[t.store_id] || '')} · ${ago(t.updated_at)}</span></span><span class="badge ${L[t.status][1]}">${L[t.status][0]}</span></button>`).join('') : '<div class="card empty"><b>ما فيه تذاكر</b></div>'}</div>`;
  $$('[data-t]').forEach(b => b.onclick = async () => {
    const t = data.find(x => x.id == b.dataset.t);
    const { data: m } = await sb.from('ticket_messages').select('*').eq('ticket_id', t.id).order('created_at');
    const s = sheet(t.subject, `<div class="small muted" style="margin-bottom:10px">${esc(sm[t.store_id] || '')}</div><div class="col" style="gap:8px;margin-bottom:12px">${m.map(x => x.sender === 'system' ? `<div class="tiny muted" style="text-align:center">${esc(x.body)}</div>` : `<div style="max-width:85%;align-self:${x.sender === 'admin' ? 'flex-start' : 'flex-end'};background:${x.sender === 'admin' ? 'var(--okb)' : 'var(--cream)'};border-radius:14px;padding:10px 12px"><div class="tiny" style="font-weight:800;color:var(--g)">${x.sender === 'admin' ? 'الدعم' : 'التاجر'}</div><div style="white-space:pre-line;font-size:14px">${esc(x.body)}</div><div class="tiny muted">${ago(x.created_at)}</div></div>`).join('')}</div>
${t.status !== 'closed' ? `<form class="col" id="rf"><label class="sr" for="rb">الرد</label><textarea class="textarea" id="rb" maxlength="2000" placeholder="اكتب ردك"></textarea><div class="row" style="gap:8px"><button class="btn btn-p grow">أرسل</button><button type="button" class="btn btn-l" id="rc">رد وأغلق</button></div></form>` : '<div class="note n-ok small">مغلقة</div>'}`);
    const f = $('#rf', s.body); if (!f) return;
    const send = async close => { const body = $('#rb', s.body).value.trim(); if (!body && !close) return; const { error } = await sb.rpc('reply_ticket', { p_ticket: t.id, p_body: body || null, p_close: close }); if (error) return toast(errMsg(error), true); s.close(); toast('انرسل'); badges(); vTickets(); };
    f.onsubmit = e => { e.preventDefault(); send(false); };
    $('#rc', s.body).onclick = () => send(true);
  });
}

async function vReports() {
  const { data } = await sb.from('reports').select('*').order('created_at', { ascending: false }).limit(100);
  const ids = [...new Set(data.map(r => r.store_id).filter(Boolean))];
  const { data: st } = ids.length ? await sb.from('stores').select('id,name,slug').in('id', ids) : { data: [] };
  const sm = Object.fromEntries(st.map(s => [s.id, s]));
  const R = { quality: 'الجودة', no_reply: 'ما يرد', wrong_info: 'معلومات غلط', unlicensed: 'غير مرخص', other: 'أخرى', suggestion: 'اقتراح' };
  $('#view').innerHTML = `${H('البلاغات')}<div class="col" style="gap:8px">${data.length ? data.map(r => `<div class="card pad col" style="gap:6px"><div class="row between wrapx"><b>${sm[r.store_id] ? `<a href="${storeUrl(sm[r.store_id].slug)}" target="_blank" rel="noopener">${esc(sm[r.store_id].name)}</a>` : 'عام'} · ${R[r.reason]}</b><span class="tiny muted">${ago(r.created_at)}</span></div>
<p class="small" style="margin:0;white-space:pre-line">${esc(r.details || '')}</p>${r.contact ? `<span class="tiny muted">للتواصل: ${esc(r.contact)}</span>` : ''}
<div class="row wrapx" style="gap:8px"><label class="sr" for="rs${r.id}">الحالة</label><select class="select" id="rs${r.id}" data-r="${r.id}" style="width:auto;min-height:38px;font-size:13.5px"><option value="new" ${r.status === 'new' ? 'selected' : ''}>جديد</option><option value="reviewed" ${r.status === 'reviewed' ? 'selected' : ''}>تمت المراجعة</option><option value="closed" ${r.status === 'closed' ? 'selected' : ''}>مغلق</option></select></div></div>`).join('') : '<div class="card empty"><b>ما فيه بلاغات</b></div>'}</div>`;
  $$('[data-r]').forEach(s => s.onchange = async () => { const { error } = await sb.from('reports').update({ status: s.value }).eq('id', s.dataset.r); if (error) return toast(errMsg(error), true); toast('انحفظ'); badges(); });
}

async function vPartners() {
  const { data } = await sb.from('partner_applications').select('*').order('created_at', { ascending: false }).limit(200);
  const K = { delivery: 'توصيل', supplier: 'مورد', sponsor: 'جهة داعمة' };
  $('#view').innerHTML = `${H('طلبات الشراكة')}<div class="col" style="gap:8px">${data.length ? data.map(p => `<div class="card pad col" style="gap:6px"><div class="row between wrapx"><b>${esc(p.org_name)} <span class="badge b-new">${K[p.kind]}</span></b><span class="tiny muted">${ago(p.created_at)}</span></div>
<span class="small">${esc(p.contact_name || '')}${p.emirate ? ' · ' + esc(p.emirate) : ''}</span>
<div class="row wrapx small" style="gap:12px">${p.phone ? `<a href="${waLink(p.phone)}" target="_blank" rel="noopener" dir="ltr">${esc(p.phone)}</a>` : ''}${p.email ? `<a href="mailto:${esc(p.email)}" dir="ltr">${esc(p.email)}</a>` : ''}</div>
${p.details ? `<p class="small muted" style="margin:0;white-space:pre-line">${esc(p.details)}</p>` : ''}
<div class="row wrapx" style="gap:8px"><label class="sr" for="ps${p.id}">الحالة</label><select class="select" id="ps${p.id}" data-p="${p.id}" style="width:auto;min-height:38px;font-size:13.5px">${[['new', 'جديد'], ['contacted', 'تم التواصل'], ['approved', 'مقبول'], ['rejected', 'مرفوض']].map(([k, l]) => `<option value="${k}" ${k === p.status ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>`).join('') : '<div class="card empty"><b>ما فيه طلبات</b></div>'}</div>`;
  $$('[data-p]').forEach(s => s.onchange = async () => { const { error } = await sb.from('partner_applications').update({ status: s.value }).eq('id', s.dataset.p); if (error) return toast(errMsg(error), true); toast('انحفظ'); badges(); });
}

const V = { home: vHome, stores: vStores, licenses: vLicenses, orders: vOrders, tickets: vTickets, reports: vReports, partners: vPartners };
boot();
