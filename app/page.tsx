
import type { Metadata } from "next";
import MusicPlayer from "@/components/MusicPlayer";
import ProjectCarousel from "@/components/ProjectCarousel";
import Workflow from "@/components/Workflow";
import ProcessDiagram from "@/components/ProcessDiagram";
import Testimonials from "@/components/Testimonials";
import ContributionGraph from "@/components/ContributionGraph";
import BlogSection from "@/components/BlogSection";
import TargetGame from "@/components/TargetGame";
import { createClient } from "@/lib/supabase-server";
export const instant = false;
const SITE_URL = "https://prateekpanigrahi.cv";
const OG_IMAGE = `${SITE_URL}/og-image.png`;
const WHATSAPP_URL = "https://wa.me/917205436717";

const defaultSkills = [
  "Java", "Python", "JavaScript", "TypeScript", "React", "Next.js",
  "Node.js", "HTML", "CSS", "Tailwind CSS", "MySQL", "Git & GitHub",
];

const navItems = [
  ["About", "#about"],
  ["Projects", "#projects"],
  ["Journey", "#journey"],
  ["Blog", "#blog"],
  ["Contact", "#contact"],
];

type Profile = {
  name?: string;
  role?: string;
  bio?: string;
  location?: string;
  github?: string;
  linkedin?: string;
  email?: string;
  image_url?: string;
};

type Settings = {
  site_title?: string;
  seo_description?: string;
  favicon_url?: string;
  github?: string;
  linkedin?: string;
  footer_text?: string;
  maintenance_mode?: boolean;
};

const defaultProfile: Profile = {
  name: "Prateek",
  role: "Computer Science Engineering Student",
  bio: "I'm Prateek, a Computer Science Engineering student at ITER SOA. I'm exploring software development, learning new technologies, and building projects that solve practical problems. I'm especially interested in full stack development and continuously improving through hands-on experience.",
  location: "India",
  github: "",
  linkedin: "",
  email: "",
  image_url: "",
};

export async function generateMetadata(): Promise<Metadata> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("portfolio_content")
    .select("content")
    .eq("id", "settings")
    .eq("is_published", true)
    .maybeSingle();

  const settings = data?.content as Settings | null;
  const title = settings?.site_title || "Prateek | Developer Portfolio";
  const description =
    settings?.seo_description ||
    "Prateek's personal portfolio showcasing projects, skills and software development journey.";

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    icons: settings?.favicon_url
      ? { icon: settings.favicon_url }
      : undefined,
    openGraph: {
      title,
      description,
      url: SITE_URL,
      siteName: "Prateek Portfolio",
      images: [{
        url: OG_IMAGE,
        width: 1672,
        height: 941,
        alt: "Prateek - Full Stack Developer",
      }],
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE],
    },
  };
}

