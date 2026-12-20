import type { StructureResolver } from "sanity/structure";

// شكل القائمة الجانبية في اللوحة: المقالات، المقالات حسب التصنيف، والتصنيفات.
export const structure: StructureResolver = (S) =>
  S.list()
    .title("المحتوى")
    .items([
      S.documentTypeListItem("post").title("كل المقالات"),
      S.listItem()
        .title("المقالات حسب التصنيف")
        .child(
          S.documentTypeList("category")
            .title("اختار التصنيف")
            .child((categoryId) =>
              S.documentList()
                .title("المقالات")
                .filter('_type == "post" && category._ref == $categoryId')
                .params({ categoryId })
                .initialValueTemplates([
                  S.initialValueTemplateItem("post-by-category", { categoryId }),
                ]),
            ),
        ),
      S.divider(),
      S.documentTypeListItem("playerRating").title("تقييم اللاعبين"),
      S.divider(),
      S.documentTypeListItem("category").title("التصنيفات"),
    ]);
