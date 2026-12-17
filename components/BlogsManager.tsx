
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";

type Blog = {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  image_url: string;
  published: boolean;
};

const emptyBlog: Blog = {
  id: "",
  title: "",
  excerpt: "",
  content: "",
  category: "Development",
  image_url: "",
  published: false,
};

export default function BlogsManager() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [blog, setBlog] = useState<Blog>(emptyBlog);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadBlogs() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("portfolio_content")
        .select("id, content, is_published")
        .like("id", "blog:%")
        .order("updated_at", { ascending: false });

      if (error) {
        setMessage("Unable to load blogs.");
      } else {
        setBlogs(
          (data ?? []).map((item) => {
            const content = item.content as Record<string, unknown>;

            return {
              id: item.id,
              title: String(content.title ?? ""),
              excerpt: String(content.excerpt ?? ""),
              content: String(content.content ?? ""),
              category: String(content.category ?? "Development"),
              image_url: String(content.image_url ?? ""),
              published: item.is_published,
            };
          })
        );
      }

      setLoading(false);
    }

    loadBlogs();
  }, []);

  function updateField<K extends keyof Blog>(field: K, value: Blog[K]) {
    setBlog((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setBlog(emptyBlog);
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
    const filePath = `blog-${Date.now()}.${extension}`;

    const { error } = await supabase.storage
      .from("project-images")
      .upload(filePath, file, { upsert: true });

    if (error) {
      setMessage(`Image upload failed: ${error.message}`);
    } else {
      const { data } = supabase.storage
        .from("project-images")
        .getPublicUrl(filePath);

      updateField("image_url", data.publicUrl);
      setMessage("Cover image uploaded.");
    }

    setUploading(false);
  }

  async function saveBlog() {
    if (!blog.title.trim() || !blog.content.trim()) {
      setMessage("Please enter a title and blog content.");
      return;
    }

    setSaving(true);
    setMessage("");

    const supabase = createClient();
    const blogId =
      blog.id || `blog:${crypto.randomUUID()}`;

    const blogContent = {
      title: blog.title.trim(),
      excerpt: blog.excerpt.trim(),
      content: blog.content.trim(),
      category: blog.category.trim() || "Development",
      image_url: blog.image_url,
    };

    const { error } = await supabase
      .from("portfolio_content")
      .upsert({
        id: blogId,
        content: blogContent,
        is_published: blog.published,
        updated_at: new Date().toISOString(),
      });

    if (error) {
      setMessage(`Error saving blog: ${error.message}`);
    } else {
      const savedBlog: Blog = {
        ...blog,
        id: blogId,
        ...blogContent,
      };

      setBlogs((current) => {
        const exists = current.some((item) => item.id === blogId);

        return exists
          ? current.map((item) =>
              item.id === blogId ? savedBlog : item
            )
          : [savedBlog, ...current];
      });

      setBlog(emptyBlog);
      setMessage("Blog saved successfully!");
    }

    setSaving(false);
  }

  async function deleteBlog(id: string) {
    if (!window.confirm("Are you sure you want to delete this blog?")) {
      return;
    }

    const supabase = createClient();

    const { error } = await supabase
      .from("portfolio_content")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(`Error deleting blog: ${error.message}`);
    } else {
      setBlogs((current) =>
        current.filter((item) => item.id !== id)
      );

      if (blog.id === id) {
        setBlog(emptyBlog);
      }

      setMessage("Blog deleted successfully.");
    }
  }

  function editBlog(item: Blog) {
    setBlog({ ...item });
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (loading) {
    return <p className="text-sm text-zinc-400">Loading blogs...</p>;
  }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-white/10 bg-[#101512] p-6 md:p-8">
        <div className="mb-7">
          <p className="text-xs tracking-[0.25em] text-emerald-400">
            CONTENT MANAGEMENT
          </p>

          <h2 className="mt-2 text-2xl font-bold">Blogs Manager</h2>

          <p className="mt-2 text-sm text-zinc-400">
            Write, edit and publish articles on your portfolio.
          </p>
        </div>

        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Blog title *
            </label>

            <input
              value={blog.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="Enter your blog title"
              className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Short description
            </label>

            <textarea
              value={blog.excerpt}
              onChange={(e) => updateField("excerpt", e.target.value)}
              rows={2}
              placeholder="Write a short introduction..."
              className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Blog content *
            </label>

            <textarea
              value={blog.content}
              onChange={(e) => updateField("content", e.target.value)}
              rows={10}
              placeholder="Write your complete blog article here..."
              className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm leading-7 text-white outline-none focus:border-emerald-400"
            />

            <p className="mt-2 text-xs text-zinc-500">
              Plain text is supported. You can use line breaks to organize paragraphs.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Category
            </label>

            <input
              value={blog.category}
              onChange={(e) => updateField("category", e.target.value)}
              placeholder="Development, AI, Learning..."
              className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-zinc-300">
              Cover image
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

            {blog.image_url && (
              <img
                src={blog.image_url}
                alt="Blog cover preview"
                className="mt-4 h-40 w-full rounded-xl border border-white/10 object-cover"
              />
            )}
          </div>

          <label className="flex items-center gap-3 text-sm text-zinc-300">
            <input
              type="checkbox"
              checked={blog.published}
              onChange={(e) => updateField("published", e.target.checked)}
              className="h-4 w-4 accent-emerald-400"
            />
            Publish this blog on my portfolio
          </label>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={saveBlog}
              disabled={saving || uploading}
              className="rounded-xl bg-emerald-400 px-7 py-3 text-sm font-bold text-black transition hover:bg-emerald-300 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : blog.id
                  ? "Update Blog"
                  : "Save Blog"}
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
          <h3 className="text-xl font-bold">Your Articles</h3>
          <span className="text-xs text-zinc-500">
            {blogs.length} articles
          </span>
        </div>

        {blogs.length === 0 ? (
          <p className="text-sm text-zinc-500">
            No articles yet. Create your first blog above.
          </p>
        ) : (
          <div className="space-y-4">
            {blogs.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-xl border border-white/10 p-4 sm:flex-row sm:items-center"
              >
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="h-24 w-full rounded-lg object-cover sm:w-32"
                  />
                )}

                <div className="min-w-0 flex-1">
                  <h4 className="font-semibold text-white">
                    {item.title}
                  </h4>

                  <p className="mt-1 text-xs text-zinc-500">
                    {item.category}
                  </p>

                  <span
                    className={`mt-2 inline-block rounded-full px-3 py-1 text-xs ${
                      item.published
                        ? "bg-emerald-400/10 text-emerald-400"
                        : "bg-zinc-800 text-zinc-400"
                    }`}
                  >
                    {item.published ? "Published" : "Draft"}
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => editBlog(item)}
                    className="rounded-lg border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:border-emerald-400 hover:text-emerald-400"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => deleteBlog(item.id)}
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
