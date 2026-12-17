
"use client";

import { useMemo } from "react";

export default function ContributionGraph() {
  const weeks = useMemo(() => {
    return Array.from({ length: 26 }, (_, week) =>
      Array.from({ length: 7 }, (_, day) => {
        const value = (week * 7 + day * 13 + week * day * 3) % 5;
        return value;
      })
    );
  }, []);

  const colors = [
    "bg-zinc-800",
    "bg-emerald-950",
    "bg-emerald-800",
    "bg-emerald-500",
    "bg-emerald-300",
  ];

  return (
    <section className="mt-16">
      <div className="mb-7">
        <p className="mb-2 text-xs tracking-[0.2em] text-emerald-400 uppercase">
          06 / Activity
        </p>
        <h2 className="text-2xl font-semibold">
          Contribution graph
        </h2>
        <p className="mt-2 text-sm text-zinc-500">
          A visual representation of development activity.
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
        <div className="min-w-[540px]">
          <div className="mb-4 flex justify-between text-[10px] text-zinc-500">
            <span>Jan</span>
            <span>Feb</span>
            <span>Mar</span>
            <span>Apr</span>
            <span>May</span>
            <span>Jun</span>
          </div>

          <div className="flex gap-1.5">
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="flex flex-1 flex-col gap-1.5">
                {week.map((level, dayIndex) => (
                  <div
                    key={dayIndex}
                    title="Demo contribution activity"
                    className={`aspect-square w-full rounded-[3px] ${colors[level]} transition hover:ring-1 hover:ring-white`}
                  />
                ))}
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between">
            <span className="text-[10px] text-zinc-500">
              Demo visualization · Not live GitHub data
            </span>

            <div className="flex items-center gap-1.5">
              <span className="mr-1 text-[10px] text-zinc-500">
                Less
              </span>
              {colors.map((color) => (
                <div
                  key={color}
                  className={`h-3 w-3 rounded-[2px] ${color}`}
                />
              ))}
              <span className="ml-1 text-[10px] text-zinc-500">
                More
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
