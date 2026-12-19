import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";

export const metadata: Metadata = { title: "التحليل | المدرج", description: "تحليلات ومقالات رياضية من المدرج." };

export default function AnalysisPage() {
  return <ContentPage title="التحليل" active="/analysis">
    <p>المقالات التحليلية هتظهر هنا بعد تصنيفها. مش هنخلط الخبر بالتحليل.</p>
    <Link className="font-bold text-lime hover:underline" href="/articles">تصفح كل المقالات</Link>
  </ContentPage>;
}
