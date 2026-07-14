# Nova Oud - Laravel Modular Ecommerce

نسخة Laravel Modular معدلة بألوان فاتحة واسم عصري، مع تعطيل شريط Debugbar/Telescope الظاهر أسفل الموقع.

## التشغيل
```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

## بيانات الدخول
- Admin: admin1@glall.local
- Password: password

## الصور
تم تجهيز فولدرات ثابتة للصور:
- `public/uploads/products`
- `public/uploads/categories`
- `public/uploads/banners`

من لوحة التحكم > إدارة المنتجات، يمكنك رفع صورة المنتج مباشرة أو وضع صورة داخل `public/uploads/products` وكتابة مسارها مثل:
`/uploads/products/photo.jpg`

## ملاحظات
- تم تعطيل `DEBUGBAR_ENABLED` و `TELESCOPE_ENABLED` في `.env.example`.
- لو ظهر شريط Laravel Debugbar بسبب ملف `.env` قديم، اجعل:
```env
APP_DEBUG=false
DEBUGBAR_ENABLED=false
TELESCOPE_ENABLED=false
```
