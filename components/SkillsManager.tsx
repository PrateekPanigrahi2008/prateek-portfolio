
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";

const defaultSkills = [
  "Java",
  "Python",
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Node.js",
  "HTML",
  "CSS",
  "Tailwind CSS",
  "MySQL",
  "Git & GitHub",
];

export default function SkillsManager() {
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadSkills() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("portfolio_content")
        .select("content")
        .eq("id", "skills")
        .maybeSingle();

      if (error) {
        setMessage("Unable to load skills.");
      } else if (data?.content) {
        const content = data.content as { skills?: string[] };
        setSkills(
          Array.isArray(content.skills) ? content.skills : defaultSkills
        );
      } else {
        setSkills(defaultSkills);
      }

      setLoading(false);
    }

    loadSkills();
  }, []);

  function addSkill() {
    const skill = newSkill.trim();

    if (!skill) return;

    if (skills.some((item) => item.toLowerCase() === skill.toLowerCase())) {
      setMessage("This skill already exists.");
      return;
    }

    setSkills((current) => [...current, skill]);
    setNewSkill("");
    setMessage("");
  }

  function removeSkill(skillToRemove: string) {
    setSkills((current) =>
      current.filter((skill) => skill !== skillToRemove)
    );
  }

  async function saveSkills() {
    setSaving(true);
    setMessage("");

    const supabase = createClient();

    const { error } = await supabase.from("portfolio_content").upsert({
      id: "skills",
      content: { skills },
      is_published: true,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      setMessage(`Error saving skills: ${error.message}`);
    } else {
      setMessage("Skills saved successfully!");
    }

    setSaving(false);
  }

  if (loading) {
    return <p className="text-sm text-zinc-400">Loading skills...</p>;
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#101512] p-6 md:p-8">
      <div className="mb-7">
        <p className="text-xs tracking-[0.25em] text-emerald-400">
          CONTENT MANAGEMENT
        </p>
        <h2 className="mt-2 text-2xl font-bold">Skills Manager</h2>
        <p className="mt-2 text-sm text-zinc-400">
          Add or remove technologies displayed on your portfolio.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={newSkill}
          onChange={(event) => setNewSkill(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addSkill();
            }
          }}
          placeholder="Enter a skill (e.g. Java, React)"
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
        />

        <button
          onClick={addSkill}
          className="rounded-xl bg-emerald-400 px-6 py-3 text-sm font-semibold text-black transition hover:bg-emerald-300"
        >
          + Add Skill
        </button>
      </div>

      <div className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold">Your Skills</h3>
          <span className="text-xs text-zinc-500">
            {skills.length} skills
          </span>
        </div>

        <div className="flex flex-wrap gap-3">
          {skills.map((skill) => (
            <div
              key={skill}
              className="flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-4 py-3"
            >
              <span className="text-sm text-zinc-200">{skill}</span>

              <button
                onClick={() => removeSkill(skill)}
                aria-label={`Remove ${skill}`}
                className="text-zinc-500 transition hover:text-red-400"
              >
                ×
              </button>
            </div>
          ))}
        </div>

        {skills.length === 0 && (
          <p className="text-sm text-zinc-500">
            No skills added yet.
          </p>
        )}
      </div>

      {message && (
        <p className="mt-5 text-sm text-emerald-400">{message}</p>
      )}

      <div className="mt-8 border-t border-white/10 pt-6">
        <button
          onClick={saveSkills}
          disabled={saving}
          className="rounded-xl bg-emerald-400 px-7 py-3 text-sm font-bold text-black transition hover:bg-emerald-300 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Skills"}
        </button>
      </div>
    </div>
  );
}