export default async function Home() {
  const supabase = await createClient();

  const { data: settingsData } = await supabase
    .from("portfolio_content")
    .select("content")
    .eq("id", "settings")
    .eq("is_published", true)
    .maybeSingle();

  const settings = settingsData?.content as Settings | null;

  if (settings?.maintenance_mode === true) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080b0a] px-6 text-center text-zinc-200">
        <div className="max-w-lg">
          <p className="mb-4 text-sm font-semibold tracking-[0.3em] text-emerald-400">
            PRATEEK<span className="text-white">.</span>
          </p>
          <h1 className="text-4xl font-bold text-white md:text-5xl">
            Something exciting is coming.
          </h1>
          <p className="mt-5 text-base leading-8 text-zinc-400">
            My portfolio is currently undergoing maintenance.
            I'll be back soon. Thank you for your patience!
          </p>
          <div className="mx-auto mt-8 h-1 w-20 rounded-full bg-emerald-400" />
        </div>
      </main>
    );
  }

  const { data: profileData } = await supabase
    .from("portfolio_content")
    .select("content")
    .eq("id", "profile")
    .eq("is_published", true)
    .maybeSingle();

  const profile: Profile = {
    ...defaultProfile,
    ...(profileData?.content as Profile | null),
  };

  const { data: skillsData } = await supabase
    .from("portfolio_content")
    .select("content")
    .eq("id", "skills")
    .eq("is_published", true)
    .maybeSingle();

  const savedSkills = (
    skillsData?.content as { skills?: unknown } | null
  )?.skills;

  const skills: string[] = Array.isArray(savedSkills)
    ? savedSkills.filter(
        (skill): skill is string => typeof skill === "string"
      )
    : defaultSkills;

  const name = profile.name || defaultProfile.name!;
  const role = profile.role || defaultProfile.role!;
  const bio = profile.bio || defaultProfile.bio!;
  const location = profile.location || defaultProfile.location!;
  const github = settings?.github || profile.github;
  const linkedin = settings?.linkedin || profile.linkedin;

  return (
    <main className="min-h-screen overflow-x-clip bg-[#080b0a] text-zinc-200">
      <div className="mx-auto max-w-7xl px-5 py-6 md:px-10">

        {/* Navigation */}
        <header className="sticky top-4 z-50 mb-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#101512]/90 px-5 py-4 shadow-xl backdrop-blur-xl">
          <a href="#" className="text-xl font-black tracking-wider text-white">
            PRATEEK<span className="text-emerald-400">.</span>
          </a>
          <MusicPlayer />
          <nav className="hidden items-center gap-6 md:flex">
            {navItems.map(([navName, href]) => (
              <a
                key={navName}
                href={href}
                className="text-sm text-zinc-400 transition hover:text-emerald-400"
              >
                {navName}
              </a>
            ))}
          </nav>
        </header>

        {/* Main portfolio columns */}
        <div className="grid gap-8 lg:grid-cols-[300px_1fr]">

          {/* Profile sidebar */}
          <aside className="h-fit rounded-3xl border border-white/10 bg-[#101512] p-7 lg:sticky lg:top-32">
            <div className="mb-6 flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-emerald-400/20 bg-gradient-to-br from-emerald-500/20 via-purple-500/10 to-transparent">
              {profile.image_url ? (
                <img
                  src={profile.image_url}
                  alt={name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-7xl font-black text-emerald-300">
                  {name.charAt(0).toUpperCase()}.
                </span>
              )}
            </div>

            <p className="mb-2 text-xs font-semibold tracking-[0.3em] text-emerald-400">
              HELLO, I'M
            </p>
            <h1 className="text-3xl font-bold text-white">{name}</h1>
            <p className="mt-2 text-sm text-zinc-400">{role}</p>

            <div className="my-6 h-px bg-white/10" />
            <div className="space-y-4 text-sm">
              <div>
                <p className="text-xs text-zinc-500">CURRENTLY</p>
                <p className="mt-1 text-zinc-200">B.Tech CSE · ITER SOA</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">INTERESTED IN</p>
                <p className="mt-1 text-zinc-200">Full Stack Development</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500">BASED IN</p>
                <p className="mt-1 text-zinc-200">{location}</p>
              </div>
            </div>

            <div className="my-6 h-px bg-white/10" />
            <p className="mb-3 text-xs text-zinc-500">FIND ME ONLINE</p>
            <div className="flex flex-wrap gap-3 text-sm">
              {github && (
                <a href={github} target="_blank" rel="noreferrer"
                  className="text-zinc-300 hover:text-emerald-400">
                  GitHub ↗
                </a>
              )}
              {linkedin && (
                <a href={linkedin} target="_blank" rel="noreferrer"
                  className="text-zinc-300 hover:text-emerald-400">
                  LinkedIn ↗
                </a>
              )}
            </div>
          </aside>

          {/* Main content */}
          <div className="min-w-0">

            {/* About */}
            <section id="about"
              className="rounded-3xl border border-white/10 bg-[#101512] p-7 md:p-10">
              <p className="mb-4 text-xs font-semibold tracking-[0.3em] text-emerald-400">
                INTRODUCTION
              </p>
              <h2 className="max-w-3xl text-3xl font-bold leading-tight text-white md:text-5xl">
                Learning, building, and turning ideas into{" "}
                <span className="text-emerald-400">real-world solutions.</span>
              </h2>
              <p className="mt-7 max-w-2xl text-sm leading-8 text-zinc-400 md:text-base">
                {bio}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#projects"
                  className="rounded-full bg-emerald-400 px-6 py-3 text-sm font-semibold text-black transition hover:bg-emerald-300">
                  Explore my work
                </a>
                <a href="#contact"
                  className="rounded-full border border-white/15 px-6 py-3 text-sm font-semibold text-white transition hover:border-emerald-400">
                  Get in touch
                </a>
              </div>
            </section>

            {/* Projects */}
            <section id="projects" className="py-20">
              <div className="mb-8">
                <p className="mb-3 text-xs font-semibold tracking-[0.3em] text-emerald-400">
                  SELECTED WORK
                </p>
                <h2 className="text-3xl font-bold text-white md:text-4xl">
                  Projects<span className="text-emerald-400">.</span>
                </h2>
              </div>
              <ProjectCarousel />
            </section>

            {/* Journey */}
            <section id="journey" className="space-y-8">
              <Workflow />
              <ProcessDiagram />
            </section>

            {/* Skills */}
            <section className="py-20">
              <div className="mb-8">
                <p className="mb-3 text-xs font-semibold tracking-[0.3em] text-emerald-400">
                  WHAT I WORK WITH
                </p>
                <h2 className="text-3xl font-bold text-white md:text-4xl">
                  Skills & Technologies<span className="text-emerald-400">.</span>
                </h2>
              </div>
              <div className="flex flex-wrap gap-3">
                {skills.map((skill) => (
                  <span key={skill}
                    className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-300 transition hover:border-emerald-400/40 hover:text-emerald-300">
                    {skill}
                  </span>
                ))}
              </div>
            </section>

            <Testimonials />
            <ContributionGraph />
            <BlogSection />
          </div>
        </div>
      </div>

      {/* Shared full-width violet Contact + Game experience */}
      <div className="relative isolate mt-20 overflow-hidden bg-[#100d1b]">

        {/* Shared gradient background */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[linear-gradient(120deg,#171226_0%,#100d1b_48%,#171126_100%)]" />
          <div className="absolute -left-40 top-0 h-[550px] w-[650px] rounded-full bg-purple-700/15 blur-[130px]" />
          <div className="absolute -right-40 top-[35%] h-[600px] w-[700px] rounded-full bg-violet-600/15 blur-[150px]" />
          <div className="absolute left-[35%] top-[55%] h-[400px] w-[500px] rounded-full bg-indigo-500/10 blur-[130px]" />

          {/* Subtle violet glass panels */}
          <div className="absolute left-[4%] top-[12%] h-56 w-[38%] rounded-3xl border border-violet-300/[0.07] bg-violet-400/[0.025]" />
          <div className="absolute right-[5%] top-[42%] h-64 w-[34%] rounded-3xl border border-purple-300/[0.07] bg-purple-400/[0.025]" />
          <div className="absolute bottom-[5%] left-[22%] h-52 w-[55%] rounded-3xl border border-violet-300/[0.06] bg-violet-400/[0.02]" />
        </div>

        {/* Full-width Contact */}
        <section
          id="contact"
          className="relative w-full border-y border-violet-300/10 px-5 py-20 md:px-12 md:py-28"
        >
          <div className="mx-auto w-full max-w-7xl">
            <div className="mb-14 text-center">
              <p className="mb-5 text-xs font-semibold tracking-[0.3em] text-emerald-300">
                LET'S CONNECT
              </p>
              <h2 className="mx-auto max-w-2xl text-4xl font-bold leading-tight text-white md:text-6xl">
                Ready to build
                <br />
                something great?
              </h2>
            </div>

            <div className="grid w-full overflow-hidden rounded-2xl border border-violet-200/10 bg-[#100d1b]/55 shadow-[0_20px_100px_rgba(139,92,246,0.08)] backdrop-blur-sm md:grid-cols-2">
              <div className="border-b border-violet-200/10 p-7 md:border-b-0 md:border-r md:p-10">
                <h3 className="text-xl font-semibold text-white">Email Me</h3>
                <p className="mt-3 max-w-md text-sm leading-7 text-zinc-400">
                  For project inquiries, collaborations, or just a hello.
                  I'd be happy to hear from you.
                </p>
                {profile.email ? (
                  <a href={`mailto:${profile.email}`}
                    className="mt-6 inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.03] px-5 py-3 text-sm font-medium text-zinc-200 transition hover:border-violet-300 hover:text-white">
                    {profile.email} <span>↗</span>
                  </a>
                ) : (
                  <p className="mt-6 text-sm text-zinc-500">
                    Email details coming soon.
                  </p>
                )}
              </div>

              <div className="p-7 md:p-10">
                <h3 className="text-xl font-semibold text-white">WhatsApp Me</h3>
                <p className="mt-3 max-w-md text-sm leading-7 text-zinc-400">
                  Prefer a quick chat? Reach me directly on WhatsApp
                  for a faster conversation.
                </p>
                <a href={WHATSAPP_URL} target="_blank" rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-violet-200">
                  Message on WhatsApp <span>↗</span>
                </a>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap justify-center gap-3">
              {github && (
                <a href={github} target="_blank" rel="noreferrer"
                  className="rounded-full border border-violet-200/15 bg-white/[0.04] px-5 py-2.5 text-sm text-zinc-300 transition hover:border-violet-300 hover:text-white">
                  GitHub
                </a>
              )}
              {linkedin && (
                <a href={linkedin} target="_blank" rel="noreferrer"
                  className="rounded-full border border-violet-200/15 bg-white/[0.04] px-5 py-2.5 text-sm text-zinc-300 transition hover:border-violet-300 hover:text-white">
                  LinkedIn
                </a>
              )}
            </div>
          </div>
        </section>

        {/* Game shares the same violet background */}
        <TargetGame />

        <footer className="relative border-t border-violet-200/10 px-5 py-7 text-center text-xs text-zinc-400">
          {settings?.footer_text ||
            `© 2026 ${name}. Designed & built with care.`}
        </footer>
      </div>
    </main>
  );
}
