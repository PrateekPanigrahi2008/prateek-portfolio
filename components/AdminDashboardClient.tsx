
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import ProfileManager from "@/components/ProfileManager";
import ProjectsManager from "@/components/ProjectsManager";
import SkillsManager from "@/components/SkillsManager";
import BlogsManager from "@/components/BlogsManager";
import TestimonialsManager from "@/components/TestimonialsManager";
import SettingsManager from "@/components/SettingsManager";

const sections = [
  "Profile",
  "Projects",
  "Skills",
  "Blogs",
  "Testimonials",
  "Settings",
];

export default function AdminDashboardClient() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [activeSection, setActiveSection] = useState("Profile");

  useEffect(() => {
    async function loadUser() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user || user.id !== "6629943f-86c1-4fb1-9aed-8c7f14428eb0") {
        await supabase.auth.signOut();
        router.replace("/admin/login");
        return;
      }

      setEmail(user.email ?? "");
    }

    loadUser();
  }, [router]);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-[#080b0a] p-6 text-white md:p-10">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p className="text-xs tracking-[0.3em] text-emerald-400">
              PRATEEK / ADMIN
            </p>
            <h1 className="mt-2 text-3xl font-bold">Dashboard.</h1>
            <p className="mt-2 text-sm text-zinc-400">{email}</p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-xl border border-white/10 px-5 py-3 text-sm hover:border-red-400 hover:text-red-400"
          >
            Sign out
          </button>
        </header>

        <div className="mt-10 grid gap-8 md:grid-cols-[220px_1fr]">
          <aside className="flex flex-col gap-2">
            {sections.map((section) => (
              <button
                key={section}
                onClick={() => setActiveSection(section)}
                className={`rounded-xl px-5 py-3 text-left text-sm transition ${
                  activeSection === section
                    ? "bg-emerald-400 font-semibold text-black"
                    : "border border-white/10 text-zinc-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                {section}
              </button>
            ))}
          </aside>

          <section className="min-w-0">
            {activeSection === "Profile" && <ProfileManager />}
            {activeSection === "Projects" && <ProjectsManager />}
            {activeSection === "Skills" && <SkillsManager />}
            {activeSection === "Blogs" && <BlogsManager />}
            {activeSection === "Testimonials" && <TestimonialsManager />}
            {activeSection === "Settings" && <SettingsManager />}
          </section>
        </div>
      </div>
    </main>
  );
}
