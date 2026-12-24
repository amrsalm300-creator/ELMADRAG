import type { Metadata } from "next";
import Script from "next/script";
import { Cairo, Lalezar } from "next/font/google";
import "./globals.css";
import { DEFAULT_OG_IMAGE, SITE_URL } from "@/lib/site";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  display: "swap",
});

const lalezar = Lalezar({
  variable: "--font-lalezar",
  weight: "400",
  subsets: ["arabic", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "المدرج | من قلب المدرج",
  description: "أخبار الكورة ونتايج الماتشات والتحليلات، من مكان المشجع.",
};

/**
 * جوجل أناليتكس ٤ بيشتغل في الإنتاج بس: VERCEL_ENV بيبقى "production" على الدومين الرسمي،
 * و"preview" أو "development" في أي مكان تاني، فمفيش زيارات من البيلدات التجريبية أو المحلية.
 */
const GA_MEASUREMENT_ID = "G-WE3NNWTQBX";
const analyticsEnabled = process.env.VERCEL_ENV === "production";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      data-theme="night"
      className={`${cairo.variable} ${lalezar.variable} h-full antialiased`}
    >
      <head>
        {/* الـfeed بيظهر في <head> علشان قارئات الـRSS وGoogle Discover يلاقوه. */}
        <link rel="alternate" type="application/rss+xml" title="المدرج" href="/rss.xml" />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        {children}
        {analyticsEnabled && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-config" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', '${GA_MEASUREMENT_ID}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
