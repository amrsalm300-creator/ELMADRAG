"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function DayStripScroller({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const strip = ref.current;
    if (!strip) return;
    const selected = strip.querySelector<HTMLElement>('[aria-current="page"]');
    if (!selected) return;
    selected.scrollIntoView({ inline: "center", block: "nearest" });
  }, []);

  return <div ref={ref} className="flex gap-1 overflow-x-auto pb-1">{children}</div>;
}
