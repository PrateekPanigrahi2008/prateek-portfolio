
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";

type Project = {
  id: string;
  title: string;
  description: string;
  tech: string;
  github: string;
  demo: string;
  image_url: string;
  published: boolean;
};

const emptyProject: Project = {
  id: "",
  title: "",
  description: "",
  tech: "",
  github: "",
  demo: "",
  image_url: "",
  published: true,
};

export default function ProjectsManager() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [form, setForm] = useState<Project>(emptyProject);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const supabase = createClient();

  async function loadProjects() {
    setLoading(true);

    const { data, error } = await supabase
      .from("portfolio_content")
      .select("id, content, is_published")
      .like("id", "project:%");

    if (error) {
      setMessage(error.message);
    } else {
      setProjects(
        (data || []).map((item) => ({
          ...emptyProject,
          ...(item.content as Partial<Project>),
          id: item.id,
          published: item.is_published,
        }))
      );
    }

    setLoading(false);
  }

  useEffect(() => {
    loadProjects();
  }, []);

  function updateField<K extends keyof Project>(key: K, value: Project[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function startEdit(project: Project) {
    setForm(project);
    setEditing(true);
    setMessage("");
  }

  function startNew() {
    setForm(emptyProject);
    setEditing(false);
    setMessage("");
  }

  async function uploadCover(file?: File) {
    if (!file) return;

    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      setMessage("Choose an image smaller than 5 MB.");
      return;
    }

    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `project-${Date.now()}.${extension}`;

    const { error } = await supabase.storage
      .from("project-images")
      .upload(path, file);

    if (error) {
      setMessage(error.message);
      return;
    }

    const { data } = supabase.storage
      .from("project-images")
      .getPublicUrl(path);

    updateField("image_url", data.publicUrl);
    setMessage("Cover uploaded. Save the project to keep the change.");
  }

  async function saveProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    const projectId = editing
      ? form.id
      : `project:${crypto.randomUUID()}`;

    const project = { ...form, id: projectId };

    const { error } = await supabase
      .from("portfolio_content")
      .upsert(
        {
          id: projectId,
          content: project,
          is_published: project.published,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Project saved successfully!");
      setForm(emptyProject);
      setEditing(false);
      await loadProjects();
    }

    setSaving(false);
  }

  async function deleteProject(id: string) {
    if (!window.confirm("Are you sure you want to delete this project?")) {
      return;
    }

    const { error } = await supabase
      .from("portfolio_content")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Project deleted successfully.");
      if (form.id === id) startNew();
      await loadProjects();
    }
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-[#101512] p-6">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Projects Manager</h2>
          <p className="mt-2 text-sm text-zinc-400">
            Create and manage your portfolio projects.
          </p>
        </div>

        <button
          onClick={startNew}
          className="rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-black hover:bg-emerald-300"
        >
          + New Project
        </button>
      </div>

      <form onSubmit={saveProject} className="mb-10 space-y-5 rounded-xl border border-white/10 p-5">
        <h3 className="text-lg font-semibold text-white">
          {editing ? "Edit Project" : "Add New Project"}
        </h3>

        <div>
          <label className="mb-2 block text-sm text-zinc-300">Project title</label>
          <input
            required
            value={form.title}
            onChange={(e) => updateField("title", e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-zinc-300">Description</label>
          <textarea
            required
            rows={4}
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-zinc-300">
            Technologies (comma separated)
          </label>
          <input
            value={form.tech}
            onChange={(e) => updateField("tech", e.target.value)}
            placeholder="Next.js, TypeScript, Supabase"
            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-zinc-300">GitHub URL</label>
          <input
            type="url"
            value={form.github}
            onChange={(e) => updateField("github", e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-zinc-300">Live demo URL</label>
          <input
            type="url"
            value={form.demo}
            onChange={(e) => updateField("demo", e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-zinc-300">Cover image</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => uploadCover(e.target.files?.[0])}
            className="block w-full text-sm text-zinc-400"
          />
          {form.image_url && (
            <img
              src={form.image_url}
              alt="Project cover preview"
              className="mt-3 h-32 w-full rounded-xl object-cover"
            />
          )}
        </div>

        <label className="flex items-center gap-3 text-sm text-zinc-300">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(e) => updateField("published", e.target.checked)}
            className="accent-emerald-400"
          />
          Publish this project
        </label>

        {message && <p role="status" className="text-sm text-emerald-400">{message}</p>}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-emerald-400 px-6 py-3 text-sm font-bold text-black hover:bg-emerald-300 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Project"}
          </button>

          <button
            type="button"
            onClick={startNew}
            className="rounded-xl border border-white/10 px-6 py-3 text-sm text-white hover:bg-white/5"
          >
            Clear Form
          </button>
        </div>
      </form>

      <h3 className="mb-4 text-lg font-semibold text-white">
        Your Projects ({projects.length})
      </h3>

      {loading ? (
        <p className="text-sm text-zinc-400">Loading projects...</p>
      ) : projects.length === 0 ? (
        <p className="text-sm text-zinc-500">No projects added yet.</p>
      ) : (
        <div className="space-y-3">
          {projects.map((project) => (
            <div
              key={project.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 p-4"
            >
              <div className="flex items-center gap-4">
                {project.image_url ? (
                  <img
                    src={project.image_url}
                    alt=""
                    className="h-14 w-14 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-emerald-400/10 text-xl text-emerald-400">
                    {project.title.charAt(0)}
                  </div>
                )}

                <div>
                  <p className="font-semibold text-white">{project.title}</p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {project.published ? "Published" : "Draft"}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => startEdit(project)}
                  className="rounded-lg border border-white/10 px-3 py-2 text-xs text-white hover:border-emerald-400"
                >
                  Edit
                </button>

                <button
                  onClick={() => deleteProject(project.id)}
                  className="rounded-lg border border-red-500/20 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
