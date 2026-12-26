import { NextResponse } from "next/server";
import { publishStandings } from "@/lib/standings-publish";

/**
 * نشر جدول الترتيب من النتايج المحفوظة في سانيتی.
 *
 *   GET /api/standings/publish?competition=egypt[&publish=1][&minMatches=90][&clear=1]
 *
 * الحساب والنشر في lib/standings-publish.ts، والمسار ده غلاف رفيع حواليه.
 * المزامنة اليومية بتنده نفس الدالة مباشرة بعد ما تكتب نتايج جديدة.
 */

export const maxDuration = 60;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const competition = url.searchParams.get("competition") ?? "egypt";
  const minMatchesRaw = Number(url.searchParams.get("minMatches") ?? "");
  const result = await publishStandings({
    competition,
    publish: url.searchParams.get("publish") === "1",
    clear: url.searchParams.get("clear") === "1",
    ...(Number.isFinite(minMatchesRaw) && minMatchesRaw > 0 ? { minMatches: minMatchesRaw } : {}),
  });

  return NextResponse.json(result.body, { status: result.status });
}
