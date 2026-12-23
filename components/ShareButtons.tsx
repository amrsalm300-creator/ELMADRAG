"use client";

import { useState } from "react";
import { absoluteUrl } from "@/lib/site";

/** أزرار مشاركة المقال. روابط عادية (من غير سكريبتات خارجية)، فمفيش تتبع ولا تحميل زيادة. */
export function ShareButtons({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false);
  const url = absoluteUrl(path);
  const text = encodeURIComponent(title);
  const link = encodeURIComponent(url);
  const targets = [
    { label: "واتساب", href: `https://wa.me/?text=${text}%20${link}`, className: "hover:border-[#25D366] hover:text-[#25D366]", icon: <WhatsappIcon /> },
    { label: "فيسبوك", href: `https://www.facebook.com/sharer/sharer.php?u=${link}`, className: "hover:border-[#1877F2] hover:text-[#1877F2]", icon: <FacebookShareIcon /> },
    { label: "X", href: `https://x.com/intent/post?text=${text}&url=${link}`, className: "hover:border-ink hover:text-ink", icon: <XShareIcon /> },
    { label: "تليجرام", href: `https://t.me/share/url?url=${link}&text=${text}`, className: "hover:border-[#229ED9] hover:text-[#229ED9]", icon: <TelegramIcon /> },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section aria-label="شارك المقال" className="mt-8 flex flex-wrap items-center gap-2 border-t border-line pt-5">
      <span className="me-1 text-sm font-bold text-ink-muted">شارك المقال:</span>
      {targets.map((target) => (
        <a
          key={target.label}
          href={target.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`شارك على ${target.label}`}
          className={`grid size-11 place-items-center rounded-lg border border-line text-ink-muted transition-colors ${target.className}`}
        >
          {target.icon}
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        className="h-11 rounded-lg border border-line px-3 text-sm font-bold text-ink-muted transition-colors hover:border-lime hover:text-lime"
      >
        <span aria-live="polite">{copied ? "اتنسخ ✓" : "انسخ الرابط"}</span>
      </button>
    </section>
  );
}

const svg = { viewBox: "0 0 24 24", width: 20, height: 20, fill: "currentColor", "aria-hidden": true } as const;

function WhatsappIcon() {
  return <svg {...svg}><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2 5 5 0 0 0 1 2.7 11.5 11.5 0 0 0 4.4 3.9c1.6.7 2.3.7 3.1.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z" /></svg>;
}

function FacebookShareIcon() {
  return <svg {...svg}><path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4a20 20 0 0 0-2.2-.1c-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21Z" /></svg>;
}

function XShareIcon() {
  return <svg {...svg}><path d="M17.7 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8Zm-1.1 16.2h1.7L7.5 4.7H5.7Z" /></svg>;
}

function TelegramIcon() {
  return <svg {...svg}><path d="M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.7.8l-4.8-3.6-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.4-.1-.6-.6-.2l-11 6.9-4.7-1.5c-1-.3-1-1 .2-1.5L20.6 3c.8-.3 1.5.2 1.3 1.3Z" /></svg>;
}
