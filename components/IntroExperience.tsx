
"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
};

const RUN_FRAMES = [
  "run_1.png",
  "run_2.png",
  "run_3.png",
  "run_4.png",
  "run_5.png",
];

const JUMP_FRAMES = [
  "jump_1.png",
  "jump_2.png",
  "jump_3.png",
  "jump_4.png",
];

export default function IntroExperience({ children }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [finished, setFinished] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("prateek-loader-v4") === "done") {
        setFinished(true);
        return;
      }
    } catch {}

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    if (!canvas || !ctx) return;

    const W = 960;
    const H = 420;
    const GROUND = 320;
    const DURATION = 4000;

    const images: HTMLImageElement[] = [];
    const allFrames = [...RUN_FRAMES, ...JUMP_FRAMES];

    allFrames.forEach((file) => {
      const img = new Image();
      img.src = `/game/${file}`;
      images.push(img);
    });

    let animationId = 0;
    let transitionTimer: ReturnType<typeof setTimeout>;
    let startTime = 0;
    let lastTime = 0;
    let distance = 0;
    let jumpHeight = 0;
    let jumpVelocity = 0;
    let jumping = false;
    let runFrame = 0;
    let obstacles = [560, 920, 1280, 1640, 2000, 2360];
    let finishedLoading = false;

    const draw = (timestamp: number) => {
      if (!startTime) startTime = timestamp;

      const delta = Math.min(timestamp - (lastTime || timestamp), 35);
      lastTime = timestamp;

      const elapsed = timestamp - startTime;
      const progress = Math.min(100, (elapsed / DURATION) * 100);

      distance += delta * 0.24;
      runFrame += delta;

      // Automatic jumping
      const obstacleAhead = obstacles.some(
        (position) =>
          position - distance > 100 &&
          position - distance < 205
      );

      if (obstacleAhead && !jumping && jumpHeight === 0) {
        jumping = true;
        jumpVelocity = 10.5;
      }

      if (jumping) {
        jumpHeight += jumpVelocity * (delta / 16);
        jumpVelocity -= 0.43 * (delta / 16);

        if (jumpHeight <= 0) {
          jumpHeight = 0;
          jumpVelocity = 0;
          jumping = false;
        }
      }

      // Background
      const gradient = ctx.createLinearGradient(0, 0, 0, H);
      gradient.addColorStop(0, "#07151b");
      gradient.addColorStop(1, "#0a2923");

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, W, H);

      // Stars
      for (let i = 0; i < 45; i++) {
        const x = ((i * 137 - distance * 0.12) % W + W) % W;
        const y = 35 + ((i * 67) % 180);

        ctx.fillStyle = "#8affca";
        ctx.globalAlpha = 0.25 + (i % 4) * 0.12;
        ctx.fillRect(x, y, 2, 2);
      }

      ctx.globalAlpha = 1;

      // Moon
      ctx.fillStyle = "#b1ffe0";
      ctx.shadowColor = "#50ffb5";
      ctx.shadowBlur = 25;
      ctx.beginPath();
      ctx.arc(800, 95, 35, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Hills
      ctx.fillStyle = "#0b3833";
      ctx.beginPath();
      ctx.moveTo(0, GROUND);

      for (let x = 0; x <= W; x += 40) {
        const y =
          245 +
          Math.sin((x + distance * 0.18) * 0.012) * 35;

        ctx.lineTo(x, y);
      }

      ctx.lineTo(W, GROUND);
      ctx.closePath();
      ctx.fill();

      // Ground
      ctx.fillStyle = "#153d30";
      ctx.fillRect(0, GROUND, W, H - GROUND);

      ctx.fillStyle = "#48d786";
      ctx.fillRect(0, GROUND, W, 5);

      for (let i = 0; i < 35; i++) {
        const x = ((i * 38 - distance * 1.4) % W + W) % W;

        ctx.fillStyle = "#376b4c";
        ctx.fillRect(x, GROUND + 30 + (i % 3) * 20, 13, 4);
      }

      // Obstacles
      obstacles.forEach((position) => {
        const x = position - distance;

        if (x < -40 || x > W + 40) return;

        ctx.fillStyle = "#5ce58d";
        ctx.strokeStyle = "#b1ffb9";
        ctx.lineWidth = 2;

        ctx.fillRect(x + 12, GROUND - 48, 17, 48);
        ctx.fillRect(x, GROUND - 34, 13, 9);
        ctx.fillRect(x, GROUND - 43, 7, 16);
        ctx.fillRect(x + 29, GROUND - 27, 13, 9);
        ctx.fillRect(x + 35, GROUND - 39, 7, 19);

        ctx.strokeRect(x + 12, GROUND - 48, 17, 48);
      });

      obstacles = obstacles.filter(
        (position) => position - distance > -60
      );

      if (
        obstacles.length === 0 ||
        obstacles[obstacles.length - 1] - distance < W
      ) {
        obstacles.push(distance + W + 350);
      }

      // Character animation
      let spriteIndex: number;

      if (jumping || jumpHeight > 0) {
        spriteIndex =
          RUN_FRAMES.length +
          Math.min(3, Math.floor(jumpHeight / 35));
      } else {
        spriteIndex =
          Math.floor(runFrame / 105) % RUN_FRAMES.length;
      }

      const sprite = images[spriteIndex];
      const playerY = GROUND - 7 - jumpHeight;

      if (sprite?.complete && sprite.naturalWidth > 0) {
        const height = 105;
        const scale = height / sprite.height;
        const width = sprite.width * scale;

        ctx.drawImage(
          sprite,
          135,
          playerY - height,
          width,
          height
        );
      } else {
        ctx.fillStyle = "#121b20";
        ctx.fillRect(150, playerY - 75, 40, 65);
        ctx.strokeStyle = "#55ffb6";
        ctx.strokeRect(150, playerY - 75, 40, 65);
      }

      // Branding
      ctx.font = "bold 18px monospace";
      ctx.fillStyle = "#7dffc1";
      ctx.textAlign = "left";
      ctx.fillText("PRATEEK.EXE", 35, 42);

      ctx.font = "11px monospace";
      ctx.fillStyle = "#9abdaf";
      ctx.fillText("PORTFOLIO LOADING...", 35, 61);

      // Progress bar
      ctx.fillStyle = "#173c30";
      ctx.beginPath();
      ctx.roundRect(280, 370, 400, 9, 5);
      ctx.fill();

      ctx.fillStyle = "#55f5a5";
      ctx.beginPath();
      ctx.roundRect(
        280,
        370,
        400 * (progress / 100),
        9,
        5
      );
      ctx.fill();

      ctx.font = "12px monospace";
      ctx.fillStyle = "#c7ffe3";
      ctx.textAlign = "center";

      ctx.fillText(
        `LOADING EXPERIENCE ${Math.floor(progress)}%`,
        W / 2,
        402
      );

      // Start the transition only once
      if (elapsed >= DURATION && !finishedLoading) {
        finishedLoading = true;

        try {
          sessionStorage.setItem("prateek-loader-v4", "done");
        } catch {}

        setExiting(true);

        transitionTimer = setTimeout(() => {
          setFinished(true);
        }, 600);

        return;
      }

      animationId = requestAnimationFrame(draw);
    };

    animationId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animationId);
      clearTimeout(transitionTimer);
    };
  }, []);

  return (
    <>
      {/* Dashboard stays mounted underneath the intro */}
      <div
        className={`min-h-screen transition-all duration-[1000ms] ease-out ${
          finished
            ? "translate-y-0 scale-100 opacity-100"
            : "pointer-events-none translate-y-3 scale-[1.015] opacity-0"
        }`}
      >
        {children}
      </div>

      {/* Loading screen */}
      {!finished && (
        <main
          className={`fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-[#020b0d] px-4 transition-all duration-[900ms] ease-in-out ${
            exiting
              ? "scale-[1.04] opacity-0"
              : "scale-100 opacity-100"
          }`}
        >
          <div className="w-full max-w-[1100px]">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="font-mono text-sm font-bold tracking-[0.2em] text-emerald-300">
                  PRATEEK.EXE
                </p>

                <p className="mt-1 font-mono text-[10px] tracking-widest text-emerald-100/50">
                  PERSONAL DEVELOPER PORTFOLIO
                </p>
              </div>

              <span className="font-mono text-xs tracking-widest text-emerald-300/70">
                INITIALIZING...
              </span>
            </div>

            <div className="overflow-hidden rounded-xl border border-emerald-400/20 shadow-[0_0_70px_rgba(16,185,129,0.10)]">
              <canvas
                ref={canvasRef}
                width={960}
                height={420}
                className="block aspect-[16/7] w-full"
              />
            </div>

            <p className="mt-5 text-center font-mono text-[10px] tracking-[0.25em] text-emerald-100/40">
              A DEVELOPER'S JOURNEY THROUGH CODE, PROJECTS & IDEAS
            </p>
          </div>
        </main>
      )}
    </>
  );
}
