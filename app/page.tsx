import { Suspense } from "react";
import { HomeClientShell } from "@/components/HomeClientShell";
import { SEED_ARTICLES } from "@/lib/seed-data";

export default function HomePage() {
  return (
    <Suspense fallback={<div className="max-w-[1240px] mx-auto p-10">Loading archive...</div>}>
      <HomeClientShell initialArticles={SEED_ARTICLES} />
    </Suspense>
  );
}
