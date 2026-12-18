# المدرج · elmadrag

موقع كورة بيتكلم من مكان المشجع. **صوت الكرة .. نبض المدرج.**

مبني بـ Next.js (App Router) وTailwind CSS v4.

## التشغيل

```bash
npm install
npm run dev
```

بعدها افتح http://localhost:3000

## الهوية

- **الألوان:** كحلي ليلة الماتش وأخضر ليموني، ومتعرّفة كمتغيرات CSS في `app/globals.css`. كلها متاحة في Tailwind، زي `bg-surface` و`bg-surface-raised` و`text-ink` و`text-ink-muted` و`bg-lime` و`text-on-lime` و`bg-live`.
- **الخطوط:** Lalezar للعناوين والنتايج (`font-display`)، وCairo لباقي النصوص (`font-sans`)، والاتنين بيتحمّلوا بـ `next/font` في `app/layout.tsx`.
- **الشعار:** اللوجو الرسمي في `public/brand/elmadrag-logo.webp` (نسخة مصغّرة للموقع، والأصلي جنبه)، وبيتعرض من `components/Logo.tsx`.

## هيكل الصفحة الرئيسية

| الجزء | الملف |
| --- | --- |
| الهيدر والقائمة | `components/SiteHeader.tsx` |
| سلايدر الأخبار | `components/HeroSlider.tsx` |
| مباريات اليوم، الترتيب، الدوريات، الأخبار، الفيديوهات | `components/HomeSections.tsx` |
| النشرة البريدية | `components/Newsletter.tsx` |
| الفوتر | `components/SiteFooter.tsx` |
| البيانات التجريبية | `lib/sample-data.ts` |

الصور وشعارات الأندية والبطولات لسه أماكن مؤقتة، لحد ما نربط مصدر بيانات حقيقي.

الصفحة كلها `dir="rtl"`، فاستخدم الخصائص المنطقية (`ms-` / `me-` / `ps-` / `pe-`) بدل left وright.
