"use client";

import dynamic from "next/dynamic";

/*
 * لوحة Sanity أداة كتابة، مش صفحة عامة: مفيش داعي إن السيرفر يرندرها،
 * ولا إن حزمة السيرفر تشيل مكتبات Sanity. بتتحمّل في المتصفح بعد ما الصفحة تفتح.
 * الرابط زي ما هو (/studio) والشكل زي ما هو بعد التحميل.
 */
const StudioMount = dynamic(() => import("./StudioMount"), {
  ssr: false,
  loading: () => (
    <main className="mx-auto max-w-xl p-8">
      <p className="text-muted">بيتم تحميل لوحة التحكم…</p>
    </main>
  ),
});

export default function StudioClient() {
  return <StudioMount />;
}
