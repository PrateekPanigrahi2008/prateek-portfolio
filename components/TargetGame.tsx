
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";

type Orb = {
  x: number;
  y: number;
  vx: number;
  vy: number;
};

const WIDTH = 1200;
const HEIGHT = 440;
const LAUNCHER = { x: 190, y: 300 };
const MAX_SHOTS = 5;

export default function TargetGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragging = useRef(false);
  const dragPoint = useRef({ ...LAUNCHER });
  const orb = useRef<Orb | null>(null);
  const scoreRef = useRef(0);
  const shotsRef = useRef(0);
  const gameOverRef = useRef(false);

  const [score, setScore] = useState(0);
  const [shots, setShots] = useState(0);
  const [message, setMessage] = useState(
    "Drag the glowing orb backwards, then release to launch."
  );
  const [gameOver, setGameOver] = useState(false);

  const restart = useCallback(() => {
    scoreRef.current = 0;
    shotsRef.current = 0;
    gameOverRef.current = false;
    orb.current = null;
    dragging.current = false;
    dragPoint.current = { ...LAUNCHER };

    setScore(0);
    setShots(0);
    setGameOver(false);
    setMessage("Drag the glowing orb backwards, then release to launch.");
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    if (!canvas || !ctx) return;

    let animationId = 0;
    let lastTime = 0;
    let elapsed = 0;

    const drawTarget = (x: number, y: number) => {
      ctx.save();
      ctx.shadowColor = "#a78bfa";
      ctx.shadowBlur = 28;

      [42, 32, 22, 11, 5].forEach((radius, index) => {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = [
          "#f5f3ff",
          "#a78bfa",
          "#6d28d9",
          "#f5f3ff",
          "#6d28d9",
        ][index];
        ctx.fill();
      });

      ctx.shadowBlur = 0;
      ctx.restore();
    };

    const draw = (time: number) => {
      const delta = Math.min((time - (lastTime || time)) / 16.67, 2);
      lastTime = time;
      elapsed += delta;

      ctx.clearRect(0, 0, WIDTH, HEIGHT);

      const background = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
      background.addColorStop(0, "#171126");
      background.addColorStop(0.5, "#100d1b");
      background.addColorStop(1, "#1b1430");
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Subtle stars
      for (let i = 0; i < 55; i++) {
        const x = (i * 137) % WIDTH;
        const y = 25 + ((i * 71) % 350);

        ctx.fillStyle = "#c4b5fd";
        ctx.globalAlpha = 0.2 + (i % 4) * 0.12;
        ctx.fillRect(x, y, 2, 2);
      }
      ctx.globalAlpha = 1;

      // Decorative translucent panels
      ctx.strokeStyle = "rgba(196,181,253,0.07)";
      ctx.lineWidth = 1;
      ctx.strokeRect(35, 30, 270, 115);
      ctx.strokeRect(895, 285, 260, 100);

      // Ground line
      ctx.strokeStyle = "rgba(196,181,253,0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(45, 355);
      ctx.lineTo(WIDTH - 45, 355);
      ctx.stroke();

      // Moving target
      const targetX = 940 + Math.sin(elapsed * 0.014) * 125;
      const targetY = 205 + Math.sin(elapsed * 0.021) * 38;
      drawTarget(targetX, targetY);

      // Launcher
      ctx.save();
      ctx.shadowColor = "#a78bfa";
      ctx.shadowBlur = 18;
      ctx.fillStyle = "#a78bfa";
      ctx.beginPath();
      ctx.arc(LAUNCHER.x, LAUNCHER.y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = "#c4b5fd";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(LAUNCHER.x - 20, LAUNCHER.y + 25);
      ctx.lineTo(LAUNCHER.x + 20, LAUNCHER.y + 25);
      ctx.stroke();

      // Aiming guide
      if (dragging.current) {
        const dx = LAUNCHER.x - dragPoint.current.x;
        const dy = LAUNCHER.y - dragPoint.current.y;

        ctx.setLineDash([8, 8]);
        ctx.strokeStyle = "#c4b5fd";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(LAUNCHER.x, LAUNCHER.y);
        ctx.lineTo(
          LAUNCHER.x + dx * 2.5,
          LAUNCHER.y + dy * 2.5
        );
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "#c4b5fd";
        ctx.beginPath();
        ctx.arc(
          dragPoint.current.x,
          dragPoint.current.y,
          9,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      // Moving orb
      if (orb.current) {
        const projectile = orb.current;

        projectile.x += projectile.vx * delta;
        projectile.y += projectile.vy * delta;
        projectile.vy += 0.16 * delta;
        projectile.vx *= Math.pow(0.999, delta);

        ctx.save();
        ctx.shadowColor = "#c4b5fd";
        ctx.shadowBlur = 25;
        ctx.fillStyle = "#f5eaff";
        ctx.beginPath();
        ctx.arc(projectile.x, projectile.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const distance = Math.hypot(
          projectile.x - targetX,
          projectile.y - targetY
        );

        if (distance < 42) {
          const points =
            distance < 13 ? 100 : distance < 27 ? 50 : 25;

          scoreRef.current += points;
          setScore(scoreRef.current);

          setMessage(
            points === 100
              ? "Perfect bullseye! +100 points!"
              : `Target hit! +${points} points!`
          );

          orb.current = null;
        } else if (
          projectile.x > WIDTH + 30 ||
          projectile.x < -30 ||
          projectile.y > HEIGHT + 30 ||
          projectile.y < -100
        ) {
          orb.current = null;
          setMessage("Missed! Adjust your aim and try again.");
        }
      }

      if (
        shotsRef.current >= MAX_SHOTS &&
        !orb.current &&
        !dragging.current &&
        !gameOverRef.current
      ) {
        gameOverRef.current = true;
        setGameOver(true);
        setMessage("Round complete! Can you beat your score?");
      }

      animationId = requestAnimationFrame(draw);
    };

    animationId = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(animationId);
  }, []);

  const getPoint = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();

    return {
      x: ((event.clientX - rect.left) / rect.width) * WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * HEIGHT,
    };
  };

  const handlePointerDown = (
    event: PointerEvent<HTMLCanvasElement>
  ) => {
    if (
      gameOverRef.current ||
      orb.current ||
      shotsRef.current >= MAX_SHOTS
    ) {
      return;
    }

    const point = getPoint(event);

    if (Math.hypot(point.x - LAUNCHER.x, point.y - LAUNCHER.y) > 75) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    dragging.current = true;
    dragPoint.current = point;
  };

  const handlePointerMove = (
    event: PointerEvent<HTMLCanvasElement>
  ) => {
    if (!dragging.current) return;

    const point = getPoint(event);

    dragPoint.current = {
      x: Math.max(65, Math.min(LAUNCHER.x + 60, point.x)),
      y: Math.max(70, Math.min(HEIGHT - 45, point.y)),
    };
  };

  const handlePointerUp = () => {
    if (!dragging.current) return;

    dragging.current = false;

    const dx = LAUNCHER.x - dragPoint.current.x;
    const dy = LAUNCHER.y - dragPoint.current.y;

    if (Math.hypot(dx, dy) < 12) {
      setMessage("Pull back a little further to launch.");
      return;
    }

    orb.current = {
      x: LAUNCHER.x,
      y: LAUNCHER.y,
      vx: dx * 0.105,
      vy: dy * 0.105,
    };

    shotsRef.current += 1;
    setShots(shotsRef.current);
    setMessage("Your energy orb is on its way...");
  };

  return (
    <section
      id="game"
      className="relative w-full overflow-hidden px-5 pb-12 pt-16 sm:px-12 sm:pb-16 sm:pt-20"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-10 text-center">
          <p className="mb-3 text-xs font-semibold tracking-[0.3em] text-purple-300">
            TAKE A BREAK
          </p>

          <h2 className="text-3xl font-bold text-white md:text-5xl">
            The Perfect Shot<span className="text-purple-300">.</span>
          </h2>

          <p className="mt-3 text-sm text-zinc-400">
            Aim, launch and hit the moving target.
          </p>
        </div>

        <div className="w-full overflow-hidden rounded-2xl border border-violet-200/15 bg-[#100d1b]/60 p-3 shadow-[0_20px_100px_rgba(139,92,246,0.12)] backdrop-blur-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between px-2">
            <div>
              <p className="text-[10px] tracking-[0.2em] text-zinc-400">
                YOUR SCORE
              </p>
              <p className="text-3xl font-bold text-purple-200">
                {score}
              </p>
            </div>

            <div className="text-right">
              <p className="text-[10px] tracking-[0.2em] text-zinc-400">
                ATTEMPTS
              </p>
              <p className="text-xl font-semibold text-white">
                {shots}/{MAX_SHOTS}
              </p>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            width={WIDTH}
            height={HEIGHT}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="block aspect-[1200/440] w-full touch-none rounded-xl border border-violet-200/10"
          />

          <div className="flex flex-wrap items-center justify-between gap-4 px-2 pt-5">
            <p className="text-xs text-zinc-300" aria-live="polite">
              {message}
            </p>

            <button
              onClick={restart}
              className="rounded-full border border-violet-300/40 px-6 py-2.5 text-xs font-semibold text-violet-100 transition hover:bg-violet-300/10"
            >
              {gameOver ? "Play again ↗" : "Restart ↻"}
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-zinc-400">
          Drag the glowing orb backwards, then release to launch it.
        </p>
      </div>
    </section>
  );
}
