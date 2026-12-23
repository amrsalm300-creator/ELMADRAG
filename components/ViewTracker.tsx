"use client";

import { useEffect } from "react";

/** بيسجّل مشاهدة للمقال مرة واحدة في الجلسة، فالتحديث المتكرر للصفحة ما يزوّدش العداد. */
export function ViewTracker({ postId }: { postId: string }) {
  useEffect(() => {
    const key = `viewed:${postId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // التخزين مقفول (تصفح خاص مثلًا): نعد عادي.
    }
    fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postId }),
      keepalive: true,
    }).catch(() => {});
  }, [postId]);
  return null;
}
