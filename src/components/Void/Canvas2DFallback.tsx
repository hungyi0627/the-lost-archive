"use client";

import { useEffect, useRef } from "react";
import { InteractionState } from "@/engines/InteractionEngine";
import {
  GenerationParams,
  createSeededRandom,
} from "@/engines/GenerationEngine";

interface Canvas2DFallbackProps {
  interactionRef: React.MutableRefObject<InteractionState>;
  params: GenerationParams;
  reducedMotion: boolean;
}

interface Particle2D {
  bx: number;
  by: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
}

export default function Canvas2DFallback({
  interactionRef,
  params,
  reducedMotion,
}: Canvas2DFallbackProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // 使用相同的 Seeded Random 生成可重現的 2D 粒子構圖
    const rand = createSeededRandom(params.seed);
    const count = Math.max(180, Math.floor(700 * params.density));
    const particles: Particle2D[] = [];
    const redThreshold = 1 - (0.08 + params.color * 0.72);

    for (let i = 0; i < count; i++) {
      const angle = rand() * Math.PI * 2;
      const dist =
        params.form > 0.5
          ? Math.min(width, height) * (0.22 + rand() * 0.16)
          : Math.min(width, height) * (0.08 + rand() * 0.36);

      const bx = width / 2 + Math.cos(angle) * dist;
      const by = height / 2 + Math.sin(angle) * dist;
      const cRand = rand();
      const color =
        cRand > redThreshold
          ? "#8C2028"
          : cRand > redThreshold * 0.45
          ? "#C5B9A6"
          : "#E8E1D8";

      particles.push({
        bx,
        by,
        x: bx,
        y: by,
        vx: 0,
        vy: 0,
        size: 1 + rand() * 1.8,
        color,
      });
    }

    let animId = 0;
    let time = 0;

    const render = () => {
      time += reducedMotion ? 0.004 : 0.016 * (0.3 + params.motion);
      const inter = interactionRef.current;
      inter.shockwave.strength *= 0.9;
      inter.speed *= 0.92;

      const pointerX = ((inter.x + 1) / 2) * width;
      const pointerY = ((1 - inter.y) / 2) * height;

      // 深黑底色（帶些微殘影）
      ctx.fillStyle = "rgba(8, 8, 8, 0.35)";
      ctx.fillRect(0, 0, width, height);

      // 中央極細軌道環
      ctx.strokeStyle = `rgba(140, 32, 40, ${0.2 + params.color * 0.35})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(
        width / 2,
        height / 2,
        Math.min(width, height) * (0.24 + params.form * 0.08),
        0,
        Math.PI * 2
      );
      ctx.stroke();

      const chaosAmp = reducedMotion ? 4 : 8 + params.chaos * 34;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const tx = p.bx + Math.sin(time + i * 0.13) * chaosAmp;
        const ty = p.by + Math.cos(time * 0.8 + i * 0.17) * chaosAmp;

        p.vx += (tx - p.x) * 0.02;
        p.vy += (ty - p.y) * 0.02;

        const dx = p.x - pointerX;
        const dy = p.y - pointerY;
        const dist = Math.hypot(dx, dy) + 0.01;

        if (inter.isHolding && dist < 240) {
          p.vx -= (dx / dist) * 1.6;
          p.vy -= (dy / dist) * 1.6;
        } else if (inter.isPointerActive && dist < 140) {
          const push = (1 - dist / 140) * (1.2 + inter.speed * 3);
          p.vx += (dx / dist) * push;
          p.vy += (dy / dist) * push;
        }

        if (inter.shockwave.strength > 0.05 && dist < 300) {
          p.vx += (dx / dist) * inter.shockwave.strength * 4;
          p.vy += (dy / dist) * inter.shockwave.strength * 4;
        }

        p.vx *= 0.88;
        p.vy *= 0.88;
        p.x += p.vx;
        p.y += p.vy;

        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }

      animId = requestAnimationFrame(render);
    };

    // 先填滿純黑背景，確保 PNG 匯出底色完整
    ctx.fillStyle = "#080808";
    ctx.fillRect(0, 0, width, height);
    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, [interactionRef, params, reducedMotion]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}