"use client";

import { useState } from "react";
import { GenerationParams } from "@/engines/GenerationEngine";
import { encodeParamsToURL } from "@/utils/archiveUtils";

interface ArchiveBarProps {
  params: GenerationParams;
  savedCount: number;
  onExportPNG: () => void;
  onRestart: () => void;
}

export default function ArchiveBar({
  params,
  savedCount,
  onExportPNG,
  onRestart,
}: ArchiveBarProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    const shareUrl = encodeParamsToURL(params);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.prompt("COPY THIS LINK TO SHARE YOUR ARCHIVE:", shareUrl);
    }
  };

  return (
    <div
      data-ui="true"
      className="fixed left-4 top-16 z-40 w-[calc(100vw-2rem)] max-w-sm border border-[#8C2028]/60 bg-[#080808]/88 p-5 backdrop-blur-md md:left-10 md:top-20"
    >
      <div className="font-mono-ui flex items-center justify-between border-b border-[#C5B9A6]/15 pb-3 text-[10px] tracking-[0.26em] text-[#C5B9A6] uppercase">
        <span>05 // THE ARCHIVE</span>
        <span className="text-[#8C2028]">SAVED ({savedCount})</span>
      </div>

      <div className="font-mono-ui mt-4 space-y-1 text-[10px] tracking-[0.22em]">
        <p className="text-[#E8E1D8]">SPECIMEN ID: {params.seed}</p>
        <p className="text-[#C5B9A6]/60">
          F:{Math.round(params.form * 100)} · D:{Math.round(params.density * 100)} · M:
          {Math.round(params.motion * 100)} · C:{Math.round(params.chaos * 100)}
        </p>
      </div>

      <div className="font-mono-ui mt-5 flex flex-col gap-2.5 text-[10px] tracking-[0.25em] uppercase">
        <button
          onClick={onExportPNG}
          className="cursor-pointer border border-[#8C2028] bg-[#8C2028]/20 py-2.5 text-[#E8E1D8] transition hover:bg-[#8C2028]/40"
        >
          [ EXPORT POSTER PNG ]
        </button>

        <button
          onClick={handleCopyLink}
          className="cursor-pointer border border-[#C5B9A6]/30 py-2.5 text-[#C5B9A6] transition hover:border-[#E8E1D8] hover:text-[#E8E1D8]"
        >
          {copied ? "[ LINK COPIED TO CLIPBOARD ]" : "[ COPY SHARE LINK ]"}
        </button>

        <button
          onClick={onRestart}
          className="cursor-pointer py-2 text-[#C5B9A6]/60 transition hover:text-[#E8E1D8]"
        >
          [ START NEW EXPLORATION ]
        </button>
      </div>
    </div>
  );
}