import { Suspense } from "react";
import { ExploreClient } from "@/components/ExploreClient";
import { SEED_ARTICLES } from "@/lib/seed-data";

export const metadata = {
  title: "Browse Archive",
  description:
    "Explore articles by Theme, Period, People, Places, and Things.",
};

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="max-w-[1152px] mx-auto p-10">Loading archive...</div>}>
      <ExploreClient initialArticles={SEED_ARTICLES} />
    </Suspense>
  );
}
