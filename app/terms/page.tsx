import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ContentPage } from "@/components/ContentPage";

export const metadata: Metadata = pageMetadata({ title: "شروط الاستخدام | المدرج", description: "ملاحظات استخدام محتوى ومواعيد موقع المدرج.", path: "/terms" });

export default function TermsPage() {
  return (
    <ContentPage title="شروط الاستخدام" active="/terms">
      <p>يعرض المدرج أخبارًا ومواعيد ونتائج ومقالات رياضية للاطلاع العام.</p>
      <p>قد تتغير مواعيد المباريات أو نتائجها بعد نشرها. راجع الجهة المنظمة أو مصدر المباراة قبل الاعتماد على الموعد.</p>
      <p>أي تقييم أو تحليل يعرضه الموقع يجب أن يوضح بياناته ومصدره عند توفرهما. لا تُعرض الأرقام التي لم نتحقق من مصدرها.</p>
      <p>الروابط الخارجية مرجعية، وكل موقع مسؤول عن محتواه وشروطه.</p>
    </ContentPage>
  );
}
