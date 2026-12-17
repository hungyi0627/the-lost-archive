"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { InteractionState } from "@/engines/InteractionEngine";
import {
  GenerationParams,
  createSeededRandom,
} from "@/engines/GenerationEngine";
import { SOLAR_THEMES, SolarCycle } from "@/engines/ThemeEngine";

interface ParticleFieldProps {
  interactionRef: React.MutableRefObject<InteractionState>;
  params: GenerationParams;
  cycle: SolarCycle;
  maxCount?: number;
}

export default function ParticleField({
  interactionRef,
  params,
  cycle,
  maxCount = 3200,
}: ParticleFieldProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const { viewport } = useThree();

  const { positions, basePositions, velocities, colors } = useMemo(() => {
    return {
      positions: new Float32Array(maxCount * 3),
      basePositions: new Float32Array(maxCount * 3),
      velocities: new Float32Array(maxCount * 3),
      colors: new Float32Array(maxCount * 3),
    };
  }, [maxCount]);

  useEffect(() => {
    const rand = createSeededRandom(params.seed);
    const theme = SOLAR_THEMES[cycle];
    const colorPrimary = new THREE.Color(theme.particlePrimary);
    const colorSecondary = new THREE.Color(theme.particleSecondary);
    const colorAccent = new THREE.Color(theme.particleAccent);

    for (let i = 0; i < maxCount; i++) {
      const i3 = i * 3;
      const u = rand();
      const v = rand();
      const w = rand();

      const theta = u * Math.PI * 2;
      const spreadX = (u - 0.5) * 11;
      const spreadZ = (v - 0.5) * 10;
      const duneY =
        Math.sin(spreadX * 0.65) * Math.cos(spreadZ * 0.45) * 1.15 -
        0.4 +
        (w - 0.5) * 2.2;

      const ringRadius = 2.0 + w * 3.6;
      const rx = ringRadius * Math.cos(theta);
      const ry = (v - 0.5) * 1.4;
      const rz = ringRadius * Math.sin(theta);

      const x = THREE.MathUtils.lerp(spreadX, rx, params.form);
      const y = THREE.MathUtils.lerp(duneY, ry, params.form);
      const z = THREE.MathUtils.lerp(spreadZ, rz, params.form);

      basePositions[i3] = x;
      basePositions[i3 + 1] = y;
      basePositions[i3 + 2] = z;

      if (positions[i3] === 0 && positions[i3 + 1] === 0) {
        positions[i3] = x;
        positions[i3 + 1] = y;
        positions[i3 + 2] = z;
      }

      const cRand = rand();
      const accentThreshold = 1 - (0.16 + params.color * 0.72);
      const c =
        cRand > accentThreshold
          ? colorAccent
          : cRand > accentThreshold * 0.42
          ? colorSecondary
          : colorPrimary;

      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    if (pointsRef.current) {
      const geo = pointsRef.current.geometry;
      (geo.attributes.color as THREE.BufferAttribute).needsUpdate = true;
      (geo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }
  }, [
    params.seed,
    params.form,
    params.color,
    cycle,
    maxCount,
    basePositions,
    positions,
    colors,
  ]);

  useEffect(() => {
    if (pointsRef.current) {
      const activeCount = Math.max(250, Math.floor(maxCount * params.density));
      pointsRef.current.geometry.setDrawRange(0, activeCount);
    }
  }, [params.density, maxCount]);

  useFrame((state, delta) => {
    const points = pointsRef.current;
    if (!points) return;

    const dt = Math.min(delta, 0.05);
    const time = state.clock.elapsedTime;
    const inter = interactionRef.current;

    const pointerX = (inter.x * viewport.width) / 2;
    const pointerY = (inter.y * viewport.height) / 2;

    const posAttr = points.geometry.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;

    inter.shockwave.strength *= 0.9;
    inter.thumperWave *= 0.92;
    inter.speed *= 0.92;
    inter.idleTime += dt;

    if (inter.wormActive) {
      inter.wormProgress += dt * 0.75;
      if (inter.wormProgress > 1.8) {
        inter.wormActive = false;
        inter.wormProgress = -2;
        inter.wormsignLevel = 0;
      }
    }

    const activeCount = Math.max(250, Math.floor(maxCount * params.density));
    const motionSpeed = 0.18 + params.motion * 1.1;
    const chaosAmp = 0.12 + params.chaos * 1.1;
    const wormWorldX = inter.wormProgress * 7.5;

    for (let i = 0; i < activeCount; i++) {
      const i3 = i * 3;
      const px = arr[i3];
      const py = arr[i3 + 1];
      const pz = arr[i3 + 2];

      const bx = basePositions[i3];
      const by = basePositions[i3 + 1];
      const bz = basePositions[i3 + 2];

      // 1. 基礎沙漠漂浮（開啟重力感應時減弱回彈，讓沙粒能自由滑落）
      const driftX = Math.sin(time * 0.4 * motionSpeed + i * 0.013) * chaosAmp;
      const driftY = Math.cos(time * 0.32 * motionSpeed + i * 0.017) * chaosAmp;
      const driftZ =
        Math.sin(time * 0.25 * motionSpeed + i * 0.011) * (chaosAmp * 0.7);

      const returnPull = inter.gyroEnabled
        ? 0.0025
        : inter.sandstorm
        ? 0.004
        : inter.vortex
        ? 0.005
        : 0.014;

      velocities[i3] += (bx + driftX - px) * returnPull;
      velocities[i3 + 1] += (by + driftY - py) * returnPull;
      velocities[i3 + 2] += (bz + driftZ - pz) * returnPull;

      // 2. 手機重力感應（沙漏傾斜滑落 + 邊界堆積）
      if (inter.gyroEnabled) {
        velocities[i3] += inter.gravityX * 0.042;
        velocities[i3 + 1] += inter.gravityY * 0.042;

        // 柔性邊界，讓沙粒像在玻璃沙漏裡一樣堆積在傾斜側
        const boundX = 5.5;
        const boundY = 3.8;
        if (arr[i3] > boundX) {
          arr[i3] = boundX;
          velocities[i3] *= -0.25;
        } else if (arr[i3] < -boundX) {
          arr[i3] = -boundX;
          velocities[i3] *= -0.25;
        }
        if (arr[i3 + 1] > boundY) {
          arr[i3 + 1] = boundY;
          velocities[i3 + 1] *= -0.25;
        } else if (arr[i3 + 1] < -boundY) {
          arr[i3 + 1] = -boundY;
          velocities[i3 + 1] *= -0.25;
        }
      }

      // 3. 音言麥克風克拉尼沙畫
      if (inter.voiceEnabled && inter.voiceEnergy > 0.04) {
        const freq = 1.6 + inter.voiceBass * 2.4;
        const chladni =
          Math.sin(px * freq) * Math.cos(pz * freq) -
          Math.cos(px * freq * 0.7) * Math.sin(py * freq * 0.7);
        velocities[i3] += chladni * inter.voiceEnergy * 0.065;
        velocities[i3 + 1] +=
          Math.sin(px * freq + time * 6) * inter.voiceBass * 0.09;
        velocities[i3 + 2] += chladni * inter.voiceEnergy * 0.05;
      }

      // 4. 地底巨物橫掃翻湧
      if (inter.wormActive) {
        const distToWorm = Math.abs(px - wormWorldX);
        if (distToWorm < 2.6) {
          const surge = 1 - distToWorm / 2.6;
          velocities[i3 + 1] += surge * 0.19;
          velocities[i3] += (px > wormWorldX ? 1 : -1) * surge * 0.07;
          velocities[i3 + 2] += Math.sin(time * 10 + i) * surge * 0.08;
        }
      }

      // 5. 沙暴模式
      if (inter.sandstorm) {
        velocities[i3] += 0.045 + (i % 5) * 0.006;
        velocities[i3 + 1] += Math.sin(time * 4 + i * 0.1) * 0.018;
        if (px > 7.5) {
          arr[i3] = -7.5;
          velocities[i3] *= 0.2;
        }
      }

      // 6. 香料漩渦
      if (inter.vortex) {
        const r = Math.hypot(px, pz) + 0.01;
        velocities[i3] += (-pz / r) * 0.045 - px * 0.006;
        velocities[i3 + 2] += (px / r) * 0.045 - pz * 0.006;
        velocities[i3 + 1] += Math.sin(time * 2 + r) * 0.008;
      }

      // 7. 沙槌地震波
      if (inter.thumperWave > 0.03) {
        const distCenter = Math.hypot(px, py, pz) + 0.01;
        const ripple =
          Math.sin(distCenter * 2.2 - time * 12) * inter.thumperWave * 0.08;
        velocities[i3] += (px / distCenter) * inter.thumperWave * 0.055;
        velocities[i3 + 1] += ripple + inter.thumperWave * 0.03;
        velocities[i3 + 2] += (pz / distCenter) * inter.thumperWave * 0.055;
      }

      // 8. 滑鼠／觸控互動
      const dx = px - pointerX;
      const dy = py - pointerY;
      const dist = Math.sqrt(dx * dx + dy * dy + pz * pz * 0.2) + 0.001;

      if (inter.isHolding) {
        if (dist < 4.5) {
          const pull = (1 - dist / 4.5) * 0.095;
          velocities[i3] -= (dx / dist) * pull;
          velocities[i3 + 1] -= (dy / dist) * pull;
          velocities[i3 + 2] -= pz * 0.02;
        }
      } else if (inter.isPointerActive && dist < 2.8) {
        const force = (1 - dist / 2.8) * (0.028 + inter.speed * 0.13);
        velocities[i3] += (dx / dist) * force + inter.vx * 0.045;
        velocities[i3 + 1] += (dy / dist) * force + inter.vy * 0.045;
      }

      // 9. 點擊衝擊波
      if (inter.shockwave.strength > 0.02) {
        const sdx = px - inter.shockwave.x;
        const sdy = py - inter.shockwave.y;
        const sDist = Math.sqrt(sdx * sdx + sdy * sdy) + 0.01;
        if (sDist < 5.0) {
          const blast = (1 - sDist / 5.0) * inter.shockwave.strength * 0.16;
          velocities[i3] += (sdx / sDist) * blast;
          velocities[i3 + 1] += (sdy / sDist) * blast;
        }
      }

      velocities[i3] *= 0.9;
      velocities[i3 + 1] *= 0.9;
      velocities[i3 + 2] *= 0.9;

      arr[i3] += velocities[i3];
      arr[i3 + 1] += velocities[i3 + 1];
      arr[i3 + 2] += velocities[i3 + 2];
    }

    posAttr.needsUpdate = true;

    points.rotation.y += dt * (0.015 + params.motion * 0.07);
    points.rotation.x = THREE.MathUtils.lerp(
      points.rotation.x,
      inter.y * 0.12,
      0.03
    );
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.034 + params.density * 0.016}
        vertexColors
        transparent
        opacity={0.9}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}