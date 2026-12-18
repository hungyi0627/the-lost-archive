"use client";

import BgmPlayer from "@/components/UI/BgmPlayer";
import { useState } from "react";
import { sendGAEvent } from "@next/third-parties/google";
import FilmOverlay from "@/components/UI/FilmOverlay";
import Entrance from "@/components/Entrance/Entrance";
import StoryOverlay from "@/components/UI/StoryOverlay";
import SceneBackdrop from "@/components/Story/SceneBackdrop";
import { SolarCycle } from "@/engines/ThemeEngine";
import {
  STORY_CHAPTERS,
  StoryChoice,
  resolveEnding,
} from "@/engines/StoryEngine";

type Scene = "entrance" | "story";

export default function Home() {
  const [scene, setScene] = useState<Scene>("entrance");
  const [chapterId, setChapterId] = useState<string>("act1_gom_jabbar");
  const [humanity, setHumanity] = useState<number>(0);
  const [messiah, setMessiah] = useState<number>(0);

  const currentChapter =
    STORY_CHAPTERS[chapterId] ?? STORY_CHAPTERS.act1_gom_jabbar;
  const solarCycle: SolarCycle = currentChapter.cycle;

  const handleChoose = (choice: StoryChoice) => {
    const nextHumanity = humanity + (choice.humanityDelta ?? 0);
    const nextMessiah = messiah + (choice.messiahDelta ?? 0);
    setHumanity(nextHumanity);
    setMessiah(nextMessiah);

    if (choice.nextChapterId === "CALCULATE_ENDING") {
      const endingId = resolveEnding(nextHumanity, nextMessiah);
      setChapterId(endingId);
      sendGAEvent("event", "story_ending_reached", {
        ending: endingId,
        humanity: nextHumanity,
        messiah: nextMessiah,
      });
    } else {
      setChapterId(choice.nextChapterId);
    }
  };

  const handleRestart = () => {
    setHumanity(0);
    setMessiah(0);
    setChapterId("act1_gom_jabbar");
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#0C0907]">
      <FilmOverlay textureIntensity={0.45} cycle={solarCycle} />
      <BgmPlayer
  active={scene === "story"}
  track={solarCycle === "eclipse" ? "epic" : "calm"}
/>

      {scene === "entrance" && <Entrance onEnter={() => setScene("story")} />}

      {scene === "story" && (
        <>
          {/* 保羅視角的電影場景背景（無 3D） */}
          <SceneBackdrop chapterId={currentChapter.id} />

          {/* 互動電影字幕、試煉與選項層 */}
          <StoryOverlay
            chapter={currentChapter}
            humanity={humanity}
            messiah={messiah}
            onChoose={handleChoose}
            onRestart={handleRestart}
          />
        </>
      )}
    </main>
  );
}