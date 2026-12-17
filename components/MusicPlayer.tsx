
"use client";

import { useEffect, useRef, useState } from "react";

export default function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    let started = false;

    const removeListeners = () => {
      window.removeEventListener("pointerdown", startMusic);
      window.removeEventListener("keydown", startMusic);
      window.removeEventListener("scroll", startMusic);
      window.removeEventListener("touchstart", startMusic);
    };

    const startMusic = async () => {
      if (started || !audio.paused) return;

      try {
        await audio.play();
        started = true;
        removeListeners();
      } catch {
        // Browser may block autoplay until user interaction.
      }
    };

    // Attempt autoplay immediately.
    void startMusic();

    // Retry after visitor interaction.
    window.addEventListener("pointerdown", startMusic);
    window.addEventListener("keydown", startMusic);
    window.addEventListener("scroll", startMusic, { passive: true });
    window.addEventListener("touchstart", startMusic, { passive: true });

    return () => {
      removeListeners();
    };
  }, []);

  async function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
    } else {
      try {
        await audio.play();
      } catch (error) {
        console.error("Audio playback failed:", error);
      }
    }
  }

  return (
    <div className="flex items-center gap-3 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-2 backdrop-blur-xl">
      <audio
        ref={audioRef}
        src="/music/synthwave-vocal-pop.mp3"
        autoPlay
        loop
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />

      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-400">
        <span className={playing ? "animate-pulse" : ""}>♫</span>
      </div>

      <div className="hidden sm:block">
        <p className="text-xs font-medium text-zinc-200">
          Prateek's playlist
        </p>

        <p className="text-[10px] text-zinc-500">
          {playing
            ? "Now playing · Synthwave Vocal Pop"
            : "Synthwave Vocal Pop"}
        </p>
      </div>

      <button
        onClick={toggleMusic}
        aria-label={playing ? "Pause music" : "Play music"}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-400 text-black transition hover:bg-emerald-300"
      >
        {playing ? "Ⅱ" : "▶"}
      </button>
    </div>
  );
}
