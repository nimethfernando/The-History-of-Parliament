import { Suspense } from "react";
import { ExploreClient } from "@/components/ExploreClient";
import { getAllArticles, getTaxonomySummary } from "@/lib/articles-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Explore Archive",
  description:
    "Browse articles by Theme, Period, Prime Minister, Monarch, and Collection.",
};

export default async function ExplorePage() {
  const [taxonomy, articles] = await Promise.all([
    getTaxonomySummary(),
    getAllArticles({ includeDrafts: false }),
  ]);

  return (
    <Suspense fallback={<div className="max-w-[1240px] mx-auto p-10">Loading archive...</div>}>
      <ExploreClient taxonomy={taxonomy} articles={articles} />
    </Suspense>
  );
}
