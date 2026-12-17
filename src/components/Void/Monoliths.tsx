"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { InteractionState } from "@/engines/InteractionEngine";
import { GenerationParams } from "@/engines/GenerationEngine";
import { SOLAR_THEMES, SolarCycle } from "@/engines/ThemeEngine";

interface MonolithsProps {
  interactionRef: React.MutableRefObject<InteractionState>;
  params: GenerationParams;
  cycle: SolarCycle;
}

export default function Monoliths({
  interactionRef,
  params,
  cycle,
}: MonolithsProps) {
  const monolithRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const { camera } = useThree();
  const theme = SOLAR_THEMES[cycle];

  useFrame((state, delta) => {
    const inter = interactionRef.current;
    const t = state.clock.elapsedTime;
    const speed = (0.25 + params.motion * 1.2) * (inter.vortex ? 2.4 : 1);

    const shakeX =
      inter.thumperWave > 0.05
        ? (Math.random() - 0.5) * inter.thumperWave * 0.18
        : 0;
    const shakeY =
      inter.thumperWave > 0.05
        ? (Math.random() - 0.5) * inter.thumperWave * 0.18
        : 0;

    camera.position.x =
      THREE.MathUtils.lerp(camera.position.x, inter.x * 0.75, 0.04) + shakeX;
    camera.position.y =
      THREE.MathUtils.lerp(camera.position.y, inter.y * 0.45, 0.04) + shakeY;
    camera.position.z = THREE.MathUtils.lerp(
      camera.position.z,
      inter.targetZoom,
      0.05
    );
    camera.lookAt(0, 0, 0);

    if (monolithRef.current) {
      monolithRef.current.rotation.y += delta * 0.08 * speed;
      const baseScale = 0.8 + params.form * 0.55;
      const targetScale = inter.isHolding
        ? baseScale * 0.84
        : baseScale + Math.sin(t * 0.5) * 0.04;
      monolithRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale * 1.45, targetScale),
        0.05
      );
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z -= delta * 0.06 * speed;
      ring1Ref.current.rotation.x = Math.PI * 0.42 + Math.sin(t * 0.2) * 0.12;
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.y += delta * 0.04 * speed;
      ring2Ref.current.rotation.x = Math.PI * 0.18;
    }
  });

  return (
    <group>
      <mesh ref={monolithRef}>
        <octahedronGeometry args={[1.15, 0]} />
        <meshBasicMaterial
          color={theme.particleAccent}
          wireframe
          transparent
          opacity={0.18 + params.density * 0.12}
        />
      </mesh>

      <mesh ref={ring1Ref}>
        <torusGeometry args={[2.9, 0.005, 16, 120]} />
        <meshBasicMaterial
          color={theme.accent}
          transparent
          opacity={0.34 + params.color * 0.4}
        />
      </mesh>

      <mesh ref={ring2Ref}>
        <torusGeometry args={[3.7, 0.003, 16, 120]} />
        <meshBasicMaterial
          color={theme.particleSecondary}
          transparent
          opacity={0.2}
        />
      </mesh>
    </group>
  );
}