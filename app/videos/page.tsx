import type { Metadata } from "next";
import { ContentPage } from "@/components/ContentPage";

export const metadata: Metadata = { title: "الفيديوهات | المدرج", description: "فيديوهات ومقاطع رياضية من المدرج." };

export default function VideosPage() {
  return <ContentPage title="الفيديوهات" active="/videos">
    <p>مافيش فيديوهات منشورة حاليًا.</p>
    <p>هتظهر هنا لما يتوفر محتوى فيديو واضح المصدر.</p>
  </ContentPage>;
}
