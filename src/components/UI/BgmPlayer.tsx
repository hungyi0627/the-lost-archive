"use client";

import { useEffect, useRef, useState } from "react";

interface BgmPlayerProps {
  active: boolean; // 進入故事模式後才開始播放（避開瀏覽器自動播放限制）
  track: "calm" | "epic";
}

const MAX_VOLUME = 0.45;

export default function BgmPlayer({ active, track }: BgmPlayerProps) {
  const [muted, setMuted] = useState(false);
  const calmRef = useRef<HTMLAudioElement | null>(null);
  const epicRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  // 初始化兩首音軌
  useEffect(() => {
    const calm = new Audio("./audio/bgm_calm.mp3");
    const epic = new Audio("./audio/bgm_epic.mp3");

    calm.loop = true;
    epic.loop = true;
    calm.volume = 0;
    epic.volume = 0;

    calmRef.current = calm;
    epicRef.current = epic;

    return () => {
      if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
      calm.pause();
      epic.pause();
      calmRef.current = null;
      epicRef.current = null;
    };
  }, []);

  // 依據章節與靜音狀態平滑淡入淡出切換
  useEffect(() => {
    const calm = calmRef.current;
    const epic = epicRef.current;
    if (!calm || !epic) return;

    if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);

    if (!active || muted) {
      calm.pause();
      epic.pause();
      return;
    }

    const target = track === "epic" ? epic : calm;
    const other = track === "epic" ? calm : epic;

    target.play().catch(() => {});

    fadeTimerRef.current = window.setInterval(() => {
      let done = true;

      if (target.volume < MAX_VOLUME) {
        target.volume = Math.min(MAX_VOLUME, target.volume + 0.03);
        done = false;
      }

      if (other.volume > 0) {
        other.volume = Math.max(0, other.volume - 0.03);
        done = false;
      } else {
        other.pause();
      }

      if (done && fadeTimerRef.current) {
        clearInterval(fadeTimerRef.current);
      }
    }, 60);

    return () => {
      if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
    };
  }, [active, track, muted]);

  if (!active) return null;

  return (
    <button
      onClick={() => setMuted((prev) => !prev)}
      className="fixed bottom-6 right-6 z-30 cursor-pointer border border-[#EFE3D0]/25 bg-black/50 px-3 py-1.5 font-mono text-[10px] tracking-[0.25em] text-[#EFE3D0]/75 uppercase backdrop-blur-sm transition hover:border-[#C87A3B] hover:text-[#EFE3D0]"
    >
      [ {muted ? "BGM: OFF" : "BGM: ON"} ]
    </button>
  );
}