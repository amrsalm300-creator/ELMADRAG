import { MailIcon } from "./Icons";

export function Newsletter() {
  return (
    <section className="stadium-glow border-y border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-8 text-center md:flex-row md:justify-between md:text-start">
        <div className="flex items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-lime text-on-lime"><MailIcon className="size-9" /></span>
          <div>
            <h2 className="font-display text-3xl leading-tight">نشرة المدرج</h2>
            <p className="text-ink-muted">خدمة النشرة البريدية قيد الإعداد، ولا يوجد اشتراك متاح الآن.</p>
          </div>
        </div>
        <p className="max-w-md text-sm text-ink-muted">لا تدخل بريدك الإلكتروني هنا. النموذج غير مفعّل ولا يرسل أو يخزن أي عنوان.</p>
      </div>
    </section>
  );
}
