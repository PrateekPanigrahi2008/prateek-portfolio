
"use client";

import { useRef, useState } from "react";

export default function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  async function toggleMusic() {
    const audio = audioRef.current;

    if (!audio) return;

    if (playing) {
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
        src="/music/prateek-lofi-original.wav"
        loop
        preload="none"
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
          {playing ? "Now playing · Lo-fi" : "Lo-fi soundtrack"}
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
