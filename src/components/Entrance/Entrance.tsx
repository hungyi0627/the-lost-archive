"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

interface EntranceProps {
  onEnter: () => void;
}

export default function Entrance({ onEnter }: EntranceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const sunRingRef = useRef<HTMLDivElement>(null);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(
        sunRingRef.current,
        { opacity: 0, scale: 0.92 },
        { opacity: 1, scale: 1, duration: 2.4 }
      )
        .fromTo(
          metaRef.current,
          { opacity: 0, y: -8 },
          { opacity: 0.75, y: 0, duration: 1.2 },
          "-=1.8"
        )
        .fromTo(
          titleRef.current,
          { opacity: 0, y: 24, letterSpacing: "0.32em" },
          { opacity: 1, y: 0, letterSpacing: "0.2em", duration: 2.0 },
          "-=1.2"
        )
        .fromTo(
          subtitleRef.current,
          { opacity: 0, y: 10 },
          { opacity: 0.8, y: 0, duration: 1.2 },
          "-=1.1"
        )
        .fromTo(
          buttonRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 1.0 },
          "-=0.7"
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleEnter = () => {
    if (isLeaving) return;
    setIsLeaving(true);

    gsap.to(containerRef.current, {
      opacity: 0,
      scale: 1.04,
      filter: "blur(8px)",
      duration: 1.3,
      ease: "power2.inOut",
      onComplete: onEnter,
    });
  };

  return (
    <section
      ref={containerRef}
      className="relative flex h-screen w-screen flex-col items-center justify-between overflow-hidden bg-[#0C0907] px-6 py-8 text-[#EFE3D0] md:px-12 md:py-10"
    >
      {/* 粗獷主義背景幾何：巨型琥珀日蝕環 + 建築十字軸線 */}
      <div
        ref={sunRingRef}
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="h-[58vmin] w-[58vmin] rounded-full border border-[#C87A3B]/25 shadow-[0_0_120px_rgba(200,122,59,0.12)]" />
        <div className="absolute h-[76vmin] w-[76vmin] rounded-full border border-[#C9B396]/10" />
        <div className="absolute h-px w-full bg-gradient-to-r from-transparent via-[#C9B396]/15 to-transparent" />
        <div className="absolute h-full w-px bg-gradient-to-b from-transparent via-[#C9B396]/15 to-transparent" />
      </div>

      {/* 頂部粗獷主義結構列 */}
      <div
        ref={metaRef}
        className="font-mono-ui relative z-10 flex w-full items-center justify-between border-b border-[#C9B396]/20 pb-4 text-[10px] tracking-[0.28em] text-[#C9B396] uppercase md:text-xs"
      >
        <span>ARCHIVE // 001</span>
        <span className="hidden text-[#C87A3B] sm:inline">
          ARRAKIS · SECTOR 01
        </span>
        <span>35MM MONOLITH</span>
      </div>

      {/* 中央巨石紀念碑排版 */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <span className="font-mono-ui mb-5 border border-[#C87A3B]/45 bg-[#C87A3B]/10 px-3 py-1 text-[9px] tracking-[0.35em] text-[#C87A3B] uppercase">
          GENERATIVE DESERT SPACE
        </span>

        <h1
          ref={titleRef}
          className="font-serif-display chromatic-text text-4xl font-light tracking-[0.2em] text-[#EFE3D0] sm:text-6xl md:text-7xl lg:text-8xl"
        >
          THE LOST ARCHIVE
        </h1>

        <p
          ref={subtitleRef}
          className="font-mono-ui mt-6 text-[11px] tracking-[0.34em] text-[#C9B396] uppercase sm:text-xs md:mt-8"
        >
          NOTHING EXISTS UNTIL YOU INTERACT.
        </p>

        <button
          ref={buttonRef}
          onClick={handleEnter}
          disabled={isLeaving}
          className="font-mono-ui group relative mt-14 cursor-pointer border border-[#C87A3B]/70 bg-[#C87A3B]/10 px-8 py-4 text-[11px] tracking-[0.3em] text-[#EFE3D0] uppercase transition-all duration-700 hover:border-[#EFE3D0] hover:bg-[#C87A3B]/30 hover:tracking-[0.38em] focus:outline-none md:mt-20 md:px-10 md:text-xs"
        >
          <span className="relative z-10">[ ENTER THE DUNES ]</span>
        </button>
      </div>

      {/* 底部座標與狀態欄 */}
      <div className="font-mono-ui relative z-10 flex w-full items-center justify-between border-t border-[#C9B396]/20 pt-4 text-[10px] tracking-[0.24em] text-[#C9B396]/55 uppercase">
        <span>LAT 23.4° N / LON 11.8° E</span>
        <span className="text-[#C87A3B]/80">STATUS: DORMANT</span>
      </div>
    </section>
  );
}