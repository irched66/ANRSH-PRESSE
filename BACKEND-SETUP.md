# ANRSH PRESSE — تجهيز الخدمة الخلفية

هذا المشروع مستقل تماماً عن ANRSH DIGITAL. لا تعِد استخدام Worker أو D1 أو الأسرار الخاصة بالمنصة الأخرى.

## قاعدة البيانات

أنشئ D1 مستقلة للمجلة فقط، ثم نفّذ الملفات بالترتيب:
1. `schema.sql`
2. `migrations/0002_editorial.sql`
3. `migrations/0003_author_portrait.sql`
4. `migrations/0004_d1_media.sql`

لا تنفذ هذه الملفات على قاعدة ANRSH DIGITAL أو على قاعدة إنتاج تحتوي بيانات أخرى. افحص `/api/health` بعد الربط؛ يجب أن يعيد `database: connected` و`media: true`.

## Worker مستقل لكل بيئة

أنشئ Worker منفصلاً لبيئة الاختبار وآخر للإنتاج عند الإطلاق. انسخ `worker.js` واربط قاعدة D1 الخاصة بالبيئة باسم `DB`.

اضبط:
- `ALLOWED_ORIGIN`: أصل Pages المسموح بدقة، دون مسار.
- `VISITOR_PEPPER`: سر عشوائي طويل.
- `EDITOR_BOOTSTRAP_TOKEN`: سر عشوائي طويل لتهيئة حساب رئيس التحرير مرة واحدة.

لا تضع الأسرار أو كلمات المرور في GitHub أو في ملفات الواجهة.

## تخزين الصور

- الصور تُضغط في المتصفح إلى WebP وتُخزن كـ BLOB داخل جدول D1 باسم `media_files`.
- الحد الأعلى للصورة بعد الضغط 850 كيلوبايت، حتى أربع صور للمقال.
- لا يحتاج هذا الإصلاح إلى R2 أو bucket أو ربط وسيلة دفع.
- الصور والمساهمات الجديدة تبقى قيد المراجعة، ولا تظهر للعامة قبل اعتمادها.

## ربط Pages بالـ Worker

تستخدم `functions/api/[[path]].js` وكيلاً من نفس النطاق حتى تعمل جلسة رئيس التحرير وملفات الارتباط كطرف أول.

اضبط متغير Pages `ANRSH_WORKER_ORIGIN` لكل بيئة على عنوان Worker المطابق لها:
- Preview: عنوان Worker الاختباري فقط.
- Production: عنوان Worker الإنتاجي فقط بعد الموافقة على الإطلاق.

لا يوجد fallback تلقائي إلى Worker الإنتاجي. إذا لم يُضبط المتغير، يعيد الوكيل 503 بدلاً من إرسال طلبات المعاينة إلى قاعدة الإنتاج.

## تهيئة حساب رئيس التحرير

بعد إعداد D1 وWorker الاختباريين وتطبيق الترحيلات:
- افتح `/editor.html`.
- نفّذ `POST /api/admin/setup` من نموذج التهيئة باستخدام `EDITOR_BOOTSTRAP_TOKEN`.
- البريد المعتمد حالياً: `anrsh1994@gmail.com`.
- كلمة المرور يجب أن تكون 14 محرفاً على الأقل.
- احذف `EDITOR_BOOTSTRAP_TOKEN` من أسرار Worker فور نجاح التهيئة.

لا تنفذ التهيئة على الإنتاج قبل اختبار مستقل وموافقة صريحة.

## نقاط API

العامة:
- `GET /api/health`
- `POST /api/visit` و `GET /api/stats`
- `GET /api/articles?lang=ar|fr|en`
- `GET /api/breaking-news`
- `GET /api/comments` و `POST /api/comments`
- `GET /api/cover`
- `POST /api/submissions`
- `GET /api/media/{key}`

رئيس التحرير:
- `GET /api/admin/status`
- `POST /api/admin/setup` (تهيئة لمرة واحدة)
- `POST /api/admin/login`
- `GET /api/admin/me`
- `POST /api/admin/logout`
- `GET /api/admin/submissions`
- `PATCH /api/admin/articles?id=ID`
- `GET /api/admin/comments`
- `PATCH /api/admin/comments?id=ID`
- `POST /api/admin/breaking-news`
- `POST /api/admin/cover`

## شروط التسليم

- نجاح فحوص GitHub Actions.
- معاينة Pages منشورة.
- D1 اختبارية منفصلة مطبّق عليها المخطط والترحيلات الأربع.
- Worker اختباري منفصل مربوط بـ D1 الاختبارية.
- `ANRSH_WORKER_ORIGIN` في إعدادات Preview يشير إلى Worker الاختبار فقط.
- نجاح اختبارات الصحة، الصور، إرسال المساهمات، تسجيل الدخول، الجلسة، الاعتماد، التعليقات، الأخبار العاجلة والعدادات.
- نجاح تجربة الهاتف وChrome.

لا يتم تعديل ANRSH DIGITAL أو نشر الإنتاج قبل موافقة مستقلة.
