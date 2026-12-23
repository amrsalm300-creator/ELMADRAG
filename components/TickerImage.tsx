"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";

/** لو الصورة فشلت في التحميل بنرجع لخلفية الملعب بدل أيقونة الصورة المكسورة والنص البديل. */
export function TickerImage({ src, alt, fallback }: { src: string; alt: string; fallback: ReactNode }) {
  const [failed, setFailed] = useState(false);
  if (failed) return fallback;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="288px"
      onError={() => setFailed(true)}
      className="object-cover transition-transform duration-500 group-hover:scale-105"
    />
  );
}
