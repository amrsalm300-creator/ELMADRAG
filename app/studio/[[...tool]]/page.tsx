import StudioClient from "./StudioClient";
import { isSanityConfigured } from "../../../sanity/env";

import type { Metadata, Viewport } from "next";

/*
 * نفس إعدادات next-sanity/studio للـ viewport، مكتوبة هنا علشان السيرفر ميحتاجش
 * يستورد باكدج اللوحة كلها. اللوحة محتاجة viewport-fit=cover علشان الشق اللي في الموبايل.
 */
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

// لوحة التحكم مش صفحة عامة: مفيش فهرسة، والعنوان ثابت.
export const metadata: Metadata = {
  title: "لوحة التحكم | المدرج",
  robots: { index: false, follow: false },
};

// لوحة التحكم: من هنا بتكتب المقالات وتعمل التصنيفات (على رابط /studio).
export default function StudioPage() {
  if (!isSanityConfigured) return <SetupNotice />;
  return <StudioClient />;
}

/** بتظهر بدل اللوحة لحد ما يتحط الـ Project ID في .env.local */
function SetupNotice() {
  return (
    <main className="mx-auto max-w-xl space-y-4 p-8 leading-relaxed">
      <h1 className="font-display text-3xl text-lime">لوحة التحكم محتاجة تتربط بـ Sanity</h1>
      <ol className="list-decimal space-y-2 ps-6">
        <li>
          اعمل مشروع مجاني على{" "}
          <a href="https://www.sanity.io/manage" className="text-lime underline" target="_blank" rel="noreferrer">
            sanity.io/manage
          </a>{" "}
          وانسخ الـ Project ID.
        </li>
        <li>
          اعمل ملف <code dir="ltr">.env.local</code> جنب <code dir="ltr">package.json</code> وحط فيه:
          <pre dir="ltr" className="mt-2 rounded-lg bg-surface-sunken p-3 text-start text-sm">
            NEXT_PUBLIC_SANITY_PROJECT_ID=xxxxxxxx{"\n"}NEXT_PUBLIC_SANITY_DATASET=production
          </pre>
        </li>
        <li>
          من صفحة المشروع: API ← CORS origins ← ضيف <code dir="ltr">http://localhost:3000</code> وعلّم Allow credentials.
        </li>
        <li>
          اقفل <code dir="ltr">npm run dev</code> وشغّله تاني.
        </li>
      </ol>
    </main>
  );
}
