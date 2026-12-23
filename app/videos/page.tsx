import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ContentPage } from "@/components/ContentPage";

export const metadata: Metadata = pageMetadata({ title: "الفيديوهات | المدرج", description: "فيديوهات ومقاطع رياضية من المدرج.", path: "/videos", noindex: true });

export default function VideosPage() {
  return <ContentPage title="الفيديوهات" active="/videos">
    <p>مافيش فيديوهات منشورة حاليًا.</p>
    <p>هتظهر هنا لما يتوفر محتوى فيديو واضح المصدر.</p>
  </ContentPage>;
}
