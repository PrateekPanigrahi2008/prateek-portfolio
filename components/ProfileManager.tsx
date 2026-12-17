
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";

type Profile = {
  name: string;
  role: string;
  bio: string;
  location: string;
  github: string;
  linkedin: string;
  email: string;
  image_url: string;
};

const initialProfile: Profile = {
  name: "Prateek",
  role: "Computer Science Engineering Student",
  bio: "I'm a Computer Science Engineering student at ITER SOA, exploring software development and building projects that solve practical problems.",
  location: "India",
  github: "",
  linkedin: "",
  email: "",
  image_url: "",
};

export default function ProfileManager() {
  const supabase = createClient();

  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const { data, error } = await supabase
        .from("portfolio_content")
        .select("content")
        .eq("id", "profile")
        .maybeSingle();

      if (error) {
        setMessage("Could not load profile.");
      } else if (data?.content) {
        setProfile({ ...initialProfile, ...data.content });
      }

      setLoading(false);
    }

    loadProfile();
  }, []);

  function updateField(field: keyof Profile, value: string) {
    setProfile((current) => ({ ...current, [field]: value }));
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("portfolio_content")
      .upsert(
        {
          id: "profile",
          content: profile,
          is_published: true,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    setMessage(error ? error.message : "Profile saved successfully!");
    setSaving(false);
  }

  async function uploadImage(file?: File) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image must be smaller than 5 MB.");
      return;
    }

    setMessage("Uploading image...");

    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `profile-${Date.now()}.${extension}`;

    const { error } = await supabase.storage
      .from("profile-images")
      .upload(path, file, { upsert: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    const { data } = supabase.storage
      .from("profile-images")
      .getPublicUrl(path);

    setProfile((current) => ({ ...current, image_url: data.publicUrl }));
    setMessage("Image uploaded. Click Save Profile to keep the change.");
  }

  if (loading) {
    return <p className="text-zinc-400">Loading profile...</p>;
  }

  const fields: { key: keyof Profile; label: string; multiline?: boolean }[] = [
    { key: "name", label: "Full name" },
    { key: "role", label: "Professional title" },
    { key: "bio", label: "About / Bio", multiline: true },
    { key: "location", label: "Location" },
    { key: "github", label: "GitHub URL" },
    { key: "linkedin", label: "LinkedIn URL" },
    { key: "email", label: "Contact email" },
  ];

  return (
    <section className="rounded-2xl border border-white/10 bg-[#101512] p-6">
      <h2 className="mb-2 text-2xl font-bold text-white">Profile Management</h2>
      <p className="mb-6 text-sm text-zinc-400">
        Update your public portfolio information.
      </p>

      <form onSubmit={saveProfile} className="space-y-5">
        <div>
          <label className="mb-2 block text-sm text-zinc-300">
            Profile picture
          </label>

          {profile.image_url && (
            <img
              src={profile.image_url}
              alt="Profile preview"
              className="mb-3 h-24 w-24 rounded-full border border-white/10 object-cover"
            />
          )}

          <input
            type="file"
            accept="image/*"
            onChange={(event) => uploadImage(event.target.files?.[0])}
            className="block w-full text-sm text-zinc-400 file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-400 file:px-4 file:py-2 file:font-semibold file:text-black"
          />
        </div>

        {fields.map((field) => (
          <div key={field.key}>
            <label className="mb-2 block text-sm text-zinc-300">
              {field.label}
            </label>

            {field.multiline ? (
              <textarea
                value={profile[field.key]}
                onChange={(event) =>
                  updateField(field.key, event.target.value)
                }
                rows={5}
                className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
              />
            ) : (
              <input
                type={field.key === "email" ? "email" : "text"}
                value={profile[field.key]}
                onChange={(event) =>
                  updateField(field.key, event.target.value)
                }
                className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
              />
            )}
          </div>
        ))}

        {message && (
          <p role="status" className="text-sm text-emerald-400">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-emerald-400 px-6 py-3 text-sm font-bold text-black hover:bg-emerald-300 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </section>
  );
}
