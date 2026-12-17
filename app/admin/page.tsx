import { AdminCmsClient } from "@/components/AdminCmsClient";
import { SEED_ARTICLES } from "@/lib/seed-data";

export const metadata = {
  title: "Admin CMS",
  description: "Manage, feature, tag, and publish articles.",
};

export default function AdminPage() {
  return (
    <AdminCmsClient
      initialArticles={SEED_ARTICLES}
      initialSubscribers={[]}
    />
  );
}
