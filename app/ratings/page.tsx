import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { RatingBoard, RatingMethodology } from "@/components/PlayerRating";
import { SectionTitle } from "@/components/ui";
import { excludedCount, ratings } from "@/lib/ratings/dataset";
import { RATING } from "@/lib/ratings/score";

export const metadata: Metadata = { title: "تقييم المدرج للمهاجمين | المدرج" };

export default function RatingsPage() {
  return (
    <>
      <SiteHeader active="/ratings" />
      <main className="mx-auto w-full max-w-4xl flex-1 space-y-4 px-4 pb-10">
        <SectionTitle>تقييم المدرج للمهاجمين</SectionTitle>
        <p className="text-sm leading-7 text-ink-muted">
          سكور من 0 لـ 100 لكل مهاجم في {RATING.leagueAr} موسم {RATING.season}، محسوب من أرقامه هو، وكل بند
          داخل الحساب ظاهر تحت اسم اللاعب. {ratings.length} مهاجم عدّوا حد الـ {RATING.minMinutes} دقيقة،
          و{excludedCount} لسه ما وصلوش الحد فمش داخلين المقارنة.
        </p>
        <RatingMethodology />
        <RatingBoard players={ratings} />
        <p className="pt-2 text-xs leading-6 text-ink-muted">
          البيانات: FBref · أوبتا. التقييم: المدرج. ده بايلوت على مركز واحد ودوري واحد. لما نوسّعه، هيدخل كل مركز لوحده بمقارنة بين لاعبيه هو، ونفس
          البنود هتفضل ظاهرة للقاريء.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
