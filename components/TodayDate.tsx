"use client";

import { useSyncExternalStore } from "react";

const format = new Intl.DateTimeFormat("ar-EG", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const subscribe = () => () => {};

/** تاريخ النهارده. بيتحسب في المتصفح بس، عشان الصفحة تفضل ثابتة وقت البناء. */
export function TodayDate() {
  const text = useSyncExternalStore(
    subscribe,
    () => format.format(new Date()),
    () => "",
  );
  return <span suppressHydrationWarning>{text}</span>;
}
