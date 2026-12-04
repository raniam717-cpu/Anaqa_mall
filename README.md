# الأناقة مول – تاورغاء

متجر إلكتروني عربي RTL بهوية Luxury Beige، مبني باستخدام React + Vite، مع Appwrite TablesDB للمخزون والطلبات، Appwrite Auth لدخول المالك، وAppwrite Storage لصور المنتجات، وGitHub Pages للاستضافة.

## الميزات

- واجهة عربية متجاوبة مع الهواتف والحاسوب.
- أقسام الملابس النسائية وملابس الأطفال والأحذية والحقائب والتجميل.
- بحث وسلة مشتريات وإرسال الطلب إلى واتساب `+218 91 901 7929`.
- لوحة تحكم خاصة بالمالك لتسجيل الدخول وإدارة المنتجات والطلبات.
- رفع صور المنتجات من معرض الهاتف إلى Appwrite Storage.
- نشر تلقائي إلى GitHub Pages عبر GitHub Actions.

## مهم قبل الاستخدام

هذه النسخة مهيأة لـ **TablesDB**، وليس DocumentsDB. يجب أن تتطابق معرفات الجداول والأعمدة في Appwrite مع ما هو موضح أدناه. المنتجات التجريبية تظهر فقط إذا لم يتم ضبط الاتصال بعد.

## 1. إعداد Appwrite

بيانات المشروع:

- Endpoint: `https://fra.cloud.appwrite.io/v1`
- Project ID: `6b130997003821ae6f48`
- Database ID: `6b130c250033f8ae2359`
- Storage Bucket ID: `product-images`

أضف Web platform في Appwrite. أثناء التطوير أضف `localhost` كـ Hostname، وبعد النشر أضف نطاق GitHub Pages (مثلاً `USERNAME.github.io`).

### جدول products

الأعمدة المطلوبة:

| Key | Type | Required | ملاحظة |
|---|---|---|---|
| `name` | String (255) | نعم | اسم المنتج |
| `price` | Float | نعم | السعر الحالي بالدينار |
| `description` | String (1000) | لا | وصف المنتج |
| `category` | String (100) | نعم | اسم القسم |
| `image_url` | String (1000) | لا | رابط خارجي أو `appwrite-file:FILE_ID` |
| `stock` | Integer | نعم | الكمية |
| `is_active` | Boolean | نعم | إظهار المنتج |
| `discount` | Float | لا | نسبة الخصم من 0 إلى 99 |

Appwrite ينشئ `$id` و`$createdAt` و`$updatedAt` تلقائياً. لا تنشئها يدوياً.

### جدول categories

الأعمدة المطلوبة:

| Key | Type | Required |
|---|---|---|
| `name` | String (100) | نعم |
| `image_url` | String (1000) | لا |
| `is_active` | Boolean | نعم |
| `sort_order` | Integer | نعم |

### جدول orders

الأعمدة المطلوبة:

| Key | Type | Required |
|---|---|---|
| `customer_name` | String (100) | نعم |
| `phone` | String (30) | نعم |
| `address` | String (500) | نعم |
| `items` | String (10000) | نعم — يخزن JSON نصياً |
| `total` | Float | نعم |
| `status` | String (30) | نعم |
| `notes` | String (1000) | لا |

يعرض الموقع تاريخ الطلب من `$createdAt` التلقائي.

### صلاحيات الجداول

- `products`: Any = Read فقط. حساب المالك المحدد بمعرّف User ID = `6b132d0d00237528fe7b` = Create, Read, Update, Delete.
- `categories`: Any = Read فقط. حساب المالك المحدد نفسه = Create, Read, Update, Delete.
- `orders`: Any = Create فقط. لا تمنح Any صلاحية Read أو Update أو Delete. حساب المالك المحدد نفسه = Create, Read, Update, Delete. Row Security مفعّل كما ضبطناه.

عند اختيار دور المالك، استخدم **User** مع إدخال User ID أعلاه تحديداً؛ لا تستخدم Users (جميع المستخدمين المسجلين).

### Storage bucket: product-images

- Any = Read فقط.
- User (User ID `6b132d0d00237528fe7b`) = Create, Read, Update, Delete.
- اجعل File Security = OFF حتى تطبق صلاحيات الـ Bucket على كل الملفات. إذا أبقيته ON، فيجب إضافة صلاحيات لكل ملف عند الرفع.
- الحجم الأقصى المقترح 5 MB والامتدادات: jpg, jpeg, png, webp.

## 2. متغيرات البيئة

انسخ `.env.example` إلى `.env.local` واملأ معرفات الجداول الثلاثة الفعلية من Appwrite Console. تم إدخال معرّفات الجداول الفعلية التي ظهرت في صور لوحة Appwrite.

```env
VITE_APPWRITE_ENDPOINT=https://fra.cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=6b130997003821ae6f48
VITE_APPWRITE_DATABASE_ID=6b130c250033f8ae2359
VITE_APPWRITE_PRODUCTS_TABLE_ID=6b130c6600023a7cdd96
VITE_APPWRITE_CATEGORIES_TABLE_ID=6b1328c5000eb5adab83
VITE_APPWRITE_ORDERS_TABLE_ID=6b1329a9000e81be330d
VITE_APPWRITE_STORAGE_BUCKET_ID=product-images
VITE_WHATSAPP_NUMBER=218919017929
```

لا تضع API Key أو كلمات مرور في ملفات الواجهة أو متغيرات `VITE_`. إعدادات Endpoint وProject ID ومعرفات قاعدة البيانات والجداول عامة؛ الحماية تعتمد على صلاحيات Appwrite وجلسة المالك.

## 3. التشغيل المحلي

يتطلب Node.js 22 أو أحدث.

```bash
npm install
npm run dev
```

افتح رابط Vite الظاهر في الطرفية، غالباً `http://localhost:5173`.

## 4. النشر على GitHub Pages

1. أنشئ مستودع GitHub جديداً وارفع محتويات هذا المجلد إلى فرع `main`.
2. من `Settings → Pages` اختر `GitHub Actions` كمصدر النشر.
3. من `Settings → Secrets and variables → Actions → Variables` أضف المتغيرات التالية بنفس قيم `.env.local`:
   - `VITE_APPWRITE_ENDPOINT`
   - `VITE_APPWRITE_PROJECT_ID`
   - `VITE_APPWRITE_DATABASE_ID`
   - `VITE_APPWRITE_PRODUCTS_TABLE_ID`
   - `VITE_APPWRITE_CATEGORIES_TABLE_ID`
   - `VITE_APPWRITE_ORDERS_TABLE_ID`
   - `VITE_APPWRITE_STORAGE_BUCKET_ID`
   - `VITE_WHATSAPP_NUMBER`
4. ادفع التعديلات إلى `main` وانتظر نجاح GitHub Actions.
5. أضف Hostname الخاص بـ GitHub Pages إلى Web platform في Appwrite.

## ملاحظات

- العملة: الدينار الليبي (د.ل).
- الطلبات تُحفظ في TablesDB ثم تُفتح رسالة واتساب جاهزة للتأكيد.
- لا يوجد دفع إلكتروني في هذه النسخة.
- لوحة المالك من المسار `/#/admin`.
- لا ترفع ملف `.env.local` إلى GitHub؛ هو مستثنى في `.gitignore`.
