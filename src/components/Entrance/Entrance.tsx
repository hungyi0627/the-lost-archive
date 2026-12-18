"use client";

interface EntranceProps {
  onEnter: () => void;
}

export default function Entrance({ onEnter }: EntranceProps) {
  return (
    <section className="relative flex h-screen w-screen flex-col items-center justify-center overflow-hidden bg-[#0C0907] text-[#EFE3D0] select-none">
      {/* 背景極簡幾何同心圓與十字準線 */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-[540px] w-[540px] rounded-full border border-[#EFE3D0]/[0.06]" />
        <div className="absolute h-[360px] w-[360px] rounded-full border border-[#EFE3D0]/[0.08]" />
        <div className="absolute h-full w-px bg-[#EFE3D0]/[0.04]" />
        <div className="absolute h-px w-full bg-[#EFE3D0]/[0.04]" />
        {/* 中央微弱琥珀光暈 */}
        <div
          className="absolute h-[420px] w-[420px] rounded-full opacity-35"
          style={{
            background:
              "radial-gradient(circle, rgba(200,122,59,0.22) 0%, transparent 70%)",
          }}
        />
      </div>

      {/* 頂部左右極簡裝飾（已移除中央 SECTOR 01） */}
      <div className="pointer-events-none fixed top-0 left-0 right-0 flex items-center justify-between px-6 py-6 font-mono text-[10px] tracking-[0.3em] text-[#C9B396]/45 uppercase md:px-10">
        <span>ARRAKIS // 10191</span>
        <span>INTERACTIVE CHRONICLE</span>
      </div>

      {/* 中央主視覺：電影海報風格 DUNE 標誌 + 進入按鈕 */}
      <div className="relative z-10 flex flex-col items-center px-6">
        {/* 電影海報幾何弧線字體 D U N E */}
        <svg
          viewBox="0 0 640 120"
          className="w-[280px] sm:w-[420px] md:w-[560px] drop-shadow-[0_0_24px_rgba(239,227,208,0.22)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="DUNE"
        >
          {/* D：向右閉合的幾何弧線 */}
          <path
            d="M 28 24 L 68 24 A 36 36 0 0 1 68 96 L 28 96"
            stroke="#EFE3D0"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* U：向上開口的幾何弧線 */}
          <path
            d="M 192 24 L 192 60 A 36 36 0 0 0 264 60 L 264 24"
            stroke="#EFE3D0"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* N：向下開口的幾何弧線 */}
          <path
            d="M 376 96 L 376 60 A 36 36 0 0 1 448 60 L 448 96"
            stroke="#EFE3D0"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* E：向左閉合的幾何弧線 + 中央微光星芒 */}
          <path
            d="M 612 24 L 572 24 A 36 36 0 0 0 572 96 L 612 96"
            stroke="#EFE3D0"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="576" cy="60" r="3.2" fill="#EFE3D0" />
          <path
            d="M 554 60 L 598 60 M 576 46 L 576 74"
            stroke="#C87A3B"
            strokeWidth="1.2"
            strokeOpacity="0.85"
          />
        </svg>

        {/* 進入按鈕（已移除 NOTHING EXISTS UNTIL YOU INTERACT） */}
        <button
          onClick={onEnter}
          className="mt-14 cursor-pointer border border-[#C87A3B]/60 bg-black/40 px-8 py-3.5 font-mono text-xs tracking-[0.35em] text-[#EFE3D0] uppercase backdrop-blur-sm transition-all duration-500 hover:border-[#EFE3D0] hover:bg-[#C87A3B]/20 hover:shadow-[0_0_30px_rgba(200,122,59,0.3)]"
        >
          [ ENTER THE DUNES ]
        </button>
      </div>

      {/* 底部左右座標裝飾 */}
      <div className="pointer-events-none fixed bottom-0 left-0 right-0 flex items-center justify-between px-6 py-6 font-mono text-[10px] tracking-[0.28em] text-[#C9B396]/35 uppercase md:px-10">
        <span>23.41° N / 108.11° E</span>
        <span>SHAI-HULUD</span>
      </div>
    </section>
  );
}