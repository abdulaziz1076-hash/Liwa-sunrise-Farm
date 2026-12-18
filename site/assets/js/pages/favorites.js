import { sb, $, chrome, storeCard, fav, skel, ic, STORE_PUBLIC, loadCats, CONFIGURED } from '../core.js';

chrome({ tab: 'fav', search: false });
const app = $('#app');
const ids = fav.all();
app.innerHTML = `<div class="wrap" style="padding-top:18px"><h1 class="h2" style="margin-bottom:14px">المفضلة</h1><div class="g sm-2 md-3 lg-4" id="g">${ids.length ? skel(Math.min(ids.length, 4)) : ''}</div></div>`;
const empty = `<div class="card empty" style="grid-column:1/-1"><span style="display:inline-flex;color:#B23B3B;margin-bottom:8px">${ic('heart', 40)}</span><b>ما عندك متاجر مفضلة</b>اضغط على القلب في صفحة أي متجر عشان ترجع له بسرعة.<div style="margin-top:16px"><a class="btn btn-p" href="market.html">تصفح السوق</a></div></div>`;
if (!ids.length) $('#g').innerHTML = empty;
else if (CONFIGURED) {
  await loadCats();
  const { data } = await sb.from('stores').select(STORE_PUBLIC).in('id', ids);
  const list = ids.map(i => (data || []).find(s => s.id === i)).filter(Boolean);
  $('#g').innerHTML = list.length ? list.map(s => storeCard(s)).join('') : empty;
}
