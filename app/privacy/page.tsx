import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { ContentPage } from "@/components/ContentPage";

export const metadata: Metadata = pageMetadata({ title: "سياسة الخصوصية | المدرج", description: "معلومات عن البيانات في النسخة الحالية من موقع المدرج.", path: "/privacy" });

export default function PrivacyPage() {
  return (
    <ContentPage title="سياسة الخصوصية" active="/privacy">
      <p>آخر تحديث: 19 ديسمبر 2026.</p>
      <h2 className="pt-2 font-display text-xl text-ink">النشرة البريدية</h2>
      <p>النشرة البريدية غير مفعّلة في النسخة الحالية. النموذج الظاهر لا يرسل عنوان البريد ولا يخزنه. لا تُدخل بريدك فيه إلى أن تُعلن الصفحة عن تفعيل الخدمة.</p>
      <h2 className="pt-2 font-display text-xl text-ink">بيانات الموقع</h2>
      <p>لا يتطلب تصفح الصفحات إنشاء حساب. قد تعالج خدمات الاستضافة وتقديم المحتوى بيانات تقنية لازمة لعرض الصفحات. لا تحدد هذه الصفحة مدة الاحتفاظ لدى تلك الخدمات.</p>
      <p>لا تتضمن النسخة الحالية أدوات تحليلات أو إعلانات مضافة من الموقع. إذا تغيّر ذلك، يجب تحديث هذه الصفحة قبل تفعيلها.</p>
      <p>وسيلة التواصل الخاصة بطلبات الخصوصية لم تُعتمد بعد، لذلك لم نضع عنوان بريد أو حسابًا غير موثّق.</p>
    </ContentPage>
  );
}
