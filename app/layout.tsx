import type { Metadata } from "next";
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      data-theme="night"
      className={`${cairo.variable} ${lalezar.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
