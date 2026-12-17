
"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase";

type Project = {
  id: string;
  title: string;
  description: string;
  tech: string[];
  github: string;
  demo: string;
  image_url: string;
};

const gradients = [
  "from-emerald-950 via-teal-900 to-zinc-950",
  "from-purple-950 via-indigo-950 to-zinc-950",
  "from-blue-950 via-slate-900 to-zinc-950",
  "from-orange-950 via-zinc-900 to-zinc-950",
];

export default function ProjectCarousel() {
  const sliderRef = useRef<HTMLDivElement>(null);

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProjects() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("portfolio_content")
        .select("id, content")
        .eq("is_published", true)
        .like("id", "project:%")
        .order("updated_at", { ascending: false });

      if (error) {
        setError("Unable to load projects right now.");
        setLoading(false);
        return;
      }

      const formattedProjects: Project[] = (data ?? []).map((item) => {
        const content = item.content as Record<string, unknown>;

        const technologies = Array.isArray(content.tech)
          ? content.tech.map(String)
          : typeof content.tech === "string"
            ? content.tech.split(",").map((tech) => tech.trim()).filter(Boolean)
            : [];

        return {
          id: item.id,
          title: String(content.title ?? ""),
          description: String(content.description ?? ""),
          tech: technologies,
          github: String(content.github ?? ""),
          demo: String(content.demo ?? ""),
          image_url: String(content.image_url ?? ""),
        };
      });

      setProjects(formattedProjects);
      setLoading(false);
    }

    loadProjects();
  }, []);

  function scroll(direction: "left" | "right") {
    sliderRef.current?.scrollBy({
      left: direction === "right" ? 390 : -390,
      behavior: "smooth",
    });
  }

  return (
    <section id="projects" className="mt-16 scroll-mt-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="mb-2 text-xs tracking-[0.2em] text-emerald-400 uppercase">
            02 / Selected work
          </p>
          <h2 className="text-2xl font-semibold">Projects</h2>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => scroll("left")}
            aria-label="Previous projects"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-800 text-zinc-400 transition hover:border-emerald-400 hover:text-emerald-400"
          >
            ←
          </button>

          <button
            onClick={() => scroll("right")}
            aria-label="Next projects"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-800 text-zinc-400 transition hover:border-emerald-400 hover:text-emerald-400"
          >
            →
          </button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-zinc-800 bg-[#101012] p-8 text-sm text-zinc-400">
          Loading projects...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-900/50 bg-[#101012] p-8 text-sm text-red-400">
          {error}
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-[#101012] p-8 text-sm text-zinc-400">
          No published projects yet.
        </div>
      ) : (
        <>
          <div
            ref={sliderRef}
            className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {projects.map((project, index) => (
              <article
                key={project.id}
                className="group w-[85%] min-w-[85%] snap-start overflow-hidden rounded-2xl border border-zinc-800 bg-[#101012] transition hover:border-emerald-400/40 sm:w-[340px] sm:min-w-[340px]"
              >
                <div
                  className={`relative flex h-44 items-center justify-center overflow-hidden bg-gradient-to-br ${
                    gradients[index % gradients.length]
                  }`}
                >
                  {project.image_url ? (
                    <img
                      src={project.image_url}
                      alt={project.title}
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <>
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.09),transparent_65%)]" />

                      <span className="relative font-serif text-8xl text-white/[0.10] transition duration-500 group-hover:scale-110 group-hover:text-white/20">
                        {project.title.charAt(0).toUpperCase()}
                      </span>
                    </>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                  <span className="absolute bottom-4 left-5 text-xs tracking-widest text-white/70">
                    PROJECT {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="p-6">
                  <p className="text-xs text-emerald-400">
                    {project.tech.slice(0, 3).join(" · ") || "Selected project"}
                  </p>

                  <h3 className="mt-3 text-xl font-semibold">
                    {project.title}
                  </h3>

                  <p className="mt-3 min-h-[72px] text-sm leading-6 text-zinc-400">
                    {project.description}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {project.tech.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-zinc-800 px-3 py-1 text-[11px] text-zinc-400"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="mt-6 flex flex-wrap gap-4 border-t border-zinc-800 pt-4">
                    {project.github && (
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-zinc-400 transition hover:text-emerald-400"
                      >
                        GitHub ↗
                      </a>
                    )}

                    {project.demo && (
                      <a
                        href={project.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-zinc-400 transition hover:text-emerald-400"
                      >
                        Live Demo ↗
                      </a>
                    )}

                    {!project.github && !project.demo && (
                      <span className="text-xs text-zinc-500">
                        Project showcase
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-2 flex gap-2">
            {projects.map((project) => (
              <span
                key={project.id}
                className="h-1.5 w-5 rounded-full bg-emerald-400/50"
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
