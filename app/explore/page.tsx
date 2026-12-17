import { Suspense } from "react";
import { ExploreClient } from "@/components/ExploreClient";
import { SEED_ARTICLES } from "@/lib/seed-data";

export const metadata = {
  title: "Explore Archive",
  description:
    "Browse articles by Theme, Period, Prime Minister, Monarch, and Collection.",
};

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="max-w-[1240px] mx-auto p-10">Loading archive...</div>}>
      <ExploreClient initialArticles={SEED_ARTICLES} />
    </Suspense>
  );
}
