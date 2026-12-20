import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ContentPage } from "@/components/ContentPage";

export const metadata: Metadata = pageMetadata({ title: "من نحن | المدرج", description: "عن موقع المدرج وما يقدمه لمتابعي الرياضة.", path: "/about" });

export default function AboutPage() {
  return (
    <ContentPage title="من نحن" active="/about">
      <p>المدرج موقع رياضي عربي لمتابعة الأخبار ومواعيد المباريات والنتائج والمقالات التحليلية.</p>
      <p>نرتب المحتوى حول ما يحتاجه المشجع: خبر واضح، موعد بتوقيت القاهرة، وسياق يساعد على متابعة المباراة.</p>
      <p>تغطية الرياضات الأخرى وصفحات البطولات والجداول تُضاف على مراحل، ولا نعرض أرقامًا غير متاحة من مصدر يمكن التحقق منه.</p>
    </ContentPage>
  );
}
