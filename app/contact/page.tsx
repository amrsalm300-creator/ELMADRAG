import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ContentPage } from "@/components/ContentPage";

export const metadata: Metadata = pageMetadata({ title: "التواصل | المدرج", description: "قنوات التواصل الرسمية لموقع المدرج.", path: "/contact" });

export default function ContactPage() {
  return (
    <ContentPage title="التواصل" active="/contact">
      <p>قناة التواصل الرسمية لم تُعتمد بعد. لن نضع بريدًا أو حسابًا غير موثّق.</p>
      <p>ستُضاف بيانات التواصل هنا بعد اعتمادها من صاحب الموقع.</p>
    </ContentPage>
  );
}
