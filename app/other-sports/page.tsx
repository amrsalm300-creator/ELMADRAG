import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ContentPage } from "@/components/ContentPage";
import { otherSports } from "@/lib/sample-data";
import { getLatestPosts, getSportsCompetitions } from "@/sanity/lib/fetch";

export const metadata: Metadata = { title: "رياضات أخرى | المدرج", description: "أخبار ومقالات وصفحات بطولات الرياضات الأخرى." };

async function OtherSportsContents() {
  const [posts, competitions] = await Promise.all([getLatestPosts(100), getSportsCompetitions()]);
  return <div className="space-y-4">
    <p>تغطية الرياضات الأخرى في مكان واحد. كل رياضة لها صفحة للمقالات، وصفحات البطولات وجداول الترتيب عند نشر بيانات موثقة.</p>
    <div className="grid gap-3 sm:grid-cols-2">
      {otherSports.map((sport) => {
        const articleCount = posts.filter((post) => post.category?.slug === sport.slug).length;
        const sportCompetitions = competitions.filter((competition) => competition.sportSlug === sport.slug);
        return <section key={sport.slug} className="rounded-xl border border-line bg-surface-raised p-4">
          <h2 className="font-display text-xl text-lime"><Link href={`/other-sports/${sport.slug}`} className="hover:underline">{sport.label}</Link></h2>
          <p className="mt-2 text-sm text-ink-muted">{articleCount ? `${articleCount} مقال منشور` : "لا توجد مقالات منشورة حاليًا"}</p>
          {sportCompetitions.length ? <ul className="mt-3 space-y-2 text-sm">{sportCompetitions.map((competition) => <li key={competition._id}><Link className="font-bold text-ink hover:text-lime" href={`/other-sports/${sport.slug}/${competition.slug}`}>{competition.title}</Link></li>)}</ul> : <p className="mt-2 text-xs text-ink-muted">لا توجد جداول بطولات منشورة بعد.</p>}
        </section>;
      })}
    </div>
  </div>;
}

export default function OtherSportsPage() {
  return <ContentPage title="ألعاب أخرى" active="/other-sports">
    <Suspense fallback={<p className="rounded-xl border border-line bg-surface-raised p-5">بنحمّل الأقسام والبطولات...</p>}><OtherSportsContents /></Suspense>
  </ContentPage>;
}
