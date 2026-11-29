# ANRSH PRESSE — تجهيز الخدمة الخلفية

هذا المشروع مستقل تماماً عن ANRSH DIGITAL. لا تعِد استخدام Worker أو D1 أو الأسرار الخاصة بالمنصة الأخرى.

## قاعدة البيانات

1. أنشئ D1 مستقلة باسم `anrsh-presse-db`.
2. نفّذ `schema.sql` أولاً.
3. نفّذ `migrations/0002_editorial.sql` مرة واحدة.
4. نفّذ `migrations/0003_author_portrait.sql` مرة واحدة بعد 0002.
5. لا تنفذ هذه الملفات على قاعدة ANRSH DIGITAL أو على قاعدة إنتاج تحتوي بيانات أخرى.

## Worker

1. أنشئ Worker مستقلاً وانسخ إليه `worker.js`.
2. اربط D1 باسم `DB`.
3. أضف `ALLOWED_ORIGIN` بقيمة أصل الموقع المنشور بدقة، دون مسار.
4. أضف `VISITOR_PEPPER` كسِر عشوائي طويل.
5. أنشئ `EDITOR_BOOTSTRAP_TOKEN` كسِر عشوائي طويل.
6. لا تضع الأسرار أو كلمات المرور في GitHub أو في ملفات الواجهة.

## تخزين الصور

- رفع صور المقالات وصورة الكاتب الاختيارية يحتاج R2 binding باسم `MEDIA_BUCKET`.
- إذا لم يكن الربط موجوداً، تسمح استمارة المساهمة بإرسال النص فقط وتوضح أن رفع الصور غير مفعّل.
- لا تنشئ bucket أو تربط وسيلة دفع دون موافقة مالك الحساب.
- الصور والمساهمات الجديدة تبقى قيد المراجعة، ولا تظهر للعامة قبل اعتمادها.

## تهيئة حساب رئيس التحرير

بعد إعداد D1 وتطبيق الترحيلات ونشر Worker على بيئة اختبار مستقلة:
- نفّذ طلب `POST /api/admin/setup` مرة واحدة باستخدام `EDITOR_BOOTSTRAP_TOKEN`.
- البريد المسموح حالياً هو `anrsh1994@gmail.com`.
- كلمة المرور يجب أن تكون 14 محرفاً على الأقل.
- احذف `EDITOR_BOOTSTRAP_TOKEN` بعد نجاح التهيئة.
- لا تنفذ التهيئة على الإنتاج قبل اختبار مستقل وموافقة صريحة.

## نقاط API

العامة:
- `GET /api/health`
- `POST /api/visit` و `GET /api/stats`
- `GET /api/articles?lang=ar|fr|en`
- `GET /api/breaking-news`
- `GET /api/comments` و `POST /api/comments`
- `GET /api/cover`
- `POST /api/submissions`

رئيس التحرير:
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

## نقاط يجب إغلاقها قبل الإنتاج

- يجب اختبار توافق جلسات الدخول وملفات الارتباط بين أصل صفحات الموقع وأصل Worker. إذا كانا على نطاقين مختلفين، فإن سياسة المتصفح للكوكيز الخارجية قد تمنع استمرار الجلسة؛ الأفضل نشر الواجهة وAPI تحت نفس الموقع/النطاق أو إعداد proxy من نفس الأصل.
- يجب إجراء اختبار قبول كامل على D1 وWorker تجريبيين منفصلين.
- يجب التأكد من إرسال البريد فعلياً بعد إعداد مزود البريد، وليس الاكتفاء بوجود متغيراته.
- لم يتم نشر Worker أو تنفيذ الترحيلات أو تهيئة حساب رئيس التحرير في هذه التعديلات.
