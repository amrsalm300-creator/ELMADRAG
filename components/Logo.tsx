import Image from "next/image";
import logo from "@/public/brand/elmadrag-logo.webp";

/**
 * لوجو المدرج الرسمي (فيه الاسم بالعربي والإنجليزي وجملة «صوت الكرة .. نبض المدرج»).
 * الخلفية شفافة، فبيتحط على أي خلفية كحلي.
 */
export function Logo({ size = "md", priority = false }: { size?: "md" | "lg"; priority?: boolean }) {
  return (
    <Image
      src={logo}
      alt="المدرج · ELMADRAG · صوت الكرة .. نبض المدرج"
      // اللوجو بيتحمل فورًا من غير preload، علشان ميزاحمش صورة الهيرو أو المقال (أكبر عنصر في الصفحة).
      loading={priority ? "eager" : undefined}
      sizes={size === "lg" ? "(min-width: 768px) 280px, 200px" : "200px"}
      className={size === "lg" ? "h-auto w-[170px] min-[380px]:w-[200px] md:w-[280px]" : "h-auto w-[200px]"}
    />
  );
}
