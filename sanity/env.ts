// إعدادات مشروع Sanity. القيم دي بتيجي من ملف .env.local (شوف .env.example).
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2026-12-01";

/** لو لسه ما اتعملش مشروع على Sanity، الموقع يشتغل عادي من غير مقالات. */
export const isSanityConfigured = projectId.length > 0;
