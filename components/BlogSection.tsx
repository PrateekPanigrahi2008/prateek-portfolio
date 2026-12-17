
import { createClient } from "@/lib/supabase-server";
import BlogCarousel from "@/components/BlogCarousel";

export type Blog = {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  image_url: string;
  updated_at: string;
};

export default async function BlogSection() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("portfolio_content")
    .select("id, content, updated_at")
    .eq("is_published", true)
    .like("id", "blog:%")
    .order("updated_at", { ascending: false });

  const posts: Blog[] = (data ?? [])
    .map((item) => {
      const content = item.content as Record<string, unknown>;

      return {
        id: item.id,
        title: String(content.title ?? ""),
        excerpt: String(content.excerpt ?? ""),
        content: String(content.content ?? ""),
        category: String(content.category ?? "Development"),
        image_url: String(content.image_url ?? ""),
        updated_at: item.updated_at,
      };
    })
    .filter((post) => post.title.trim() !== "");

  return (
    <section id="blog" className="py-16">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-[0.3em] text-emerald-400">
            NOTES & IDEAS
          </p>

          <h2 className="text-2xl font-bold text-white md:text-3xl">
            Blogs & Thoughts
            <span className="text-emerald-400">.</span>
          </h2>
        </div>

        <span className="mb-1 hidden cursor-default text-xs text-zinc-500 sm:block">
          All posts →
        </span>
      </div>

      {error ? (
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-8 text-center">
          <p className="text-sm text-zinc-400">
            Unable to load articles right now.
          </p>
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-10 text-center">
          <p className="text-lg font-semibold text-white">
            No articles published yet.
          </p>
          <p className="mt-3 text-sm text-zinc-500">
            New articles and technical write-ups coming soon.
          </p>
        </div>
      ) : (
        <BlogCarousel posts={posts} />
      )}

      <p className="mt-5 text-xs text-zinc-600">
        Thoughts, experiences and technical write-ups.
      </p>
    </section>
  );
}
