import Image from "next/image";
import Link from "next/link";
import { urlFor } from "@/sanity/lib/image";
import { classifyPost, kindLabel } from "@/lib/taxonomy";
import type { MostViewedPost } from "@/sanity/lib/fetch";

const number = new Intl.NumberFormat("ar-EG");

/** أكتر المقالات مشاهدة من كل التصنيفات، مرقّمة من ١ لـ ٥. */
export function MostViewed({ items }: { items: MostViewedPost[] }) {
  return (
    <section aria-labelledby="most-viewed-heading" className="rounded-xl border border-line bg-surface-raised p-3 md:p-4">
      <h2 id="most-viewed-heading" className="mb-3 flex items-center gap-2 font-display text-lg text-lime">
        <span aria-hidden="true" className="h-5 w-1.5 rounded-full bg-lime" />
        الأكثر مشاهدة
      </h2>
      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line p-3 text-center text-sm text-ink-muted">أول ما الزوار يقروا المقالات هتظهر الأكثر مشاهدة هنا.</p>
      ) : (
        <ol className="space-y-2">
          {items.map(({ post, count }, index) => (
            <li key={post._id}>
              <Link href={`/articles/${post.slug}`} className="group flex items-center gap-3 rounded-lg p-1 hover:bg-surface">
                <span aria-hidden="true" className="w-5 shrink-0 text-center font-display text-2xl leading-none text-lime">{number.format(index + 1)}</span>
                <span className="relative block aspect-video w-20 shrink-0 overflow-hidden rounded-md bg-surface">
                  {post.mainImage?.asset ? (
                    <Image src={urlFor(post.mainImage).width(240).height(135).url()} alt={post.mainImage.alt ?? ""} fill sizes="80px" className="object-cover" />
                  ) : (
                    <span className="pitch-placeholder flex h-full w-full items-center justify-center">
                      <span aria-hidden="true" className="font-display text-xl leading-none text-white/75">{post.title?.trim().charAt(0) || "م"}</span>
                    </span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-sm font-bold leading-6 group-hover:text-lime">{post.title}</span>
                  <span className="mt-0.5 block text-[10px] text-ink-muted">{kindLabel(classifyPost(post))} · {number.format(count)} مشاهدة</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
