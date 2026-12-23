import type { PortableTextBlock } from "next-sanity";

/*
 * قسم «المصادر» آخر المقال بيتكتب في Sanity كسطور نص فيها «اسم المصدر، وصف: https://...».
 * بدل ما الرابط الخام الطويل يظهر، بنعرض اسم المصدر ووصفه ورابط مختصر باسم الموقع.
 */

type Span = { _type?: string; text?: string };
type Block = PortableTextBlock & { style?: string; children?: Span[] };

const URL_RE = /https?:\/\/[^\s<>"'،]+/gu;

export function blockText(block: Block) {
  return (block.children ?? []).map((child) => child.text ?? "").join("").trim();
}

/** بيفصل جسم المقال عن قسم المصادر (أول عنوان اسمه «المصادر» أو «المصدر» وكل اللي بعده). */
export function splitSources(body: PortableTextBlock[] = []) {
  const index = body.findIndex((block) => {
    const b = block as Block;
    return b._type === "block" && (b.style === "h2" || b.style === "h3") && /^(المصادر|المصدر|مصادر)\s*:?$/u.test(blockText(b));
  });
  if (index === -1) return { content: body, sources: [] as SourceItem[] };
  const sources = body.slice(index + 1).flatMap((block) => {
    const b = block as Block;
    if (b._type !== "block") return [];
    const text = blockText(b);
    return text ? [parseSource(text)] : [];
  });
  return { content: body.slice(0, index), sources };
}

export type SourceItem = { label: string; url?: string; host?: string };

function parseSource(text: string): SourceItem {
  const urls = text.match(URL_RE) ?? [];
  const url = urls.at(-1)?.replace(/[).،,.]+$/u, "");
  const label = text.replace(URL_RE, "").replace(/[\s:：\-–]+$/u, "").trim() || undefined;
  let host: string | undefined;
  if (url) {
    try {
      host = new URL(url).hostname.replace(/^www\./u, "");
    } catch {
      host = undefined;
    }
  }
  return { label: label ?? host ?? text, url, host };
}

export function ArticleSources({ sources }: { sources: SourceItem[] }) {
  if (!sources.length) return null;
  return (
    <section aria-labelledby="article-sources" className="mt-10 rounded-xl border border-line bg-surface-raised p-4 md:p-5">
      <h2 id="article-sources" className="font-display text-2xl text-lime">المصادر</h2>
      <ol className="mt-3 space-y-2 text-base leading-7">
        {sources.map((source, index) => (
          <li key={`${index}-${source.url ?? source.label}`} className="flex gap-3">
            <span aria-hidden="true" className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-surface text-xs font-bold text-lime">
              {new Intl.NumberFormat("ar-EG").format(index + 1)}
            </span>
            <span className="min-w-0">
              {source.url ? (
                <a href={source.url} target="_blank" rel="noopener noreferrer nofollow" className="font-semibold text-ink hover:text-lime">
                  {source.label}
                </a>
              ) : (
                <span className="font-semibold text-ink">{source.label}</span>
              )}
              {source.host && <span dir="ltr" className="ms-2 inline-block rounded bg-surface px-1.5 text-xs text-ink-muted">{source.host}</span>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
