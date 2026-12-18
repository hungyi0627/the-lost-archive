"use client";

import { useEffect, useRef, useState } from "react";

interface SceneBackdropProps {
  chapterId: string;
}

const EXTENSIONS = ["jpg", "png", "jpeg", "webp"];

const FALLBACK_GRADIENTS: Record<string, string> = {
  act1_gom_jabbar: "from-[#0b131e] via-[#162436] to-[#070a0f]",
  act1_arrakeen: "from-[#3b200e] via-[#8c4f21] to-[#1a0d05]",
  act1_harvester: "from-[#4a260b] via-[#b56625] to-[#1f0f05]",
  act1_fall: "from-[#1c0604] via-[#5e140c] to-[#0a0202]",
  act1_jamis: "from-[#050a14] via-[#0e1f3d] to-[#03060c]",
  act2_desert_life: "from-[#2e180c] via-[#7a421d] to-[#120905]",
  act2_sandworm: "from-[#3d1e0a] via-[#a3571e] to-[#170b04]",
  act2_gurney: "from-[#1c0907] via-[#4f1b13] to-[#0a0403]",
  act2_water_of_life: "from-[#020817] via-[#0a2a5e] to-[#01040a]",
  act2_council: "from-[#060d1f] via-[#133263] to-[#03060d]",
  act2_battle_arrakeen: "from-[#210704] via-[#6e1c0e] to-[#0d0302]",
  act2_feyd_duel: "from-[#140706] via-[#3d1510] to-[#080303]",
  act3_jihad: "from-[#140504] via-[#45110b] to-[#080202]",
  act3_stone_burner: "from-[#030712] via-[#10254a] to-[#02040a]",
  act3_throne: "from-[#1c0c05] via-[#5c260e] to-[#0a0402]",
  ending_emperor: "from-[#140403] via-[#4d110a] to-[#050101]",
  ending_tyrant: "from-[#1a0b07] via-[#421e14] to-[#080302]",
  ending_prophet: "from-[#040914] via-[#0f2547] to-[#02040a]",
  ending_fremen: "from-[#3b200d] via-[#9e5c24] to-[#170c04]",
};

export default function SceneBackdrop({ chapterId }: SceneBackdropProps) {
  const [extIndex, setExtIndex] = useState(0);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setExtIndex(0);
    setImgLoaded(false);
  }, [chapterId]);

  const fallbackGradient =
    FALLBACK_GRADIENTS[chapterId] ?? FALLBACK_GRADIENTS.act1_arrakeen;
  const currentExt = EXTENSIONS[extIndex];
  const imageSrc = currentExt ? `./scenes/${chapterId}.${currentExt}` : null;

  const handleError = () => {
    if (extIndex < EXTENSIONS.length - 1) {
      setExtIndex((prev) => prev + 1);
    } else {
      setExtIndex(EXTENSIONS.length); // 全部副檔名都試過才放棄
    }
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0C0907]">
      {/* 底層備用漸層 */}
      <div
        className={`absolute inset-0 bg-gradient-to-b ${fallbackGradient} transition-all duration-1000`}
      />

      {/* 電影感底圖 */}
      {imageSrc && (
        <img
          ref={imgRef}
          key={`${chapterId}-${currentExt}`}
          src={imageSrc}
          alt={chapterId}
          onLoad={() => setImgLoaded(true)}
          onError={handleError}
          className={`absolute inset-0 h-full w-full object-cover transition-all duration-[8000ms] ease-out ${
            imgLoaded ? "scale-110 opacity-90" : "scale-100 opacity-0"
          }`}
        />
      )}

      {/* 電影暗角與底部遮罩 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at center, rgba(0,0,0,0.12) 35%, rgba(0,0,0,0.82) 100%)",
        }}
      />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
    </div>
  );
}