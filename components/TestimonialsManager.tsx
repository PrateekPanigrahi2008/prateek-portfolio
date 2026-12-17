
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";

type Testimonial = {
  id: string;
  name: string;
  role: string;
  company: string;
  message: string;
  image_url: string;
  published: boolean;
};

const emptyTestimonial: Testimonial = {
  id: "",
  name: "",
  role: "",
  company: "",
  message: "",
  image_url: "",
  published: false,
};

export default function TestimonialsManager() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [item, setItem] = useState<Testimonial>(emptyTestimonial);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadTestimonials() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("portfolio_content")
        .select("id, content, is_published")
        .like("id", "testimonial:%")
        .order("updated_at", { ascending: false });

      if (error) {
        setMessage("Unable to load testimonials.");
      } else {
        setItems(
          (data ?? []).map((row) => {
            const content = row.content as Record<string, unknown>;

            return {
              id: row.id,
              name: String(content.name ?? ""),
              role: String(content.role ?? ""),
              company: String(content.company ?? ""),
              message: String(content.message ?? ""),
              image_url: String(content.image_url ?? ""),
              published: row.is_published,
            };
          })
        );
      }

      setLoading(false);
    }

    loadTestimonials();
  }, []);

  function updateField<K extends keyof Testimonial>(
    field: K,
    value: Testimonial[K]
  ) {
    setItem((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setItem(emptyTestimonial);
    setMessage("");
  }

  async function uploadImage(file: File) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image must be smaller than 5 MB.");
      return;
    }

    setUploading(true);
    setMessage("");

    const supabase = createClient();
    const extension = file.name.split(".").pop() || "jpg";
    const filePath = `testimonial-${Date.now()}.${extension}`;

    const { error } = await supabase.storage
      .from("project-images")
      .upload(filePath, file);

    if (error) {
      setMessage(`Image upload failed: ${error.message}`);
    } else {
      const { data } = supabase.storage
        .from("project-images")
        .getPublicUrl(filePath);

      updateField("image_url", data.publicUrl);
      setMessage("Profile image uploaded.");
    }

    setUploading(false);
  }

  async function saveTestimonial() {
    if (
      !item.name.trim() ||
      !item.message.trim()
    ) {
      setMessage("Please enter a person's name and feedback.");
      return;
    }

    setSaving(true);
    setMessage("");

    const supabase = createClient();
    const testimonialId =
      item.id || `testimonial:${crypto.randomUUID()}`;

    const testimonialContent = {
      name: item.name.trim(),
      role: item.role.trim(),
      company: item.company.trim(),
      message: item.message.trim(),
      image_url: item.image_url,
    };

    const { error } = await supabase
      .from("portfolio_content")
      .upsert({
        id: testimonialId,
        content: testimonialContent,
        is_published: item.published,
        updated_at: new Date().toISOString(),
      });

    if (error) {
      setMessage(`Error saving testimonial: ${error.message}`);
    } else {
      const savedItem: Testimonial = {
        ...item,
        id: testimonialId,
        ...testimonialContent,
      };

      setItems((current) => {
        const exists = current.some(
          (entry) => entry.id === testimonialId
        );

        return exists
          ? current.map((entry) =>
              entry.id === testimonialId ? savedItem : entry
            )
          : [savedItem, ...current];
      });

      setItem(emptyTestimonial);
      setMessage("Testimonial saved successfully!");
    }

    setSaving(false);
  }

  async function deleteTestimonial(id: string) {
    if (!window.confirm("Are you sure you want to delete this testimonial?")) {
      return;
    }

    const supabase = createClient();

    const { error } = await supabase
      .from("portfolio_content")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(`Error deleting testimonial: ${error.message}`);
    } else {
      setItems((current) =>
        current.filter((entry) => entry.id !== id)
      );

      if (item.id === id) {
        setItem(emptyTestimonial);
      }

      setMessage("Testimonial deleted successfully.");
    }
  }

  function editTestimonial(entry: Testimonial) {
    setItem({ ...entry });
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (loading) {
    return (
      <p className="text-sm text-zinc-400">
        Loading testimonials...
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-white/10 bg-[#101512] p-6 md:p-8">
        <div className="mb-7">
          <p className="text-xs tracking-[0.25em] text-emerald-400">
            CONTENT MANAGEMENT
          </p>

          <h2 className="mt-2 text-2xl font-bold">
            Testimonials Manager
          </h2>

          <p className="mt-2 text-sm text-zinc-400">
            Manage genuine feedback from teammates and collaborators.
          </p>
        </div>

        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Person's name *
            </label>

            <input
              value={item.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="Enter person's name"
              className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Role or designation
            </label>

            <input
              value={item.role}
              onChange={(e) => updateField("role", e.target.value)}
              placeholder="e.g. Teammate, Project Collaborator"
              className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Company or project
            </label>

            <input
              value={item.company}
              onChange={(e) => updateField("company", e.target.value)}
              placeholder="e.g. PolarLog, ByteBenders"
              className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Feedback *
            </label>

            <textarea
              value={item.message}
              onChange={(e) => updateField("message", e.target.value)}
              rows={5}
              placeholder="Enter genuine feedback..."
              className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm leading-7 text-white outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Profile picture (optional)
            </label>

            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) uploadImage(file);
                e.target.value = "";
              }}
              className="block w-full text-sm text-zinc-400 file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-400 file:px-4 file:py-2 file:font-semibold file:text-black"
            />

            {uploading && (
              <p className="mt-2 text-xs text-emerald-400">
                Uploading image...
              </p>
            )}

            {item.image_url && (
              <img
                src={item.image_url}
                alt="Profile preview"
                className="mt-4 h-20 w-20 rounded-full border border-white/10 object-cover"
              />
            )}
          </div>

          <label className="flex items-center gap-3 text-sm text-zinc-300">
            <input
              type="checkbox"
              checked={item.published}
              onChange={(e) =>
                updateField("published", e.target.checked)
              }
              className="h-4 w-4 accent-emerald-400"
            />
            Publish this testimonial
          </label>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={saveTestimonial}
              disabled={saving || uploading}
              className="rounded-xl bg-emerald-400 px-7 py-3 text-sm font-bold text-black transition hover:bg-emerald-300 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : item.id
                  ? "Update Testimonial"
                  : "Save Testimonial"}
            </button>

            <button
              onClick={resetForm}
              className="rounded-xl border border-white/10 px-6 py-3 text-sm text-zinc-300 hover:border-white/30"
            >
              Clear Form
            </button>
          </div>

          {message && (
            <p className="text-sm text-emerald-400">{message}</p>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#101512] p-6 md:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-xl font-bold">Your Testimonials</h3>

          <span className="text-xs text-zinc-500">
            {items.length} testimonials
          </span>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-zinc-500">
            No testimonials yet.
          </p>
        ) : (
          <div className="space-y-4">
            {items.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col gap-4 rounded-xl border border-white/10 p-4 sm:flex-row sm:items-center"
              >
                {entry.image_url && (
                  <img
                    src={entry.image_url}
                    alt={entry.name}
                    className="h-16 w-16 rounded-full object-cover"
                  />
                )}

                <div className="min-w-0 flex-1">
                  <h4 className="font-semibold text-white">
                    {entry.name}
                  </h4>

                  <p className="mt-1 text-xs text-zinc-500">
                    {[entry.role, entry.company].filter(Boolean).join(" · ")}
                  </p>

                  <p className="mt-2 line-clamp-2 text-sm text-zinc-400">
                    {entry.message}
                  </p>

                  <span
                    className={`mt-2 inline-block rounded-full px-3 py-1 text-xs ${
                      entry.published
                        ? "bg-emerald-400/10 text-emerald-400"
                        : "bg-zinc-800 text-zinc-400"
                    }`}
                  >
                    {entry.published ? "Published" : "Draft"}
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => editTestimonial(entry)}
                    className="rounded-lg border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:border-emerald-400 hover:text-emerald-400"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => deleteTestimonial(entry.id)}
                    className="rounded-lg border border-white/10 px-4 py-2 text-xs text-red-400 hover:border-red-400"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
