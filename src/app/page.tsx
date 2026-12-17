"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import FilmOverlay from "@/components/UI/FilmOverlay";
import Entrance from "@/components/Entrance/Entrance";
import { DEFAULT_PARAMS, GenerationParams } from "@/engines/GenerationEngine";
import { SolarCycle } from "@/engines/ThemeEngine";
import { decodeParamsFromURL } from "@/utils/archiveUtils";

const VoidScene = dynamic(() => import("@/components/Void/VoidScene"), {
  ssr: false,
});

type Scene = "entrance" | "void";

export default function Home() {
  const [scene, setScene] = useState<Scene>("entrance");
  const [params, setParams] = useState<GenerationParams>(DEFAULT_PARAMS);
  const [solarCycle, setSolarCycle] = useState<SolarCycle>("amber");

  useEffect(() => {
    const restored = decodeParamsFromURL(window.location.search);
    if (restored) {
      setParams(restored);
      setScene("void");
    }
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#0C0907]">
      <FilmOverlay textureIntensity={params.texture} cycle={solarCycle} />

      {scene === "entrance" && <Entrance onEnter={() => setScene("void")} />}

      {scene === "void" && (
        <VoidScene
          params={params}
          cycle={solarCycle}
          onCycleChange={setSolarCycle}
          onParamsChange={setParams}
          onReturn={() => setScene("entrance")}
        />
      )}
    </main>
  );
}