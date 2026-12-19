import type { Metadata } from "next";
import { ContentPage } from "@/components/ContentPage";

export const metadata: Metadata = { title: "الانتقالات | المدرج", description: "آخر أخبار انتقالات اللاعبين والأندية." };

export default function TransfersPage() {
  return <ContentPage title="الانتقالات" active="/transfers">
    <p>مافيش أخبار انتقالات منشورة هنا حاليًا.</p>
    <p>هتظهر الأخبار لما تتنشر في قسمها، من غير أسماء أو صفقات غير مؤكدة.</p>
  </ContentPage>;
}
