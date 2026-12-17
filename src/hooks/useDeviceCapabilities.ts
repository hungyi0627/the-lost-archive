"use client";

import { useEffect, useState } from "react";

export interface DeviceCapabilities {
  isMobile: boolean;
  prefersReducedMotion: boolean;
  webglSupported: boolean;
}

function checkWebGLSupport(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function useDeviceCapabilities(): DeviceCapabilities {
  const [caps, setCaps] = useState<DeviceCapabilities>({
    isMobile: false,
    prefersReducedMotion: false,
    webglSupported: true,
  });

  useEffect(() => {
    const mediaMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateCapabilities = () => {
      const mobile =
        window.innerWidth < 768 ||
        /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

      setCaps({
        isMobile: mobile,
        prefersReducedMotion: mediaMotion.matches,
        webglSupported: checkWebGLSupport(),
      });
    };

    updateCapabilities();

    window.addEventListener("resize", updateCapabilities);
    mediaMotion.addEventListener("change", updateCapabilities);

    return () => {
      window.removeEventListener("resize", updateCapabilities);
      mediaMotion.removeEventListener("change", updateCapabilities);
    };
  }, []);

  return caps;
}