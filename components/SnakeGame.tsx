
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Point = { x: number; y: number };
type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

const SIZE = 15;
const INITIAL_SNAKE: Point[] = [
  { x: 7, y: 7 },
  { x: 6, y: 7 },
  { x: 5, y: 7 },
];

const START_DIRECTION: Direction = "RIGHT";

function randomFood(snake: Point[]): Point {
  let food: Point;

  do {
    food = {
      x: Math.floor(Math.random() * SIZE),
      y: Math.floor(Math.random() * SIZE),
    };
  } while (snake.some((part) => part.x === food.x && part.y === food.y));

  return food;
}

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>(() => randomFood(INITIAL_SNAKE));
  const [direction, setDirection] = useState<Direction>(START_DIRECTION);
  const [score, setScore] = useState(0);
  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const directionRef = useRef<Direction>(START_DIRECTION);

  const resetGame = useCallback(() => {
    setSnake(INITIAL_SNAKE);
    setFood(randomFood(INITIAL_SNAKE));
    setDirection(START_DIRECTION);
    directionRef.current = START_DIRECTION;
    setScore(0);
    setGameOver(false);
    setStarted(true);
  }, []);

  const changeDirection = useCallback((next: Direction) => {
    const current = directionRef.current;

    const opposite: Record<Direction, Direction> = {
      UP: "DOWN",
      DOWN: "UP",
      LEFT: "RIGHT",
      RIGHT: "LEFT",
    };

    if (opposite[current] !== next) {
      directionRef.current = next;
      setDirection(next);
    }
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const keys: Record<string, Direction> = {
        ArrowUp: "UP",
        ArrowDown: "DOWN",
        ArrowLeft: "LEFT",
        ArrowRight: "RIGHT",
        w: "UP",
        s: "DOWN",
        a: "LEFT",
        d: "RIGHT",
      };

      const next = keys[event.key];

      if (next) {
        event.preventDefault();
        changeDirection(next);
      }

      if (event.key === "Enter" && (!started || gameOver)) {
        resetGame();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [changeDirection, started, gameOver, resetGame]);

  useEffect(() => {
    if (!started || gameOver) return;

    const timer = window.setInterval(() => {
      setSnake((currentSnake) => {
        const head = currentSnake[0];
        const nextHead: Point = { ...head };

        switch (directionRef.current) {
          case "UP":
            nextHead.y -= 1;
            break;
          case "DOWN":
            nextHead.y += 1;
            break;
          case "LEFT":
            nextHead.x -= 1;
            break;
          case "RIGHT":
            nextHead.x += 1;
            break;
        }

        const ateFood = nextHead.x === food.x && nextHead.y === food.y;
        const body = ateFood ? currentSnake : currentSnake.slice(0, -1);

        const hitWall =
          nextHead.x < 0 ||
          nextHead.x >= SIZE ||
          nextHead.y < 0 ||
          nextHead.y >= SIZE;

        const hitBody = body.some(
          (part) => part.x === nextHead.x && part.y === nextHead.y
        );

        if (hitWall || hitBody) {
          setGameOver(true);
          return currentSnake;
        }

        const nextSnake = [nextHead, ...currentSnake.slice(0, ateFood ? undefined : -1)];

        if (ateFood) {
          setScore((value) => value + 10);
          setFood(randomFood(nextSnake));
        }

        return nextSnake;
      });
    }, 140);

    return () => window.clearInterval(timer);
  }, [started, gameOver, food]);

  return (
    <section id="snake" className="py-20">
      <div className="mb-10 text-center">
        <p className="mb-3 text-xs font-semibold tracking-[0.3em] text-emerald-400">
          TAKE A BREAK
        </p>
        <h2 className="text-3xl font-bold text-white md:text-4xl">
          A Little Game<span className="text-emerald-400">.</span>
        </h2>
        <p className="mt-3 text-sm text-zinc-400">
          A classic Snake game. Can you beat your high score?
        </p>
      </div>

      <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-white/[0.03] p-5">
        <div className="mb-5 flex items-center justify-between">
          <span className="text-xs tracking-widest text-zinc-500">SCORE</span>
          <span className="text-xl font-bold text-emerald-400">{score}</span>
        </div>

        <div
          className="relative mx-auto grid aspect-square w-full max-w-[330px] overflow-hidden rounded-xl border border-white/10 bg-[#101713]"
          style={{
            gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${SIZE}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: SIZE * SIZE }, (_, index) => {
            const x = index % SIZE;
            const y = Math.floor(index / SIZE);

            const isSnake = snake.some((part) => part.x === x && part.y === y);
            const isHead = snake[0].x === x && snake[0].y === y;
            const isFood = food.x === x && food.y === y;

            return (
              <div
                key={index}
                className={`flex items-center justify-center border-[0.5px] border-white/[0.025] ${
                  isHead
                    ? "rounded-sm bg-emerald-300"
                    : isSnake
                      ? "rounded-sm bg-emerald-600"
                      : isFood
                        ? "text-sm"
                        : ""
                }`}
              >
                {isFood ? "●" : ""}
                {isFood && <span className="sr-only">Food</span>}
              </div>
            );
          })}

          {(!started || gameOver) && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 p-5 text-center backdrop-blur-sm">
              <h3 className="text-2xl font-bold text-white">
                {gameOver ? "Game Over!" : "Ready to Play?"}
              </h3>
              <p className="mt-2 text-sm text-zinc-300">
                {gameOver
                  ? `You scored ${score} points.`
                  : "Collect the food and avoid the walls!"}
              </p>
              <button
                onClick={resetGame}
                className="mt-5 rounded-full bg-emerald-400 px-6 py-3 text-sm font-bold text-black transition hover:bg-emerald-300"
              >
                {gameOver ? "Play Again" : "Start Game"}
              </button>
            </div>
          )}
        </div>

        <p className="mt-5 text-center text-xs text-zinc-500">
          Use arrow keys or WASD to move
        </p>

        <div className="mx-auto mt-5 grid w-36 grid-cols-3 gap-2">
          <span />
          <button onClick={() => changeDirection("UP")} className="rounded-lg bg-white/10 py-3 text-white hover:bg-emerald-500/30">↑</button>
          <span />
          <button onClick={() => changeDirection("LEFT")} className="rounded-lg bg-white/10 py-3 text-white hover:bg-emerald-500/30">←</button>
          <button onClick={() => changeDirection("DOWN")} className="rounded-lg bg-white/10 py-3 text-white hover:bg-emerald-500/30">↓</button>
          <button onClick={() => changeDirection("RIGHT")} className="rounded-lg bg-white/10 py-3 text-white hover:bg-emerald-500/30">→</button>
        </div>
      </div>
    </section>
  );
}
