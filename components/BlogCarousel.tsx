
"use client";

import Link from "next/link";
import type { Blog } from "@/components/BlogSection";

type Props = {
  posts: Blog[];
};

export default function BlogCarousel({ posts }: Props) {
  const formatDate = (date: string) => {
    const parsed = new Date(date);

    if (!date || Number.isNaN(parsed.getTime())) return "ARTICLE";

    return parsed.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (!posts.length) return null;

  return (
    <div className="relative w-full overflow-hidden">
      <div className="blog-marquee-track flex w-max">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1}
            className="flex shrink-0 gap-4 pr-4"
          >
            {posts.map((post, index) => (
              <Link
                key={`${copy}-${post.id}-${index}`}
                href={`/blog/${encodeURIComponent(post.id.replace("blog:", ""))}`}
                tabIndex={copy === 1 ? -1 : 0}
                className="group block w-[250px] shrink-0 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101010] transition-colors duration-300 hover:border-emerald-400/40 sm:w-[260px] lg:w-[280px]"
              >
                <article>
                  <div className="relative h-[150px] overflow-hidden bg-gradient-to-br from-emerald-950 via-teal-950 to-zinc-950">
                    {post.image_url ? (
                      <img
                        src={post.image_url}
                        alt={post.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="font-serif text-7xl text-white/10">
                          {post.title.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex min-h-[190px] flex-col p-4">
                    <p className="mb-3 text-[11px] text-zinc-500">
                      ▦ &nbsp;{formatDate(post.updated_at)}
                    </p>

                    <h3 className="mb-2 line-clamp-2 text-sm font-semibold leading-snug text-white transition-colors group-hover:text-emerald-300">
                      {post.title}
                    </h3>

                    <p className="line-clamp-2 text-xs leading-5 text-zinc-500">
                      {post.excerpt || post.content.slice(0, 150)}
                    </p>

                    <div className="mt-auto flex items-center justify-between border-t border-white/[0.07] pt-3">
                      <span className="text-[10px] text-zinc-500">
                        {post.category}
                      </span>
                      <span className="text-[11px] text-emerald-400">
                        ↗ Read post
                      </span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        ))}
      </div>

      <style jsx>{`
        .blog-marquee-track {
          animation: blog-scroll 40s linear infinite;
          will-change: transform;
        }

        .blog-marquee-track:hover {
          animation-play-state: paused;
        }

        @keyframes blog-scroll {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-50%);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .blog-marquee-track {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
