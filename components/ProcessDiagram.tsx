
"use client";

import { useEffect, useState } from "react";

const steps = [
  {
    title: "Idea",
    icon: "✳",
    detail: "Identify the problem, understand users and explore possible solutions.",
    tasks: ["Problem discovery", "Brainstorming", "Goal definition"],
  },
  {
    title: "Planning",
    icon: "▤",
    detail: "Define the requirements, choose the technology stack and plan the architecture.",
    tasks: ["Requirements analysis", "Tech stack selection", "System planning"],
  },
  {
    title: "Design",
    icon: "◇",
    detail: "Plan the user experience, interfaces and overall system structure.",
    tasks: ["User flows", "UI/UX design", "Database design"],
  },
  {
    title: "Implementation",
    icon: "</>",
    detail: "Develop features, connect components and bring the application to life.",
    tasks: ["Frontend development", "Backend development", "Integration"],
  },
  {
    title: "Deployment",
    icon: "↗",
    detail: "Test the application, deploy the final build and improve it through feedback.",
    tasks: ["Testing", "Deployment", "Maintenance"],
  },
];

export default function ProcessDiagram() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;

    const interval = window.setInterval(() => {
      setActive((current) => (current + 1) % steps.length);
    }, 3000);

    return () => window.clearInterval(interval);
  }, [paused]);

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
        <p className="mb-2 text-xs tracking-[0.2em] text-purple-400 uppercase">
          04 / My approach
        </p>

        <h2 className="text-2xl font-semibold">
          How I build things
        </h2>

        <p className="mt-2 text-sm text-zinc-500">
          A look into my development process.
        </p>
      </div>

      {/* Process nodes */}
      <div className="overflow-x-auto pb-4">
        <div className="flex min-w-[540px] items-start">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="flex flex-1 items-center"
            >
              <button
                onClick={() => {
                  setActive(index);
                  setPaused(true);
                }}
                aria-label={`Show ${step.title} stage`}
                aria-pressed={active === index}
                className="flex min-w-0 flex-1 flex-col items-center"
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-full border text-xl transition-all duration-500 ${
                    active === index
                      ? "scale-110 border-purple-400 bg-purple-500/15 text-purple-300 shadow-[0_0_25px_rgba(168,85,247,0.2)]"
                      : "border-emerald-500/40 bg-zinc-900 text-zinc-500 hover:border-purple-400"
                  }`}
                >
                  {step.icon}
                </div>

                <span
                  className={`mt-3 text-center text-[11px] transition-colors duration-300 ${
                    active === index
                      ? "font-semibold text-purple-300"
                      : "text-zinc-500"
                  }`}
                >
                  {step.title}
                </span>
              </button>

              {index !== steps.length - 1 && (
                <div className="mb-7 h-px flex-1 overflow-hidden bg-zinc-800">
                  <div
                    className={`h-full bg-gradient-to-r from-emerald-400 to-purple-500 transition-all duration-500 ${
                      index < active ? "w-full" : "w-0"
                    }`}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Selected process */}
      <div
        key={active}
        className="mt-5 animate-in fade-in duration-500 rounded-xl border border-zinc-800 bg-zinc-900/40 p-6 sm:p-8"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs tracking-widest text-emerald-400">
            PROCESS 0{active + 1}
          </span>

          <span className="text-xs text-zinc-500">
            {active + 1} of 5
          </span>
        </div>

        <h3 className="mt-5 text-xl font-semibold">
          {steps[active].title}
        </h3>

        <p className="mt-3 text-sm leading-7 text-zinc-400">
          {steps[active].detail}
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {steps[active].tasks.map((task) => (
            <div
              key={task}
              className="rounded-lg border border-zinc-800 bg-black/20 p-4"
            >
              <span className="text-xs text-emerald-300">↗</span>

              <p className="mt-2 text-xs text-zinc-400">
                {task}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-5 text-[10px] tracking-wider text-zinc-600">
          {paused ? "PAUSED · MOVE POINTER AWAY TO RESUME" : "AUTO PLAYING"}
        </p>
      </div>
    </section>
  );
}
