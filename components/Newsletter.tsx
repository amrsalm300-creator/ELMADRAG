"use client";

import { useState } from "react";
import { MailIcon } from "./Icons";

export function Newsletter() {
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  return (
    <section className="stadium-glow border-y border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-8 md:flex-row md:justify-between">
        <div className="flex items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-lime text-on-lime">
            <MailIcon className="size-9" />
          </span>
          <div>
            <h2 className="font-display text-3xl leading-tight">اشترك في نشرتنا البريدية</h2>
            <p className="text-ink-muted">ليصلك كل جديد في عالم كرة القدم</p>
          </div>
        </div>

        {done ? (
          <p className="font-bold text-lime" role="status">
            تمام، هيوصلك كل جديد على إيميلك.
          </p>
        ) : (
          <form
            noValidate
            className="w-full max-w-md"
            onSubmit={(e) => {
              e.preventDefault();
              const email = new FormData(e.currentTarget).get("email")?.toString().trim() ?? "";
              if (!/^\S+@\S+\.\S+$/.test(email)) {
                setError("اكتب إيميل صحيح الأول");
                return;
              }
              // لسه مفيش خدمة نشرة بريدية متوصلة
              setDone(true);
            }}
          >
            <div className="flex overflow-hidden rounded-lg border border-line bg-ink">
              <label htmlFor="newsletter-email" className="sr-only">
                بريدك الإلكتروني
              </label>
              <input
                id="newsletter-email"
                name="email"
                type="email"
                placeholder="أدخل بريدك الإلكتروني"
                onChange={() => error && setError("")}
                aria-invalid={!!error}
                aria-describedby={error ? "newsletter-error" : undefined}
                className="min-w-0 flex-1 bg-transparent px-4 py-3 text-surface placeholder:text-surface/50 focus:outline-none"
              />
              <button type="submit" className="bg-lime px-6 font-bold text-on-lime hover:bg-lime-strong">
                اشترك الآن
              </button>
            </div>
            {error && (
              <p id="newsletter-error" className="mt-2 text-sm text-live">
                {error}
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
