import { sb, $, $$, esc, ic, chrome, storeCard, loadCats, skel, EMIRATES, STORE_PUBLIC, money, img, initial, tint, cart, toast, qs, CONFIGURED } from '../core.js';

chrome({ active: 'market', tab: 'market' });
const st = { q: qs('q') || '', cat: qs('cat') || '', em: qs('em') || '', sort: qs('sort') || 'top', view: (qs('view') || (qs('offers') ? 'products' : 'stores')), offers: !!qs('offers'), page: 0, done: false, loading: false };
const PER = 24;
const clean = s => s.replace(/[,()*%\\.:]/g, ' ').trim();

const app = $('#app');
app.innerHTML = `<div class="wrap" style="padding-top:18px">
  <div class="row between wrapx" style="margin-bottom:12px"><h1 class="h2" id="ttl">السوق</h1>
    <div class="seg" style="min-width:220px" role="tablist" aria-label="طريقة العرض">
      <button data-view="stores" role="tab">المتاجر</button><button data-view="products" role="tab">المنتجات</button></div></div>
  <div class="scroll-x" id="cats" style="margin-bottom:10px"></div>
  <div class="row wrapx" style="margin-bottom:14px;gap:8px">
    <label class="sr" for="em">الإمارة</label><select id="em" class="select" style="width:auto;min-width:150px;min-height:42px;font-size:14px"><option value="">كل الإمارات</option>${EMIRATES.map(e => `<option>${e}</option>`).join('')}</select>
    <label class="sr" for="sort">الترتيب</label><select id="sort" class="select" style="width:auto;min-width:140px;min-height:42px;font-size:14px"><option value="top">المميز أولاً</option><option value="new">الأحدث</option></select>
    <label class="chip" id="offWrap" style="min-height:42px"><input type="checkbox" id="offers" style="accent-color:var(--g)"> عروض فقط</label>
    <span class="grow"></span><span class="small muted" id="count"></span>
  </div>
  <div id="qinfo"></div>
  <div class="g sm-2 md-3 lg-4" id="grid"></div>
  <div style="text-align:center;padding:18px 0"><button class="btn btn-o" id="more" hidden>عرض المزيد</button></div>
</div>`;

$('#em').value = st.em; $('#sort').value = st.sort; $('#offers').checked = st.offers;
$$('[data-view]').forEach(b => b.onclick = () => { st.view = b.dataset.view; reset(); });
$('#em').onchange = e => { st.em = e.target.value; reset(); };
$('#sort').onchange = e => { st.sort = e.target.value; reset(); };
$('#offers').onchange = e => { st.offers = e.target.checked; reset(); };
$('#more').onclick = () => fetchPage();

loadCats().then(cats => {
  const c = (slug, name) => `<button class="chip${st.cat === slug ? ' on' : ''}" data-cat="${slug}">${esc(name)}</button>`;
  $('#cats').innerHTML = c('', 'الكل') + cats.map(x => c(x.slug, x.name)).join('');
  $$('[data-cat]').forEach(b => b.onclick = () => { st.cat = b.dataset.cat; $$('[data-cat]').forEach(x => x.classList.toggle('on', x === b)); reset(); });
  const on = $('[data-cat].on'); on && on.scrollIntoView({ inline: 'center', block: 'nearest' });
  reset();
});

function syncUrl() {
  const p = new URLSearchParams();
  if (st.q) p.set('q', st.q); if (st.cat) p.set('cat', st.cat); if (st.em) p.set('em', st.em);
  if (st.sort !== 'top') p.set('sort', st.sort); if (st.view !== 'stores') p.set('view', st.view); if (st.offers) p.set('offers', 1);
  history.replaceState(null, '', 'market.html' + (p.toString() ? '?' + p : ''));
}
function reset() {
  st.page = 0; st.done = false;
  $$('[data-view]').forEach(b => { b.classList.toggle('on', b.dataset.view === st.view); b.setAttribute('aria-selected', b.dataset.view === st.view); });
  $('#offWrap').style.display = st.view === 'products' ? '' : 'none';
  $('#qinfo').innerHTML = st.q ? `<div class="row" style="margin-bottom:12px"><span class="small">نتائج البحث عن: <b>${esc(st.q)}</b></span><a class="chip" href="market.html" style="min-height:32px">${ic('x', 14)} مسح</a></div>` : '';
  $('#grid').innerHTML = skel(8, st.view === 'products' ? 250 : 220);
  syncUrl(); fetchPage(true);
}

