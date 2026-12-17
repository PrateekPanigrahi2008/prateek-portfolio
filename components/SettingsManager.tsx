
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";

type Settings = {
  site_title: string;
  seo_description: string;
  favicon_url: string;
  github: string;
  linkedin: string;
  maintenance_mode: boolean;
  footer_text: string;
};

const defaultSettings: Settings = {
  site_title: "Prateek | Developer Portfolio",
  seo_description:
    "Prateek's personal portfolio showcasing projects, skills and software development journey.",
  favicon_url: "",
  github: "",
  linkedin: "",
  maintenance_mode: false,
  footer_text: "Designed & built by Prateek · © 2026",
};

export default function SettingsManager() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadSettings() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("portfolio_content")
        .select("content")
        .eq("id", "settings")
        .maybeSingle();

      if (error) {
        setMessage("Unable to load settings.");
      } else if (data?.content) {
        setSettings({
          ...defaultSettings,
          ...(data.content as Partial<Settings>),
        });
      }

      setLoading(false);
    }

    loadSettings();
  }, []);

  function updateField<K extends keyof Settings>(
    field: K,
    value: Settings[K]
  ) {
    setSettings((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function saveSettings() {
    setSaving(true);
    setMessage("");

    const supabase = createClient();

    const { error } = await supabase
      .from("portfolio_content")
      .upsert({
        id: "settings",
        content: settings,
        is_published: true,
        updated_at: new Date().toISOString(),
      });

    if (error) {
      setMessage(`Error saving settings: ${error.message}`);
    } else {
      setMessage("Settings saved successfully!");
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <p className="text-sm text-zinc-400">
        Loading settings...
      </p>
    );
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#101512] p-6 md:p-8">
      <div className="mb-8">
        <p className="text-xs tracking-[0.25em] text-emerald-400">
          WEBSITE CONFIGURATION
        </p>

        <h2 className="mt-2 text-2xl font-bold">
          Settings Manager
        </h2>

        <p className="mt-2 text-sm text-zinc-400">
          Manage your portfolio's global settings.
        </p>
      </div>

      <div className="space-y-7">

        {/* General Settings */}
        <section>
          <h3 className="mb-5 font-semibold text-white">
            General Settings
          </h3>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm text-zinc-300">
                Website title
              </label>

              <input
                value={settings.site_title}
                onChange={(e) =>
                  updateField("site_title", e.target.value)
                }
                placeholder="My Developer Portfolio"
                className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-zinc-300">
                SEO description
              </label>

              <textarea
                value={settings.seo_description}
                onChange={(e) =>
                  updateField("seo_description", e.target.value)
                }
                rows={3}
                placeholder="Describe your website..."
                className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm leading-6 text-white outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-zinc-300">
                Favicon image URL
              </label>

              <input
                value={settings.favicon_url}
                onChange={(e) =>
                  updateField("favicon_url", e.target.value)
                }
                placeholder="https://example.com/favicon.ico"
                className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
              />
            </div>
          </div>
        </section>

        <div className="h-px bg-white/10" />

        {/* Social Links */}
        <section>
          <h3 className="mb-5 font-semibold text-white">
            Social Links
          </h3>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm text-zinc-300">
                GitHub URL
              </label>

              <input
                value={settings.github}
                onChange={(e) =>
                  updateField("github", e.target.value)
                }
                placeholder="https://github.com/username"
                className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-zinc-300">
                LinkedIn URL
              </label>

              <input
                value={settings.linkedin}
                onChange={(e) =>
                  updateField("linkedin", e.target.value)
                }
                placeholder="https://linkedin.com/in/username"
                className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
              />
            </div>
          </div>
        </section>

        <div className="h-px bg-white/10" />

        {/* Maintenance Mode */}
        <section>
          <h3 className="mb-4 font-semibold text-white">
            Website Status
          </h3>

          <label className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-black/20 p-4">
            <div>
              <p className="text-sm font-medium text-white">
                Maintenance mode
              </p>

              <p className="mt-1 text-xs text-zinc-500">
                Save this preference for future maintenance-page integration.
              </p>
            </div>

            <input
              type="checkbox"
              checked={settings.maintenance_mode}
              onChange={(e) =>
                updateField("maintenance_mode", e.target.checked)
              }
              className="h-5 w-5 accent-emerald-400"
            />
          </label>
        </section>

        <div className="h-px bg-white/10" />

        {/* Footer */}
        <section>
          <h3 className="mb-4 font-semibold text-white">
            Footer Settings
          </h3>

          <label className="mb-2 block text-sm text-zinc-300">
            Footer text
          </label>

          <input
            value={settings.footer_text}
            onChange={(e) =>
              updateField("footer_text", e.target.value)
            }
            placeholder="Designed & built by Prateek"
            className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400"
          />
        </section>

        {/* Save */}
        <div className="border-t border-white/10 pt-6">
          <button
            onClick={saveSettings}
            disabled={saving}
            className="rounded-xl bg-emerald-400 px-7 py-3 text-sm font-bold text-black transition hover:bg-emerald-300 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Settings"}
          </button>

          {message && (
            <p className="mt-4 text-sm text-emerald-400">
              {message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
