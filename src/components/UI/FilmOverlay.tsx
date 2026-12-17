"use client";

import { SOLAR_THEMES, SolarCycle } from "@/engines/ThemeEngine";

interface FilmOverlayProps {
  textureIntensity?: number;
  cycle?: SolarCycle;
}

export default function FilmOverlay({
  textureIntensity = 0.55,
  cycle = "amber",
}: FilmOverlayProps) {
  const theme = SOLAR_THEMES[cycle];
  const grainOpacity = 0.03 + textureIntensity * 0.085;
  const leakOpacity = 0.3 + textureIntensity * 0.7;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {/* 1. 沙漠微塵與 35mm 底片顆粒 */}
      <svg
        className="film-grain absolute -inset-[10%] h-[120%] w-[120%] mix-blend-screen transition-opacity duration-300"
        style={{ opacity: grainOpacity }}
        aria-hidden="true"
      >
        <filter id="archive-film-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#archive-film-grain)" />
      </svg>

      {/* 2. 隨日蝕週期變換的漏光光暈 */}
      <div
        className="transition-opacity duration-1000"
        style={{ opacity: leakOpacity }}
      >
        <div
          className="light-leak absolute -left-[12%] -top-[22%] h-[75vh] w-[60vw] rounded-full blur-[130px] transition-all duration-1000"
          style={{
            background: `radial-gradient(circle, ${theme.leakPrimary} 0%, transparent 72%)`,
          }}
        />
        <div
          className="light-leak absolute -bottom-[28%] -right-[15%] h-[65vh] w-[55vw] rounded-full blur-[140px] transition-all duration-1000"
          style={{
            animationDelay: "-6s",
            background: `radial-gradient(circle, ${theme.leakSecondary} 0%, transparent 75%)`,
          }}
        />
      </div>

      {/* 3. 四周深邃暗角 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at center, transparent 38%, rgba(8,8,8,0.68) 84%, rgba(5,5,5,0.95) 100%)",
        }}
      />
    </div>
  );
}