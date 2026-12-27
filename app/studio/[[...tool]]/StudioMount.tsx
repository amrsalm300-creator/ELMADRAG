"use client";

/*
 * اللوحة نفسها. الملف ده بيتحمّل في المتصفح بس (شوف StudioClient.tsx)،
 * علشان حزمة السيرفر تفضل صغيرة ومتسحبش معاها مكتبات Sanity كلها.
 */
import { NextStudio } from "next-sanity/studio";
import config from "../../../sanity.config";

export default function StudioMount() {
  return <NextStudio config={config} />;
}
