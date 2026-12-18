"use client";

import { useEffect, useRef, useState } from "react";
import { sendGAEvent } from "@next/third-parties/google";
import { StoryChapter, StoryChoice } from "@/engines/StoryEngine";
import { cinemaSfx } from "@/utils/cinemaSfx";

interface StoryOverlayProps {
  chapter: StoryChapter;
  humanity: number;
  messiah: number;
  onChoose: (choice: StoryChoice) => void;
  onRestart: () => void;
}

// 調整打字速度（數字越小越快，單位：毫秒）
const TITLE_SPEED_MS = 65;
const NARRATIVE_SPEED_MS = 50;
const SUCCESS_SPEED_MS = 32;

export default function StoryOverlay({
  chapter,
  humanity,
  messiah,
  onChoose,
  onRestart,
}: StoryOverlayProps) {
  const [trialDone, setTrialDone] = useState(!chapter.interaction);
  const [holdProgress, setHoldProgress] = useState(0);
  const [thumperCount, setThumperCount] = useState(0);
  const [shakeOffset, setShakeOffset] = useState({ x: 0, y: 0 });
  const holdTimerRef = useRef<number | null>(null);

  // 打字機進度狀態
  const [titleChars, setTitleChars] = useState(0);
  const [narrativeChars, setNarrativeChars] = useState(0);
  const [successChars, setSuccessChars] = useState(0);

  const fullNarrative = chapter.narrative.join("\n");
  const fullSuccess = chapter.interaction?.successText ?? "";

  const isNarrativeDone = narrativeChars >= fullNarrative.length;
  const isSuccessDone =
    !chapter.interaction || (trialDone && successChars >= fullSuccess.length);

  // 切換章節時重置試煉與打字進度
  useEffect(() => {
    setTrialDone(!chapter.interaction);
    setHoldProgress(0);
    setThumperCount(0);
    setShakeOffset({ x: 0, y: 0 });
    setTitleChars(0);
    setNarrativeChars(0);
    setSuccessChars(0);
    cinemaSfx.stopPainDrone();
    if (holdTimerRef.current) clearInterval(holdTimerRef.current);

    return () => {
      cinemaSfx.stopPainDrone();
      if (holdTimerRef.current) clearInterval(holdTimerRef.current);
    };
  }, [chapter.id, chapter.interaction]);

  // 1. 標題逐字打字
  useEffect(() => {
    if (titleChars >= chapter.title.length) return;
    const timer = window.setInterval(() => {
      setTitleChars((prev) => {
        if (prev + 1 >= chapter.title.length) {
          clearInterval(timer);
          return chapter.title.length;
        }
        return prev + 1;
      });
    }, TITLE_SPEED_MS);
    return () => clearInterval(timer);
  }, [chapter.id, chapter.title.length, titleChars]);

  // 2. 劇情獨白逐字打字
  useEffect(() => {
    if (narrativeChars >= fullNarrative.length) return;
    const timer = window.setInterval(() => {
      setNarrativeChars((prev) => {
        if (prev + 1 >= fullNarrative.length) {
          clearInterval(timer);
          return fullNarrative.length;
        }
        return prev + 1;
      });
    }, NARRATIVE_SPEED_MS);
    return () => clearInterval(timer);
  }, [chapter.id, fullNarrative.length, narrativeChars]);

  // 3. 試煉通過後的台詞逐字打字
  useEffect(() => {
    if (!chapter.interaction || !trialDone || successChars >= fullSuccess.length) {
      return;
    }
    const timer = window.setInterval(() => {
      setSuccessChars((prev) => {
        if (prev + 1 >= fullSuccess.length) {
          clearInterval(timer);
          return fullSuccess.length;
        }
        return prev + 1;
      });
    }, SUCCESS_SPEED_MS);
    return () => clearInterval(timer);
  }, [chapter.id, chapter.interaction, trialDone, fullSuccess.length, successChars]);

  // 點擊字幕區：立刻顯示所有正在打的字
  const handleSkipTyping = () => {
    if (titleChars < chapter.title.length) {
      setTitleChars(chapter.title.length);
    }
    if (!isNarrativeDone) {
      setNarrativeChars(fullNarrative.length);
      return;
    }
    if (chapter.interaction && trialDone && !isSuccessDone) {
      setSuccessChars(fullSuccess.length);
    }
  };

  // 觸發一次短暫的螢幕震動（沙槌用）
  const triggerPulseShake = (intensity = 8) => {
    setShakeOffset({
      x: (Math.random() - 0.5) * intensity * 2,
      y: (Math.random() - 0.5) * intensity * 2,
    });
    setTimeout(() => setShakeOffset({ x: 0, y: 0 }), 90);
  };

  // 戈姆賈巴：長按忍痛機制 + 漸強震動與低鳴
  const startHold = () => {
    if (trialDone || chapter.interaction?.type !== "hold_pain") return;
    const duration = chapter.interaction.durationMs ?? 3000;
    const startTime = Date.now();
    cinemaSfx.startPainDrone();

    holdTimerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setHoldProgress(pct);

      const intensity = (pct / 100) * 9;
      setShakeOffset({
        x: (Math.random() - 0.5) * intensity * 2,
        y: (Math.random() - 0.5) * intensity * 2,
      });

      if (pct >= 100) {
        if (holdTimerRef.current) clearInterval(holdTimerRef.current);
        cinemaSfx.stopPainDrone();
        cinemaSfx.playTrialSuccess();
        setShakeOffset({ x: 0, y: 0 });
        setTrialDone(true);
        sendGAEvent("event", "trial_completed", { trial: "gom_jabbar" });
      }
    }, 30);
  };

  const stopHold = () => {
    if (trialDone) return;
    if (holdTimerRef.current) clearInterval(holdTimerRef.current);
    cinemaSfx.stopPainDrone();
    setHoldProgress(0);
    setShakeOffset({ x: 0, y: 0 });
  };

  // 沙槌：連續點擊機制 + 重擊音效與震動
  const handleThumperClick = () => {
    if (trialDone || chapter.interaction?.type !== "thumper") return;
    const target = chapter.interaction.targetCount ?? 5;
    const next = thumperCount + 1;
    setThumperCount(next);

    cinemaSfx.playThumper();
    triggerPulseShake(10);

    if (next >= target) {
      setTrialDone(true);
      setTimeout(() => cinemaSfx.playTrialSuccess(), 250);
      sendGAEvent("event", "trial_completed", { trial: "thumper_sandworm" });
    }
  };

  const handleSelectChoice = (choice: StoryChoice) => {
    cinemaSfx.vibrate(30);
    sendGAEvent("event", "story_choice", {
      chapter: chapter.id,
      choice: choice.label,
    });
    onChoose(choice);
  };

  // 將已打出的獨白切回多段落顯示
  const visibleNarrativeLines = fullNarrative.slice(0, narrativeChars).split("\n");
  const isTypingAnything =
    !isNarrativeDone || (chapter.interaction && trialDone && !isSuccessDone);

  return (
    <div
      style={{
        transform: `translate3d(${shakeOffset.x}px, ${shakeOffset.y}px, 0)`,
      }}
      className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-12 text-[#EFE3D0] transition-transform duration-75"
    >
      {/* 上方章節標示 */}
      <div className="flex items-start justify-between">
        <div>
          <p className="font-mono text-xs tracking-[0.35em] text-[#C87A3B] uppercase">
            {chapter.act}
          </p>
          <h1 className="mt-2 min-h-[2.5rem] text-2xl md:text-4xl font-light tracking-[0.2em]">
            {chapter.title.slice(0, titleChars)}
            {titleChars < chapter.title.length && (
              <span className="ml-1 inline-block h-6 w-0.5 animate-pulse bg-[#C87A3B] align-middle" />
            )}
          </h1>
        </div>
        <div className="hidden md:flex gap-6 font-mono text-[11px] tracking-[0.25em] text-[#EFE3D0]/50">
          <span>HUMANITY // {humanity}</span>
          <span>MESSIAH // {messiah}</span>
        </div>
      </div>

      {/* 中央互動試煉區（獨白打完後顯示） */}
      {chapter.interaction && !trialDone && isNarrativeDone && (
        <div className="pointer-events-auto my-auto flex flex-col items-center justify-center">
          {chapter.interaction.type === "hold_pain" && (
            <button
              onPointerDown={startHold}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              className={`relative flex h-40 w-40 items-center justify-center rounded-full border border-[#C87A3B]/60 bg-black/50 backdrop-blur-sm transition-transform select-none touch-none ${
                holdProgress > 0
                  ? "scale-95 border-[#C87A3B] shadow-[0_0_40px_rgba(200,122,59,0.5)]"
                  : "hover:scale-105"
              }`}
            >
              <span className="font-mono text-xs tracking-[0.2em] text-center px-4">
                {holdProgress > 0
                  ? `${Math.round(holdProgress)}%`
                  : "長按忍痛"}
              </span>
              <div
                className="absolute inset-0 rounded-full border-2 border-[#EFE3D0] transition-opacity"
                style={{ opacity: holdProgress / 100 }}
              />
            </button>
          )}

          {chapter.interaction.type === "thumper" && (
            <button
              onClick={handleThumperClick}
              className="flex h-36 w-36 flex-col items-center justify-center rounded-full border border-[#C87A3B]/70 bg-black/50 backdrop-blur-sm transition-all active:scale-90 active:shadow-[0_0_35px_rgba(200,122,59,0.6)] hover:border-[#EFE3D0]"
            >
              <span className="font-mono text-xs tracking-[0.25em]">
                THUMPER
              </span>
              <span className="mt-2 font-mono text-lg text-[#C87A3B]">
                {thumperCount} / {chapter.interaction.targetCount ?? 5}
              </span>
            </button>
          )}

          <p className="mt-5 font-mono text-xs tracking-[0.2em] text-[#EFE3D0]/70">
            {chapter.interaction.prompt}
          </p>
        </div>
      )}

      {/* 下方電影字幕與選項 */}
      <div
        onClick={handleSkipTyping}
        className={`pointer-events-auto mx-auto w-full max-w-2xl bg-gradient-to-t from-black/80 via-black/55 to-transparent p-6 rounded-sm backdrop-blur-[2px] ${
          isTypingAnything ? "cursor-pointer" : ""
        }`}
      >
        <div className="min-h-[4.5rem] space-y-3 text-sm md:text-base leading-relaxed tracking-wider text-[#EFE3D0]/90">
          {visibleNarrativeLines.map((line, idx) => {
            const isLastVisible = idx === visibleNarrativeLines.length - 1;
            return (
              <p key={idx}>
                {line}
                {!isNarrativeDone && isLastVisible && (
                  <span className="ml-1 inline-block h-4 w-1.5 animate-pulse bg-[#C87A3B] align-middle" />
                )}
              </p>
            );
          })}

          {chapter.interaction && trialDone && (
            <p className="pt-2 font-mono text-xs tracking-[0.15em] text-[#C87A3B]">
              ▸ {fullSuccess.slice(0, successChars)}
              {!isSuccessDone && (
                <span className="ml-1 inline-block h-3.5 w-1.5 animate-pulse bg-[#C87A3B] align-middle" />
              )}
            </p>
          )}
        </div>

        {/* 打字中顯示略過提示 */}
        {isTypingAnything && (
          <div className="mt-3 text-right font-mono text-[10px] tracking-[0.25em] text-[#EFE3D0]/40">
            [ 點擊略過 ]
          </div>
        )}

        {/* 選項按鈕（打字與試煉都完成後才顯示） */}
        {isNarrativeDone && trialDone && isSuccessDone && chapter.choices && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
            {chapter.choices.map((choice, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectChoice(choice);
                }}
                className="group border border-[#EFE3D0]/25 bg-black/60 px-5 py-4 text-left transition-all hover:border-[#C87A3B] hover:bg-[#C87A3B]/15"
              >
                <div className="text-sm tracking-widest text-[#EFE3D0] group-hover:text-white">
                  {choice.label}
                </div>
                {choice.sublabel && (
                  <div className="mt-1 font-mono text-[11px] tracking-wider text-[#EFE3D0]/50">
                    {choice.sublabel}
                  </div>
                )}
              </button>
            ))}
          </div>
        )}

        {/* 結局重玩按鈕 */}
        {isNarrativeDone && chapter.isEnding && (
          <div className="mt-6 flex justify-center">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRestart();
              }}
              className="border border-[#C87A3B] bg-[#C87A3B]/20 px-8 py-3 font-mono text-xs tracking-[0.3em] uppercase transition-all hover:bg-[#C87A3B] hover:text-black"
            >
              [ 重新踏上沙丘之旅 ]
            </button>
          </div>
        )}
      </div>
    </div>
  );
}