import { NextResponse, type NextRequest } from "next/server";
import { routeExists } from "@/lib/route-exists";

/*
 * بيرجّع 404 حقيقي للروابط الغلط (مقال أو لاعب أو فريق أو مباراة مش موجودين).
 * من غير ده الصفحة بتبدأ تتبعت بحالة 200 قبل ما نعرف إن المحتوى مش موجود.
 */
export async function proxy(request: NextRequest) {
  if (await routeExists(request.nextUrl.pathname)) return NextResponse.next();
  // مسار مالوش صفحة، فـ Next بيعرض app/not-found.tsx بحالة 404.
  return NextResponse.rewrite(new URL("/404", request.url), { status: 404 });
}

export const config = {
  matcher: ["/articles/:slug", "/players/:slug", "/teams/:slug", "/matches/:slug", "/matches/:slug/preview", "/category/:slug", "/leagues/:slug"],
};
