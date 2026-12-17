
import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase-server";
export const instant = false;

type Blog = {
  title?: string;
  excerpt?: string;
  content?: string;
  category?: string;
  image_url?: string;
};

type Settings = {
  maintenance_mode?: boolean;
};

export default async function BlogPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();

  // Check maintenance mode
  const { data: settingsData } = await supabase
    .from("portfolio_content")
    .select("content")
    .eq("id", "settings")
    .eq("is_published", true)
    .maybeSingle();

  const settings = settingsData?.content as Settings | null;

  if (settings?.maintenance_mode === true) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080b0a] px-6 text-center text-zinc-200">
        <div className="max-w-lg">
          <p className="mb-4 text-sm font-semibold tracking-[0.3em] text-emerald-400">
            PRATEEK<span className="text-white">.</span>
          </p>

          <h1 className="text-4xl font-bold text-white md:text-5xl">
            Something exciting is coming.
          </h1>

          <p className="mt-5 text-base leading-8 text-zinc-400">
            My portfolio is currently undergoing maintenance.
            I'll be back soon. Thank you for your patience!
          </p>

          <div className="mx-auto mt-8 h-1 w-20 rounded-full bg-emerald-400" />
        </div>
      </main>
    );
  }

  // Reconstruct the original Supabase ID
  const databaseId = `blog:${id}`;

  const { data, error } = await supabase
    .from("portfolio_content")
    .select("content")
    .eq("id", databaseId)
    .eq("is_published", true)
    .maybeSingle();

  if (error || !data) {
    notFound();
  }

  const blog = data.content as Blog;

  if (!blog.title || !blog.content) {
    notFound();
  }

  const paragraphs = blog.content
    .split(/\n\s*\n/)
    .filter((paragraph) => paragraph.trim());

  return (
    <main className="min-h-screen bg-[#080b0a] text-zinc-200">
      <div className="mx-auto max-w-4xl px-5 py-10 md:px-10">
        <Link
          href="/#blog"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-emerald-400"
        >
          ← Back to Blogs
        </Link>

        <header className="mt-12">
          <p className="text-xs font-semibold tracking-[0.3em] text-emerald-400">
            {(blog.category || "DEVELOPMENT").toUpperCase()}
          </p>

          <h1 className="mt-5 text-3xl font-bold leading-tight text-white md:text-5xl">
            {blog.title}
          </h1>

          {blog.excerpt && (
            <p className="mt-6 text-base leading-8 text-zinc-400 md:text-lg">
              {blog.excerpt}
            </p>
          )}

          <div className="my-8 h-px bg-white/10" />
        </header>

        {blog.image_url && (
          <div className="mb-12 overflow-hidden rounded-2xl border border-white/10">
            <img
              src={blog.image_url}
              alt={blog.title}
              className="max-h-[480px] w-full object-cover"
            />
          </div>
        )}

        <article>
          <div className="space-y-6 text-sm leading-8 text-zinc-300 md:text-base md:leading-9">
            {paragraphs.map((paragraph, index) => (
              <p key={index} className="whitespace-pre-wrap">
                {paragraph}
              </p>
            ))}
          </div>
        </article>

        <footer className="mt-16 border-t border-white/10 pt-8">
          <p className="text-sm text-zinc-500">
            Thanks for reading.
          </p>

          <Link
            href="/#blog"
            className="mt-5 inline-block rounded-full border border-emerald-400/40 px-6 py-3 text-sm font-semibold text-emerald-400 transition hover:bg-emerald-400 hover:text-black"
          >
            ← Explore more articles
          </Link>
        </footer>
      </div>
    </main>
  );
}
