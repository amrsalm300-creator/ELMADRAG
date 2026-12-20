import { redirect } from "next/navigation";

/** الانتقالات بقت جوه أخبار الكرة، فالرابط القديم بيودّي على المقالات. */
export default function TransfersPage() {
  redirect("/articles");
}
