import type { ReactElement, SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

const base = (p: P): P => ({
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  ...p,
});

export const HomeIcon = (p: P) => (
  <svg {...base(p)}><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" /></svg>
);
export const SearchIcon = (p: P) => (
  <svg {...base(p)}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);
export const ChevronLeft = (p: P) => (
  <svg {...base(p)}><path d="m15 6-6 6 6 6" /></svg>
);
export const ChevronRight = (p: P) => (
  <svg {...base(p)}><path d="m9 6 6 6-6 6" /></svg>
);
export const BoltIcon = (p: P) => (
  <svg {...base(p)}><path d="M13 3 5 14h6l-1 7 8-11h-6z" /></svg>
);
export const PlayIcon = (p: P) => (
  <svg {...base(p)}><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
);
export const CalendarIcon = (p: P) => (
  <svg {...base(p)}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
);
export const MailIcon = (p: P) => (
  <svg {...base(p)}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
);
export const ArrowUpIcon = (p: P) => (
  <svg {...base(p)}><path d="M12 19V5M5 12l7-7 7 7" /></svg>
);
export const BallIcon = (p: P) => (
  <svg {...base(p)}><circle cx="12" cy="12" r="9" /><path d="m12 7 4 3-1.5 4.5h-5L8 10z" /><path d="M12 3v4M21 10l-5 0M3 10h5M7 20l2.5-5.5M17 20l-2.5-5.5" /></svg>
);
export const TrophyIcon = (p: P) => (
  <svg {...base(p)}><path d="M8 4h8v5a4 4 0 0 1-8 0z" /><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M10 17h4" /></svg>
);

/* أيقونات السوشيال: أشكال مبسطة */
/* أيقونات السوشيال بعلامتها الحقيقية: مسار ممتلئ، والفراغ (زي حرف f أو زلومة التشغيل) مقطوع من نفس المسار. */
const brand = (p: P): P => ({ viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true, ...p });

export const YoutubeIcon = (p: P) => (
  <svg {...brand(p)}><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" /></svg>
);
export const FacebookIcon = (p: P) => (
  <svg {...brand(p)}><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>
);
export const XIcon = (p: P) => (
  <svg {...base(p)}><path d="M4 4l16 16M20 4 4 20" /></svg>
);
export const InstagramIcon = (p: P) => (
  <svg {...base(p)}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" /></svg>
);
export const TiktokIcon = (p: P) => (
  <svg {...base(p)}><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" /><path d="M14 3c.5 2.5 2.5 4.5 5 4.5" /></svg>
);

/** ربط اسم الحساب في SITE.social بالأيقونة بتاعته. */
export const socialIconByLabel: Record<string, (p: P) => ReactElement> = {
  "فيسبوك": FacebookIcon,
  "يوتيوب": YoutubeIcon,
  "إكس": XIcon,
  "إنستجرام": InstagramIcon,
  "تيك توك": TiktokIcon,
};

export const socials = [
  { name: "يوتيوب", Icon: YoutubeIcon },
  { name: "فيسبوك", Icon: FacebookIcon },
  { name: "إكس", Icon: XIcon },
  { name: "إنستجرام", Icon: InstagramIcon },
  { name: "تيك توك", Icon: TiktokIcon },
];
export const MenuIcon = (p: P) => (
  <svg {...base(p)}><path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h16" /></svg>
);
export const CloseIcon = (p: P) => (
  <svg {...base(p)}><path d="M6 6l12 12" /><path d="M18 6 6 18" /></svg>
);
