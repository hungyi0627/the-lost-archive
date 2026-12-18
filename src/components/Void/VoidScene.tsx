"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import gsap from "gsap";
import {
  createInteractionState,
  POETIC_TRACES,
} from "@/engines/InteractionEngine";
import { GenerationParams, generateSeed } from "@/engines/GenerationEngine";
import { AudioEngine } from "@/engines/AudioEngine";
import {
  SOLAR_CYCLE_ORDER,
  SOLAR_THEMES,
  SolarCycle,
} from "@/engines/ThemeEngine";
import {
  exportArtworkPoster,
  saveToLocalArchive,
} from "@/utils/archiveUtils";
import { useDeviceCapabilities } from "@/hooks/useDeviceCapabilities";
import ParticleField from "./ParticleField";
import Monoliths from "./Monoliths";
import Canvas2DFallback from "./Canvas2DFallback";
import CreationPanel from "@/components/Creation/CreationPanel";
import ArchiveBar from "@/components/Archive/ArchiveBar";

interface VoidSceneProps {
  params: GenerationParams;
  cycle: SolarCycle;
  onCycleChange: (next: SolarCycle) => void;
  onParamsChange: (next: GenerationParams) => void;
  onReturn: () => void;
  storyMode?: boolean;
}

interface FloatingTrace {
  id: number;
  text: string;
  x: number;
  y: number;
}

