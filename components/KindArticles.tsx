import { PostsPager, pageFromParam } from "@/components/PostsPager";
import { getLatestPosts } from "@/sanity/lib/fetch";
import { filterByKind, type KindFilter } from "@/lib/taxonomy";

const PAGE_SIZE = 24;
/** المقالات بتتفلتر بالتصنيف في الكود (علشان المقالات القديمة تتصنف بنفس الطريقة في كل مكان). */
const POOL = 1000;

/** قائمة مقالات تصنيف واحد بصفحات. basePath لازم يكون فيه نفس الفلتر علشان روابط الصفحات تفضل عليه. */
export async function KindArticles({ filter, page: pageParam, basePath, empty }: { filter: KindFilter; page?: string; basePath: string; empty: string }) {
  const posts = filterByKind(await getLatestPosts(POOL), filter);
  const pageCount = Math.max(1, Math.ceil(posts.length / PAGE_SIZE));
  const page = pageFromParam(pageParam, pageCount);
  const format = new Intl.NumberFormat("ar-EG");
  return (
    <>
      <p className="text-xs text-ink-muted">{format.format(posts.length)} مقال منشور · صفحة {format.format(page)} من {format.format(pageCount)}</p>
      <PostsPager posts={posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)} page={page} pageCount={pageCount} basePath={basePath} empty={empty} />
    </>
  );
}
