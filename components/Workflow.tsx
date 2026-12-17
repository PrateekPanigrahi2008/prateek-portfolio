
"use client";

import { useEffect, useState } from "react";

const stages = [
  {
    name: "Ideate",
    icon: "✳",
    status: "DISCOVERY",
    description:
      "Every meaningful project starts with an idea. I explore problems, understand user needs and identify opportunities to build something useful.",
    activity: "Research problems, brainstorm ideas and define goals.",
  },
  {
    name: "Architect",
    icon: "▤",
    status: "PLANNING",
    description:
      "I plan the structure before writing code. Choosing the right technologies and designing the system helps create a strong foundation.",
    activity: "Plan architecture, select technologies and design APIs.",
  },
  {
    name: "Build",
    icon: "</>",
    status: "DEVELOPMENT",
    description:
      "This is where ideas turn into working software. I develop features, write code, integrate systems and solve technical challenges.",
    activity: "Write code, develop features and integrate components.",
  },
  {
    name: "Preview",
    icon: "◎",
    status: "VALIDATION",
    description:
      "I test what I've built, identify issues and refine the experience to make the product more reliable and useful.",
    activity: "Test functionality, debug and improve the product.",
  },
  {
    name: "Ship",
    icon: "↗",
    status: "DELIVERY",
    description:
      "A project becomes meaningful when people can use it. I prepare the final build, deploy it and continue improving it.",
    activity: "Deploy, monitor, maintain and iterate.",
  },
];

export default function Workflow() {
  const [active, setActive] = useState(1);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;

    const interval = window.setInterval(() => {
      setActive((current) => (current + 1) % stages.length);
    }, 3000);

    return () => window.clearInterval(interval);
  }, [paused]);

  const current = stages[active];

  return (
    <section
      className="mt-16"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setPaused(false);
        }
      }}
    >
      <div className="mb-8">
        <p className="mb-2 text-xs tracking-[0.2em] text-emerald-400 uppercase">
          03 / How I work
        </p>
        <h2 className="text-2xl font-semibold">Workflow</h2>
      </div>

      {/* Workflow stages */}
      <div className="relative grid grid-cols-5 gap-1 sm:gap-4">
        {stages.map((stage, index) => (
          <button
            key={stage.name}
            onClick={() => {
              setActive(index);
              setPaused(true);
            }}
            aria-label={`Show ${stage.name} stage`}
            aria-pressed={active === index}
            className="group flex flex-col items-center text-center"
          >
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-full border text-lg transition-all duration-500 sm:h-16 sm:w-16 sm:text-xl ${
                active === index
                  ? "scale-110 border-emerald-400 bg-emerald-400/10 text-emerald-300 shadow-[0_0_25px_rgba(52,211,153,0.2)]"
                  : "border-zinc-800 bg-zinc-900/70 text-zinc-500 group-hover:border-emerald-400/50 group-hover:text-emerald-300"
              }`}
            >
              {stage.icon}
            </div>

            <span
              className={`mt-3 text-[10px] transition-colors duration-300 sm:text-sm ${
                active === index
                  ? "font-semibold text-emerald-300"
                  : "text-zinc-500"
              }`}
            >
              {stage.name}
            </span>
          </button>
        ))}
      </div>

      {/* Progress line */}
      <div className="mt-5 grid grid-cols-5 gap-2">
        {stages.map((stage, index) => (
          <div
            key={stage.name}
            className="h-[3px] overflow-hidden rounded-full bg-zinc-800"
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                index <= active ? "w-full bg-emerald-400" : "w-0"
              }`}
            />
          </div>
        ))}
      </div>

      {/* Active stage information */}
      <div
        key={active}
        className="mt-7 animate-in fade-in duration-500 rounded-xl border border-zinc-800 bg-zinc-900/40 p-6 sm:p-8"
      >
        <div className="flex items-center gap-3">
          <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[10px] font-semibold tracking-wider text-emerald-300">
            {current.status}
          </span>

          <span className="text-sm text-zinc-500">
            Stage 0{active + 1} / 05
          </span>
        </div>

        <h3 className="mt-5 text-xl font-semibold">
          {current.name}
        </h3>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-400">
          {current.description}
        </p>

        <div className="mt-6 border-t border-zinc-800 pt-5">
          <p className="text-xs text-zinc-500">
            WHAT HAPPENS HERE
          </p>

          <p className="mt-2 text-sm text-emerald-300">
            {current.activity}
          </p>
        </div>

        <div className="mt-7 flex justify-between">
          <button
            onClick={() => {
              setActive((current) => Math.max(0, current - 1));
              setPaused(true);
            }}
            disabled={active === 0}
            className="rounded-lg border border-zinc-700 px-4 py-2 text-xs text-zinc-300 transition hover:border-emerald-400 disabled:cursor-not-allowed disabled:opacity-30"
          >
            ← Previous
          </button>

          <button
            onClick={() => {
              setActive((current) => Math.min(4, current + 1));
              setPaused(true);
            }}
            disabled={active === 4}
            className="rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-black transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-30"
          >
            Next →
          </button>
        </div>

        <p className="mt-5 text-[10px] tracking-wider text-zinc-600">
          {paused ? "PAUSED · MOVE POINTER AWAY TO RESUME" : "AUTO PLAYING"}
        </p>
      </div>
    </section>
  );
}
