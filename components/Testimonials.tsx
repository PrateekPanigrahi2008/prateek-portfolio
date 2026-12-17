
import { createClient } from "@/lib/supabase-server";

type Testimonial = {
  id: string;
  name: string;
  role: string;
  company: string;
  message: string;
  image_url: string;
};

export default async function Testimonials() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("portfolio_content")
    .select("id, content")
    .eq("is_published", true)
    .like("id", "testimonial:%")
    .order("updated_at", { ascending: false });

  const testimonials: Testimonial[] = (data ?? [])
    .map((row) => {
      const content = row.content as Record<string, unknown>;

      return {
        id: row.id,
        name: String(content.name ?? ""),
        role: String(content.role ?? ""),
        company: String(content.company ?? ""),
        message: String(content.message ?? ""),
        image_url: String(content.image_url ?? ""),
      };
    })
    .filter(
      (item) =>
        item.name.trim() !== "" && item.message.trim() !== ""
    );

  return (
    <section className="mt-16">
      <div className="mb-7">
        <p className="mb-2 text-xs tracking-[0.2em] text-purple-400 uppercase">
          05 / People I've worked with
        </p>

        <h2 className="text-2xl font-semibold">
          Testimonials
        </h2>
      </div>

      {error ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-6">
          <p className="text-sm text-zinc-400">
            Unable to load testimonials right now.
          </p>
        </div>
      ) : testimonials.length === 0 ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-8 text-center">
          <p className="text-sm text-zinc-400">
            No testimonials published yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {testimonials.map((item) => (
            <article
              key={item.id}
              className="group rounded-xl border border-zinc-800 bg-zinc-900/40 p-6 transition duration-300 hover:border-emerald-400/40 hover:bg-zinc-900/70"
            >
              <div className="flex items-center gap-3">
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="h-11 w-11 rounded-full border border-emerald-400/20 object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/10 text-lg font-semibold text-emerald-300">
                    {item.name.charAt(0).toUpperCase()}
                  </div>
                )}

                <div>
                  <h3 className="font-semibold text-white">
                    {item.name}
                  </h3>

                  <p className="text-xs text-zinc-500">
                    {[item.role, item.company]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <p className="text-[10px] tracking-[0.2em] text-emerald-400">
                  FEEDBACK
                </p>

                <p className="mt-3 min-h-16 text-sm leading-7 text-zinc-400">
                  "{item.message}"
                </p>
              </div>

              <div className="mt-6 border-t border-zinc-800 pt-4">
                <span className="text-xs text-zinc-500">
                  Shared by {item.name}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
