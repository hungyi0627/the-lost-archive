"use client";

import { GenerationParams, generateSeed } from "@/engines/GenerationEngine";

interface CreationPanelProps {
  params: GenerationParams;
  onChange: (next: GenerationParams) => void;
  onGenerateArtwork: () => void;
  onClose: () => void;
}

const SLIDERS: {
  key: keyof Omit<GenerationParams, "seed">;
  label: string;
  desc: string;
}[] = [
  { key: "form", label: "FORM", desc: "SPATIAL GEOMETRY" },
  { key: "density", label: "DENSITY", desc: "ELEMENT COUNT" },
  { key: "motion", label: "MOTION", desc: "KINETIC VELOCITY" },
  { key: "chaos", label: "CHAOS", desc: "ORGANIC ENTROPY" },
  { key: "color", label: "COLOR", desc: "CRIMSON BLEED" },
  { key: "texture", label: "TEXTURE", desc: "35MM FILM GRAIN" },
];

export default function CreationPanel({
  params,
  onChange,
  onGenerateArtwork,
  onClose,
}: CreationPanelProps) {
  const updateField = (
    key: keyof Omit<GenerationParams, "seed">,
    value: number
  ) => {
    onChange({ ...params, [key]: value });
  };

  const handleReseed = () => {
    onChange({ ...params, seed: generateSeed() });
  };

  return (
    <aside
      data-ui="true"
      className="fixed right-4 top-16 z-40 w-[calc(100vw-2rem)] max-w-xs border border-[#C5B9A6]/20 bg-[#080808]/82 p-5 backdrop-blur-md md:right-10 md:top-20 md:p-6"
    >
      {/* 標題與關閉 */}
      <div className="font-mono-ui mb-5 flex items-center justify-between border-b border-[#C5B9A6]/15 pb-3 text-[10px] tracking-[0.26em] text-[#C5B9A6] uppercase">
        <span>04 // THE CREATION</span>
        <button
          onClick={onClose}
          className="cursor-pointer text-[#C5B9A6]/60 transition hover:text-[#E8E1D8]"
        >
          [ HIDE ]
        </button>
      </div>

      {/* 種子碼區塊 */}
      <div className="font-mono-ui mb-5 flex items-center justify-between text-[10px] tracking-[0.22em]">
        <span className="text-[#C5B9A6]/60">
          SEED: <strong className="font-normal text-[#E8E1D8]">{params.seed}</strong>
        </span>
        <button
          onClick={handleReseed}
          className="cursor-pointer border border-[#C5B9A6]/25 px-2.5 py-1 text-[9px] text-[#C5B9A6] transition hover:border-[#8C2028] hover:text-[#E8E1D8]"
        >
          [ RESEED ]
        </button>
      </div>

      {/* 六個即時參數滑桿 */}
      <div className="space-y-4">
        {SLIDERS.map(({ key, label, desc }) => {
          const val = params[key];
          return (
            <div key={key} className="space-y-1.5">
              <div className="font-mono-ui flex items-baseline justify-between text-[10px] tracking-[0.22em]">
                <span className="text-[#E8E1D8]">{label}</span>
                <span className="text-[9px] text-[#C5B9A6]/50">
                  {desc} · {Math.round(val * 100)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={val}
                onChange={(e) => updateField(key, parseFloat(e.target.value))}
                className="archive-slider"
              />
            </div>
          );
        })}
      </div>

      {/* 生成作品按鈕 */}
      <button
        onClick={onGenerateArtwork}
        className="font-mono-ui mt-6 w-full cursor-pointer border border-[#8C2028] bg-[#8C2028]/15 py-3 text-[11px] tracking-[0.28em] text-[#E8E1D8] uppercase transition duration-500 hover:bg-[#8C2028]/35"
      >
        [ GENERATE ARTWORK ]
      </button>
    </aside>
  );
}