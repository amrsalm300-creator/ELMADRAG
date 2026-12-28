import { PostsPager } from "@/components/PostsPager";
import { listingMeta, PAGE_SIZE, POST_POOL } from "@/lib/listings";
import { getLatestPosts } from "@/sanity/lib/fetch";
import { filterByKind, type KindFilter } from "@/lib/taxonomy";

/** المقالات بتتفلتر بالتصنيف في الكود (علشان المقالات القديمة تتصنف بنفس الطريقة في كل مكان). */
export async function KindArticles({ filter, page: pageParam, basePath, empty }: { filter: KindFilter; page?: string; basePath: string; empty: string }) {
  const posts = filterByKind(await getLatestPosts(POST_POOL), filter);
  // نفس الحساب اللي في generateMetadata: عدد الصفحات وقرار الفهرسة من مكان واحد.
  const listing = listingMeta({ basePath, pageParam, count: posts.length });
  const format = new Intl.NumberFormat("ar-EG");
  return (
    <>
      <p className="text-xs text-ink-muted">{format.format(posts.length)} مقال منشور · صفحة {format.format(listing.page)} من {format.format(listing.pageCount)}</p>
      <PostsPager posts={posts.slice((listing.page - 1) * PAGE_SIZE, listing.page * PAGE_SIZE)} page={listing.page} pageCount={listing.pageCount} basePath={basePath} empty={empty} />
    </>
  );
}
