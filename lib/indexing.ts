import { createSign } from "node:crypto";
import { absoluteUrl } from "@/lib/site";

/*
 * بلاغ محركات البحث إن مقال جديد اتنشر.
 *
 * اللي بيشتغل فعليًا:
 * ١. Google Indexing API — محتاج حساب خدمة (service account) ومفتاحه في متغير بيئة.
 *    من غير المفتاح الخطوة دي بتتخطى وبتتسجل "skipped".
 * ٢. IndexNow — بيغطي Bing وYandex وNaver وSeznam، ومحتاجش أي حساب:
 *    المفتاح اللي تحت عام بطبيعته وبيتقرا من /<key>.txt على الدومين.
 *
 * ملاحظة مهمة: ping الـsitemap القديم بتاع جوجل (google.com/ping?sitemap=)
 * اتشال وبيرجع 404، فمش بنستخدمه. جوجل بيكتشف المقالات من الـnews sitemap
 * والـIndexing API، والاتنين موجودين هنا.
 */

/** مفتاح IndexNow العام. الملف اللي بيتحقق منه هو public/<key>.txt. */
export const INDEXNOW_KEY = "9f543e6d79bb16722db750b70cc291ac";

export const indexNowKeyLocation = () => absoluteUrl(`/${INDEXNOW_KEY}.txt`);

export type PingResult = { target: string; ok: boolean; status: string; detail?: string };

function base64url(value: string | Buffer): string {
  return Buffer.from(value).toString("base64").replace(/\+/gu, "-").replace(/\//gu, "_").replace(/=+$/u, "");
}

type ServiceAccount = { client_email: string; private_key: string };

function serviceAccount(): ServiceAccount | null {
  const raw = process.env.GOOGLE_INDEXING_SERVICE_ACCOUNT
    ?? (process.env.GOOGLE_INDEXING_SERVICE_ACCOUNT_B64
      ? Buffer.from(process.env.GOOGLE_INDEXING_SERVICE_ACCOUNT_B64, "base64").toString("utf8")
      : "");
  if (!raw.trim()) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ServiceAccount>;
    if (!parsed.client_email || !parsed.private_key) return null;
    return { client_email: parsed.client_email, private_key: parsed.private_key };
  } catch {
    return null;
  }
}

/** توكين OAuth من حساب الخدمة بجون JWT موقّع بـRS256 (من غير أي مكتبة خارجية). */
async function googleAccessToken(account: ServiceAccount): Promise<string | null> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = base64url(JSON.stringify({
    iss: account.client_email,
    scope: "https://www.googleapis.com/auth/indexing",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  }));
  const signature = createSign("RSA-SHA256").update(`${header}.${claim}`).sign(account.private_key, "base64url");
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${header}.${claim}.${signature}`,
    }),
    cache: "no-store",
  });
  if (!response.ok) return null;
  const payload = (await response.json()) as { access_token?: string };
  return payload.access_token ?? null;
}

/** بلاغ Google Indexing API. بيرجع skipped لو مفيش مفاتيح متظبطة. */
export async function pingGoogleIndexing(url: string): Promise<PingResult> {
  const account = serviceAccount();
  if (!account) return { target: "google-indexing", ok: false, status: "skipped", detail: "GOOGLE_INDEXING_SERVICE_ACCOUNT مش متظبط" };
  try {
    const token = await googleAccessToken(account);
    if (!token) return { target: "google-indexing", ok: false, status: "auth-failed" };
    const response = await fetch("https://indexing.googleapis.com/v3/urlNotifications:publish", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
      body: JSON.stringify({ url, type: "URL_UPDATED" }),
      cache: "no-store",
    });
    return { target: "google-indexing", ok: response.ok, status: String(response.status), detail: response.ok ? undefined : (await response.text()).slice(0, 300) };
  } catch (error) {
    return { target: "google-indexing", ok: false, status: "error", detail: String(error).slice(0, 300) };
  }
}

/** بلاغ IndexNow (Bing وYandex وغيرهم). مابيحتاجش أي مفاتيح. */
export async function pingIndexNow(urls: string[]): Promise<PingResult> {
  const list = urls.filter(Boolean);
  if (list.length === 0) return { target: "indexnow", ok: false, status: "skipped" };
  try {
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(absoluteUrl("/")).host,
        key: INDEXNOW_KEY,
        keyLocation: indexNowKeyLocation(),
        urlList: list,
      }),
      cache: "no-store",
    });
    return { target: "indexnow", ok: response.ok, status: String(response.status) };
  } catch (error) {
    return { target: "indexnow", ok: false, status: "error", detail: String(error).slice(0, 300) };
  }
}

/** بلاغ واحد للمقال الجديد: جوجل (لو متظبط) + IndexNow. مابيرميش استثناء أبدًا. */
export async function pingPublishedUrl(url: string): Promise<PingResult[]> {
  const results = await Promise.all([pingGoogleIndexing(url), pingIndexNow([url])]);
  const summary = results.map((item) => `${item.target}:${item.status}`).join(" ");
  console.log(`[indexing] ${url} -> ${summary}`);
  return results;
}
