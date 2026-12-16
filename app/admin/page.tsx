import { AdminCmsClient } from "@/components/AdminCmsClient";
import { getAllArticles, getSubscribers } from "@/lib/articles-store";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin CMS",
  description: "Manage, feature, tag, and publish articles.",
};

export default async function AdminPage() {
  const [articles, subscribers] = await Promise.all([
    getAllArticles({ includeDrafts: true }),
    getSubscribers(),
  ]);

  return (
    <AdminCmsClient
      initialArticles={articles}
      initialSubscribers={subscribers}
    />
  );
}
