# المدرج · elmadrag

موقع كورة بيتكلم من مكان المشجع. **من قلب المدرج.**

مبني بـ Next.js (App Router) وTailwind CSS v4.

## التشغيل

```bash
npm install
npm run dev
```

بعدها افتح http://localhost:3000

## الهوية: «ليلة الماتش»

- **الألوان:** متعرّفة كمتغيرات CSS في `app/globals.css`. فيه وضعين: الليلي (`data-theme="night"`) وده الأساسي، والنهاري (`data-theme="day"`). وكلها متاحة في Tailwind، زي `bg-surface` و`text-ink` و`bg-floodlight` و`text-on-floodlight` و`text-pitch` و`bg-live`.
- **الخطوط:** Lalezar للعناوين والنتايج (`font-display`)، وCairo لباقي النصوص (`font-sans`)، والاتنين بيتحمّلوا بـ `next/font` في `app/layout.tsx`.
- **الشعار:** `components/Logo.tsx` (العلامة والشعار الكامل)، وملفات SVG في `public/brand/`، وأيقونة الموقع في `app/icon.svg`.
- **كارت الماتش:** `components/MatchCard.tsx`، وبيدعم ٣ حالات: مباشر، انتهى، لم يبدأ.

الصفحة كلها `dir="rtl"`، فاستخدم الخصائص المنطقية (`ms-` / `me-` / `ps-` / `pe-`) بدل left وright.
