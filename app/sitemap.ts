
import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase-server";

const SITE_URL = "https://prateekpanigrahi.cv";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];

  const { data: blogs, error } = await supabase
    .from("portfolio_content")
    .select("id, updated_at")
    .like("id", "blog:%")
    .eq("is_published", true);

  if (error || !blogs) {
    return staticPages;
  }

  const blogPages: MetadataRoute.Sitemap = blogs.map((blog) => ({
    url: `${SITE_URL}/blog/${encodeURIComponent(
      blog.id.replace("blog:", "")
    )}`,
    lastModified: blog.updated_at
      ? new Date(blog.updated_at)
      : new Date(),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticPages, ...blogPages];
}
