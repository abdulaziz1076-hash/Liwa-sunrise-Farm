# سوق المشاريع: النسخة الثانية

موقع ثابت (HTML + JavaScript) مربوط بقاعدة Supabase. ما يحتاج سيرفر ولا build.

```
site/                    ← الموقع (هذا اللي ينرفع على Render)
  assets/js/config.js    ← تحط فيه رابط Supabase والمفتاح العام
  assets/legacy/         ← صور المتاجر المنقولة من النسخة الأولى (مضغوطة)
supabase/
  schema.sql             ← قاعدة البيانات كاملة (تشغله أول)
  import_old_stores.sql  ← نقل المتاجر الخمسة ومنتجاتهم (تشغله بعده)
```

## 1) قاعدة البيانات (Supabase جديد)
1. سوّ مشروع جديد في supabase.com (المنطقة: أقرب شي للإمارات، مثل Mumbai أو Frankfurt).
2. افتح **SQL Editor › New query**، والصق محتوى `supabase/schema.sql` كامل، واضغط **Run**.
   لازم يطلع في الآخر: `categories = 14` و `buckets = 2`.
3. افتح query جديد، والصق `supabase/import_old_stores.sql`، واضغط **Run**.
   لازم يطلع: رغبة السوشي 19، دخون هاجر 14، موتشا 5، ورقة لعب قص 1، قلو تان 1.
4. إذا طلع لك تنبيه `pg_cron not available`: من **Database › Extensions** فعّل `pg_cron`، وبعدها شغّل `schema.sql` مرة ثانية (آمن تعيد تشغيله).
   pg_cron يخفي المتاجر اللي خلصت تجربتها بدون رخصة، كل ساعة.

## 2) إعداد الدخول (Auth)
من **Authentication › URL Configuration**:
- **Site URL:** رابط موقعك على Render، مثل `https://souq-v2.onrender.com`
- **Redirect URLs:** أضف
  `https://souq-v2.onrender.com/dashboard.html`
  `https://souq-v2.onrender.com/login.html`

خل "Confirm email" شغال (الافتراضي). التاجر يوصله رابط تفعيل، ومتجره ينفتح تلقائياً بعد التفعيل.

## 3) ربط الموقع بالقاعدة
افتح `site/assets/js/config.js` وعدّل:
- `SUPABASE_URL` و `SUPABASE_ANON_KEY` من **Project Settings › API** (المفتاح **anon public** بس، لا تحط service_role أبداً).
- `SUPPORT_WHATSAPP`: رقم واتساب الإدارة بصيغة 9715xxxxxxxx.

## 4) GitHub
سوّ repo جديد (مثلاً `souqalmasharie-v2`) وافتحه في Codespaces، وارفع الملف المضغوط من **Explorer › Upload**، وبعدها:
```bash
unzip -o souq-v2.zip && rm souq-v2.zip
git add -A && git commit -m "Souq v2" && git push
```

## 5) Render
**New › Static Site** واختر الـ repo:
- Build Command: فاضي
- Publish Directory: `site`

## 6) خلّ نفسك مشرف
1. سجل حساب عادي من الموقع (افتح متجرك) بإيميلك.
2. في SQL Editor:
```sql
insert into public.admin_users (user_id)
select id from auth.users where email = 'abdulaziz1076@gmail.com';
```
3. ادخل `admin.html`.

## 7) تسليم المتاجر القديمة لأصحابها
الإدارة › المتاجر › فلتر "بدون صاحب" › افتح المتجر › **سوّ رابط التسليم** › **أرسله لصاحب المتجر** (واتساب).
صاحب المتجر يسجل من الرابط ويستلم متجره بكل منتجاته. الرابط يشتغل مرة وحدة.

## ملاحظات
- كل الصور تنضغط في جهاز التاجر قبل الرفع: صورة كاملة (حد أقصى 1200px) + مصغرة (480px) بصيغة WebP. الجوال يحمّل المصغرة بس.
- موقع التاجر على الخريطة ما يطلع للعامة إلا إذا فعّل "أظهر الموقع في صفحة متجري". ويقدر دايماً يرسله للمندوب من لوحته.
- الطلبات: العميل يرسل الطلب على واتساب برقم مثل `SQ-1001`، والتاجر يتابعه من لوحته.