async function fetchPage(first = false) {
  if (!CONFIGURED || st.loading || st.done) return;
  st.loading = true; $('#more').hidden = true;
  const from = st.page * PER, to = from + PER - 1;
  let html = '', got = 0, total = null;
  try {
    if (st.view === 'stores') {
      let q = sb.from('stores').select(STORE_PUBLIC, { count: 'exact' });
      if (st.cat) q = q.eq('category', st.cat);
      if (st.em) q = q.eq('emirate', st.em);
      const t = clean(st.q); if (t) q = q.or(`name.ilike.*${t}*,tagline.ilike.*${t}*,area.ilike.*${t}*`);
      q = st.sort === 'new' ? q.order('created_at', { ascending: false }) : q.order('boost', { ascending: false }).order('created_at', { ascending: false });
      const { data, error, count } = await q.range(from, to); if (error) throw error;
      got = data.length; total = count; html = data.map(s => storeCard(s)).join('');
    } else {
      // المنتجات: نجيب المتاجر المطابقة للفلتر أول (إمارة/تصنيف)، بعدين منتجاتها
      let ids = null;
      if (st.cat || st.em) {
        let sq = sb.from('stores').select('id'); if (st.cat) sq = sq.eq('category', st.cat); if (st.em) sq = sq.eq('emirate', st.em);
        const { data } = await sq.limit(500); ids = (data || []).map(x => x.id);
      }
      if (ids && !ids.length) { got = 0; total = 0; }
      else {
        let q = sb.from('products').select('id,name,price,old_price,images,store_id,is_available', { count: 'exact' }).eq('is_available', true);
        if (ids) q = q.in('store_id', ids);
        const t = clean(st.q); if (t) q = q.or(`name.ilike.*${t}*,description.ilike.*${t}*`);
        if (st.offers) q = q.not('old_price', 'is', null);
        q = q.order('created_at', { ascending: false });
        const { data, error, count } = await q.range(from, to); if (error) throw error;
        got = data.length; total = count;
        const sids = [...new Set(data.map(p => p.store_id))];
        const { data: stores } = sids.length ? await sb.from('stores').select('id,slug,name,emirate,mode').in('id', sids) : { data: [] };
        const sm = Object.fromEntries((stores || []).map(s => [s.id, s]));
        window.__sm = Object.assign(window.__sm || {}, sm); window.__pm = Object.assign(window.__pm || {}, Object.fromEntries(data.map(p => [p.id, p])));
        html = data.filter(p => sm[p.store_id]).map(p => prodCard(p, sm[p.store_id])).join('');
      }
    }
  } catch (e) { html = ''; toast('ما قدرنا نحمل السوق، جرب مرة ثانية', true); }
  const grid = $('#grid');
  if (first) grid.innerHTML = '';
  grid.insertAdjacentHTML('beforeend', html);
  if (first && !got) grid.innerHTML = `<div class="card empty" style="grid-column:1/-1"><b>ما لقينا نتائج</b>${st.q || st.cat || st.em ? 'جرّب كلمة ثانية أو شيل الفلاتر.' : 'السوق في بدايته، المتاجر الأولى قريب.'}</div>`;
  st.page++; st.done = got < PER; st.loading = false;
  $('#more').hidden = st.done;
  $('#count').textContent = total != null ? `${total} ${st.view === 'stores' ? 'متجر' : 'منتج'}` : '';
}

function prodCard(p, s) {
  const off = p.old_price && p.price && p.old_price > p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0;
  return `<div class="card pcard">
<a class="im" href="store.html?s=${encodeURIComponent(s.slug)}&p=${p.id}" aria-label="${esc(p.name)}">${p.images?.[0] ? img(p.images[0], p.name) : `<div class="ph" style="background:${tint(s.id)}">${initial(p.name)}</div>`}</a>
${off ? `<span class="off">-${off}%</span>` : ''}
<div class="bd"><a href="store.html?s=${encodeURIComponent(s.slug)}&p=${p.id}" class="nm clamp2" style="text-decoration:none">${esc(p.name)}</a>
<a href="store.html?s=${encodeURIComponent(s.slug)}" class="tiny muted clamp1" style="text-decoration:none">${esc(s.name)} · ${esc(s.emirate)}</a>
<div class="row between" style="margin-top:auto"><span><span class="price">${p.price != null ? money(p.price) : '<span class="small">حسب الطلب</span>'}</span> ${off ? `<span class="oldp">${money(p.old_price)}</span>` : ''}</span>
${s.mode === 'closed' ? '' : `<button class="ibtn" style="width:38px;height:38px" data-add="${p.id}" aria-label="أضف ${esc(p.name)} للسلة">${ic('plus', 18)}</button>`}</div></div></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-add]'); if (!b) return;
  const p = window.__pm[b.dataset.add]; const s = window.__sm[p.store_id];
  cart.add(p, s); toast('انضاف للسلة');
});
addEventListener('scroll', () => { if (!st.done && !st.loading && st.page > 0 && innerHeight + scrollY > document.body.scrollHeight - 600) fetchPage(); }, { passive: true });