export default function VoidScene({
  params,
  cycle,
  onCycleChange,
  onParamsChange,
  onReturn,
  storyMode = false,
}: VoidSceneProps) {
  const containerRef = useRef<HTMLElement>(null);
  const interactionRef = useRef(createInteractionState());
  const audioRef = useRef<AudioEngine | null>(null);
  const flashRef = useRef<HTMLDivElement>(null);

  const { isMobile, prefersReducedMotion, webglSupported } =
    useDeviceCapabilities();

  const theme = SOLAR_THEMES[cycle] ?? SOLAR_THEMES.amber;

  const [awakened, setAwakened] = useState(false);
  const [showCreation, setShowCreation] = useState(false);
  const [artworkGenerated, setArtworkGenerated] = useState(false);
  const [savedCount, setSavedCount] = useState(1);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [sandstorm, setSandstorm] = useState(false);
  const [vortex, setVortex] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [gyroEnabled, setGyroEnabled] = useState(false);
  const [wormsignUI, setWormsignUI] = useState(0);
  const [poeticLine, setPoeticLine] = useState<string>(
    "WALK WITHOUT RHYTHM. PRESS [T] FOR SOLAR CYCLE OR [SPACE] FOR THUMPER."
  );
  const [inputText, setInputText] = useState("");
  const [traces, setTraces] = useState<FloatingTrace[]>([]);

  const effectiveParams = useMemo<GenerationParams>(() => {
    if (!prefersReducedMotion) return params;
    return {
      ...params,
      motion: params.motion * 0.15,
      chaos: params.chaos * 0.2,
    };
  }, [params, prefersReducedMotion]);

  useEffect(() => {
    const engine = new AudioEngine();
    audioRef.current = engine;
    return () => engine.dispose();
  }, []);

  // 麥克風輪詢與地震警戒衰減
  useEffect(() => {
    let rafId = 0;
    const pollLoop = () => {
      const inter = interactionRef.current;
      if (inter.voiceEnabled && audioRef.current) {
        const { energy, bass } = audioRef.current.getVoiceMetrics();
        inter.voiceEnergy = energy;
        inter.voiceBass = bass;
      } else {
        inter.voiceEnergy = 0;
        inter.voiceBass = 0;
      }

      if (!inter.wormActive && inter.wormsignLevel > 0) {
        inter.wormsignLevel = Math.max(0, inter.wormsignLevel - 0.0018);
      }

      rafId = requestAnimationFrame(pollLoop);
    };
    rafId = requestAnimationFrame(pollLoop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // 監聽手機傾斜感應器（Gyroscope）
  useEffect(() => {
    if (!gyroEnabled) return;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      const gamma = e.gamma ?? 0;
      const beta = (e.beta ?? 45) - 45;

      interactionRef.current.gravityX = Math.max(Math.min(gamma / 35, 1), -1);
      interactionRef.current.gravityY = Math.max(Math.min(-beta / 35, 1), -1);
    };

    window.addEventListener("deviceorientation", handleOrientation);
    return () =>
      window.removeEventListener("deviceorientation", handleOrientation);
  }, [gyroEnabled]);

  const triggerFlash = (intensity = 0.32) => {
    if (prefersReducedMotion || !flashRef.current) return;
    gsap.fromTo(
      flashRef.current,
      { opacity: intensity },
      { opacity: 0, duration: 1.0, ease: "power2.out" }
    );
  };

  // 切換日蝕與藍眼夜空（Solar Cycle）
  const handleNextCycle = () => {
    const idx = SOLAR_CYCLE_ORDER.indexOf(cycle);
    const next = SOLAR_CYCLE_ORDER[(idx + 1) % SOLAR_CYCLE_ORDER.length];
    onCycleChange(next);
    triggerFlash(0.35);
    audioRef.current?.triggerPulse();
    setPoeticLine(
      next === "amber"
        ? "HIGH SUN OVER ARRAKIS // AMBER PHASE."
        : next === "eclipse"
        ? "SOLAR ECLIPSE // BLOOD DUSK DESCENDS."
        : "TWO MOONS RISE // EYES OF IBAD."
    );
  };

  // 開啟／關閉手機重力感應（相容 iOS 13+ 權限請求）
  const toggleGyro = async () => {
    if (gyroEnabled) {
      interactionRef.current.gyroEnabled = false;
      interactionRef.current.gravityX = 0;
      interactionRef.current.gravityY = 0;
      setGyroEnabled(false);
      setPoeticLine("GRAVITY SENSOR DISENGAGED.");
      return;
    }

    if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) {
      setPoeticLine("GYROSCOPE NOT SUPPORTED ON THIS DEVICE.");
      return;
    }

    const DevOri = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<"granted" | "denied">;
    };

    try {
      if (typeof DevOri.requestPermission === "function") {
        const res = await DevOri.requestPermission();
        if (res !== "granted") {
          setPoeticLine("GYROSCOPE PERMISSION DENIED.");
          return;
        }
      }
      interactionRef.current.gyroEnabled = true;
      setGyroEnabled(true);
      setPoeticLine("GYROSCOPE ACTIVE // TILT YOUR DEVICE TO SHIFT THE SAND.");
    } catch {
      setPoeticLine("GYROSCOPE REQUIRES HTTPS ON MOBILE.");
    }
  };

  const triggerWormEvent = () => {
    const inter = interactionRef.current;
    inter.wormActive = true;
    inter.wormProgress = -1.6;
    inter.thumperWave = 2.6;
    inter.wormsignLevel = 1;
    setWormsignUI(100);
    triggerFlash(0.6);
    audioRef.current?.triggerWormRumble();
    setPoeticLine("WORMSIGN DETECTED // SOMETHING COLOSSAL PASSES BENEATH.");

    setTimeout(() => {
      setWormsignUI(0);
    }, 4500);
  };

  const triggerThumper = () => {
    interactionRef.current.thumperWave = 2.0;
    interactionRef.current.idleTime = 0;
    triggerFlash(0.45);
    audioRef.current?.triggerThumper();
    setPoeticLine("THUMPER ACTIVATED // SEISMIC PULSE DETECTED.");
    setAwakened(true);
  };

  const toggleSandstorm = () => {
    setSandstorm((prev) => {
      const next = !prev;
      interactionRef.current.sandstorm = next;
      audioRef.current?.updateIntensity(next ? 1.5 : 0.2, next);
      setPoeticLine(
        next ? "CORIOLIS SANDSTORM APPROACHING." : "THE WIND SUBSIDES."
      );
      return next;
    });
  };

  const toggleVortex = () => {
    setVortex((prev) => {
      const next = !prev;
      interactionRef.current.vortex = next;
      setPoeticLine(next ? "GRAVITY VORTEX ENGAGED." : "ORBIT STABILIZED.");
      return next;
    });
  };

  const toggleVoice = async () => {
    if (voiceEnabled) {
      audioRef.current?.disableVoice();
      interactionRef.current.voiceEnabled = false;
      setVoiceEnabled(false);
      setPoeticLine("THE VOICE FALLS SILENT.");
    } else {
      const ok = await audioRef.current?.enableVoice();
      if (ok) {
        interactionRef.current.voiceEnabled = true;
        setVoiceEnabled(true);
        setPoeticLine("THE VOICE IS LISTENING // SPEAK TO SHAPE THE SAND.");
      } else {
        setPoeticLine("MICROPHONE ACCESS DENIED.");
      }
    }
  };

  useEffect(() => {
    if (storyMode) return;

    const handleWheel = (e: WheelEvent) => {
      const inter = interactionRef.current;
      inter.targetZoom = Math.min(
        Math.max(inter.targetZoom + e.deltaY * 0.004, 3.2),
        11.0
      );
      inter.idleTime = 0;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;

      if (e.code === "Space") {
        e.preventDefault();
        triggerThumper();
      } else if (e.key.toLowerCase() === "s") {
        toggleSandstorm();
      } else if (e.key.toLowerCase() === "g") {
        toggleVortex();
      } else if (e.key.toLowerCase() === "v") {
        toggleVoice();
      } else if (e.key.toLowerCase() === "t") {
        handleNextCycle();
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [voiceEnabled, cycle, storyMode]);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    audioRef.current?.setMuted(!next);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const inter = interactionRef.current;
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -(e.clientY / window.innerHeight) * 2 + 1;

    inter.vx = nx - inter.x;
    inter.vy = ny - inter.y;
    inter.speed = Math.min(Math.hypot(inter.vx, inter.vy) * 18, 2.5);
    inter.prevX = inter.x;
    inter.prevY = inter.y;
    inter.x = nx;
    inter.y = ny;
    inter.isPointerActive = true;
    inter.idleTime = 0;

    audioRef.current?.updateIntensity(inter.speed, inter.sandstorm);

    if (!inter.hasMoved) {
      inter.hasMoved = true;
      setAwakened(true);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (storyMode) return;
    if ((e.target as HTMLElement).closest("[data-ui='true']")) return;

    const inter = interactionRef.current;
    inter.isHolding = true;
    inter.hasClicked = true;
    inter.idleTime = 0;

    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -(e.clientY / window.innerHeight) * 2 + 1;
    inter.shockwave = { x: nx * 4.5, y: ny * 2.8, strength: 1.4 };

    triggerFlash(0.28);
    audioRef.current?.triggerPulse();
    setAwakened(true);

    const now = performance.now();
    inter.clickTimestamps = [...inter.clickTimestamps.slice(-4), now];

    if (inter.clickTimestamps.length >= 3 && !inter.wormActive) {
      const diffs: number[] = [];
      for (let i = 1; i < inter.clickTimestamps.length; i++) {
        diffs.push(inter.clickTimestamps[i] - inter.clickTimestamps[i - 1]);
      }
      const avg = diffs.reduce((a, b) => a + b, 0) / diffs.length;
      const isRhythmic =
        avg > 220 &&
        avg < 1400 &&
        diffs.every((d) => Math.abs(d - avg) < 220);

      if (isRhythmic) {
        inter.wormsignLevel = Math.min(1, inter.wormsignLevel + 0.36);
        setWormsignUI(Math.round(inter.wormsignLevel * 100));
        if (inter.wormsignLevel >= 0.95) {
          triggerWormEvent();
          return;
        } else {
          setPoeticLine("RHYTHMIC TREMORS DETECTED // WALK WITHOUT RHYTHM.");
          return;
        }
      }
    }

    const nextLine =
      POETIC_TRACES[Math.floor(Math.random() * POETIC_TRACES.length)];
    setPoeticLine(nextLine);
  };

  const handlePointerUp = () => {
    interactionRef.current.isHolding = false;
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;

    const id = Date.now();
    const x = 18 + Math.random() * 64;
    const y = 20 + Math.random() * 55;

    setTraces((prev) => [...prev.slice(-4), { id, text: trimmed, x, y }]);
    setInputText("");
    interactionRef.current.shockwave = { x: 0, y: 0, strength: 1.0 };
    audioRef.current?.triggerPulse();

    setTimeout(() => {
      setTraces((prev) => prev.filter((item) => item.id !== id));
    }, 8000);
  };

  const handleGenerateArtwork = () => {
    triggerFlash(0.4);
    audioRef.current?.triggerThumper();
    interactionRef.current.shockwave = { x: 0, y: 0, strength: 1.8 };

    const count = saveToLocalArchive(params);
    setSavedCount(count);
    setShowCreation(false);
    setArtworkGenerated(true);
    setPoeticLine(`ARTWORK ARCHIVED // ${params.seed}`);
  };

  const handleExportPNG = () => {
    const canvas = containerRef.current?.querySelector("canvas");
    if (canvas) {
      exportArtworkPoster(canvas, params);
    }
  };

  const handleRestart = () => {
    setArtworkGenerated(false);
    onParamsChange({ ...params, seed: generateSeed() });
    setPoeticLine("A NEW DESERT HORIZON HAS BEEN INITIALIZED.");
  };

  return (
    <section
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      style={{ backgroundColor: theme.bg }}
      className="relative h-screen w-screen touch-none overflow-hidden transition-colors duration-1000"
    >
      {webglSupported ? (
        <Canvas
          camera={{ position: [0, 0, isMobile ? 7.5 : 6.5], fov: 50 }}
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          gl={{ antialias: !isMobile, preserveDrawingBuffer: true }}
          className="absolute inset-0"
        >
          <color attach="background" args={[theme.bg]} />
          <fog attach="fog" args={[theme.fog, 4, 15]} />
          <ParticleField
            interactionRef={interactionRef}
            params={effectiveParams}
            cycle={cycle}
            maxCount={isMobile ? 1200 : 3200}
          />
          <Monoliths
            interactionRef={interactionRef}
            params={effectiveParams}
            cycle={cycle}
          />
        </Canvas>
      ) : (
        <Canvas2DFallback
          interactionRef={interactionRef}
          params={effectiveParams}
          reducedMotion={prefersReducedMotion}
        />
      )}

      {/* 隨天色變換的閃光層 */}
      <div
        ref={flashRef}
        className="pointer-events-none fixed inset-0 z-20 opacity-0"
        style={{
          background: `radial-gradient(circle at center, ${theme.flashColor} 0%, transparent 72%)`,
        }}
      />

      {/* 非故事模式才顯示原本的沙盒 HUD 與控制列 */}
      {!storyMode && (
        <>
          {/* 漂浮文字殘影 */}
          <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
            {traces.map((trace) => (
              <div
                key={trace.id}
                style={{ left: `${trace.x}%`, top: `${trace.y}%` }}
                className="font-serif-display chromatic-text absolute -translate-x-1/2 -translate-y-1/2 animate-pulse text-2xl font-light tracking-[0.22em] text-[#EFE3D0]/80 uppercase md:text-4xl"
              >
                {trace.text}
              </div>
            ))}
          </div>

          {/* 頂部狀態與功能列 */}
          <div
            data-ui="true"
            className="font-mono-ui fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-5 text-[10px] tracking-[0.22em] text-[#C9B396]/75 uppercase md:px-10 md:py-6"
          >
            <span className="truncate">
              {artworkGenerated
                ? `05 // ARCHIVE · ${params.seed}`
                : showCreation
                ? "04 // THE CREATION"
                : awakened
                ? "03 // ARRAKIS VOID"
                : "02 // THE AWAKENING"}
            </span>

            <div className="flex items-center gap-2 md:gap-3">
              <button
                onClick={handleNextCycle}
                style={{ borderColor: `${theme.accent}99` }}
                className="cursor-pointer border px-2.5 py-1.5 text-[#EFE3D0] transition hover:opacity-80 md:px-3.5"
              >
                [ {theme.label} ]
              </button>

              <button
                onClick={toggleSound}
                className={`cursor-pointer border px-2.5 py-1.5 transition md:px-3.5 ${
                  soundEnabled
                    ? "border-[#C87A3B] text-[#EFE3D0]"
                    : "border-[#C9B396]/25 hover:border-[#C87A3B] hover:text-[#EFE3D0]"
                }`}
              >
                [ {soundEnabled ? "SOUND: ON" : "SOUND: OFF"} ]
              </button>

              <button
                onClick={() => {
                  setArtworkGenerated(false);
                  setShowCreation((prev) => !prev);
                }}
                className={`cursor-pointer border px-2.5 py-1.5 transition md:px-3.5 ${
                  showCreation
                    ? "border-[#C87A3B] bg-[#C87A3B]/20 text-[#EFE3D0]"
                    : "border-[#C9B396]/25 hover:border-[#C87A3B] hover:text-[#EFE3D0]"
                }`}
              >
                [ {showCreation ? "CLOSE" : "CREATION"} ]
              </button>

              <button
                onClick={onReturn}
                className="cursor-pointer border border-[#C9B396]/25 px-2.5 py-1.5 transition hover:border-[#C87A3B] hover:text-[#EFE3D0] md:px-3.5"
              >
                [ EXIT ]
              </button>
            </div>
          </div>

          {/* 地底巨物地震警戒條 */}
          {wormsignUI > 0 && (
            <div className="pointer-events-none fixed left-1/2 top-20 z-30 w-64 -translate-x-1/2 text-center">
              <div className="font-mono-ui mb-1.5 flex justify-between text-[9px] tracking-[0.26em] text-[#C87A3B] uppercase">
                <span>WORMSIGN</span>
                <span>{wormsignUI}%</span>
              </div>
              <div className="h-[2px] w-full bg-[#C9B396]/20">
                <div
                  className="h-full bg-[#C87A3B] transition-all duration-300"
                  style={{ width: `${wormsignUI}%` }}
                />
              </div>
            </div>
          )}

          {showCreation && (
            <CreationPanel
              params={params}
              onChange={onParamsChange}
              onGenerateArtwork={handleGenerateArtwork}
              onClose={() => setShowCreation(false)}
            />
          )}

          {artworkGenerated && (
            <ArchiveBar
              params={params}
              savedCount={savedCount}
              onExportPNG={handleExportPNG}
              onRestart={handleRestart}
            />
          )}

          {/* 中央下方詩意提示語 */}
          <div className="pointer-events-none fixed bottom-24 left-0 right-0 z-30 px-6 text-center">
            <p className="font-mono-ui text-[11px] tracking-[0.3em] text-[#EFE3D0]/80 uppercase transition-all duration-700 md:text-xs">
              {poeticLine}
            </p>
          </div>

          {/* 底部：沙丘互動模式按鈕 + 文字輸入欄 */}
          <div
            data-ui="true"
            className="fixed bottom-6 left-0 right-0 z-30 flex flex-col items-center gap-3 px-4 md:flex-row md:justify-between md:px-10"
          >
            <div className="font-mono-ui flex flex-wrap items-center justify-center gap-2 text-[10px] tracking-[0.18em] uppercase">
              <button
                onClick={triggerThumper}
                className="cursor-pointer border border-[#C87A3B]/50 bg-[#C87A3B]/10 px-2.5 py-1 text-[#EFE3D0] transition hover:bg-[#C87A3B]/30"
              >
                [ SPACE: THUMPER ]
              </button>
              <button
                onClick={toggleSandstorm}
                className={`cursor-pointer border px-2.5 py-1 transition ${
                  sandstorm
                    ? "border-[#C87A3B] bg-[#C87A3B]/30 text-[#EFE3D0]"
                    : "border-[#C9B396]/25 text-[#C9B396]/70 hover:border-[#C87A3B]"
                }`}
              >
                [ S: STORM ]
              </button>
              <button
                onClick={toggleVortex}
                className={`cursor-pointer border px-2.5 py-1 transition ${
                  vortex
                    ? "border-[#C87A3B] bg-[#C87A3B]/30 text-[#EFE3D0]"
                    : "border-[#C9B396]/25 text-[#C9B396]/70 hover:border-[#C87A3B]"
                }`}
              >
                [ G: VORTEX ]
              </button>
              <button
                onClick={toggleVoice}
                className={`cursor-pointer border px-2.5 py-1 transition ${
                  voiceEnabled
                    ? "border-[#C87A3B] bg-[#C87A3B]/30 text-[#EFE3D0]"
                    : "border-[#C9B396]/25 text-[#C9B396]/70 hover:border-[#C87A3B]"
                }`}
              >
                [ V: VOICE ]
              </button>
              <button
                onClick={toggleGyro}
                className={`cursor-pointer border px-2.5 py-1 transition ${
                  gyroEnabled
                    ? "border-[#C87A3B] bg-[#C87A3B]/30 text-[#EFE3D0]"
                    : "border-[#C9B396]/25 text-[#C9B396]/70 hover:border-[#C87A3B]"
                }`}
              >
                [ {gyroEnabled ? "GYRO: ON" : "GYRO"} ]
              </button>
            </div>

            <form onSubmit={handleTextSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="CARVE A WORD INTO THE SAND..."
                maxLength={32}
                className="font-mono-ui w-56 border-b border-[#C9B396]/30 bg-transparent py-1 text-[11px] tracking-[0.2em] text-[#EFE3D0] placeholder-[#C9B396]/40 uppercase focus:border-[#C87A3B] focus:outline-none md:w-72"
              />
              <button
                type="submit"
                className="font-mono-ui cursor-pointer text-[10px] tracking-[0.25em] text-[#C9B396]/75 transition hover:text-[#EFE3D0]"
              >
                [ SEND ]
              </button>
            </form>
          </div>
        </>
      )}
    </section>
  );
}