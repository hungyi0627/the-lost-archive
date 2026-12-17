export interface Shockwave {
  x: number;
  y: number;
  strength: number;
}

export interface InteractionState {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  speed: number;
  isPointerActive: boolean;
  isHolding: boolean;
  hasMoved: boolean;
  hasClicked: boolean;
  targetZoom: number;
  shockwave: Shockwave;
  idleTime: number;
  sandstorm: boolean;
  vortex: boolean;
  thumperWave: number;
  clickTimestamps: number[];
  wormsignLevel: number;
  wormActive: boolean;
  wormProgress: number;
  voiceEnabled: boolean;
  voiceEnergy: number;
  voiceBass: number;
  // 手機重力感應（-1 ~ 1）
  gyroEnabled: boolean;
  gravityX: number;
  gravityY: number;
}

export function createInteractionState(): InteractionState {
  return {
    x: 0,
    y: 0,
    prevX: 0,
    prevY: 0,
    vx: 0,
    vy: 0,
    speed: 0,
    isPointerActive: false,
    isHolding: false,
    hasMoved: false,
    hasClicked: false,
    targetZoom: 6.5,
    shockwave: { x: 0, y: 0, strength: 0 },
    idleTime: 0,
    sandstorm: false,
    vortex: false,
    thumperWave: 0,
    clickTimestamps: [],
    wormsignLevel: 0,
    wormActive: false,
    wormProgress: -2,
    voiceEnabled: false,
    voiceEnergy: 0,
    voiceBass: 0,
    gyroEnabled: false,
    gravityX: 0,
    gravityY: 0,
  };
}

export const POETIC_TRACES = [
  "THE DESERT REMEMBERS EVERY FOOTSTEP.",
  "SPICE DRIFTS THROUGH THE SILENCE.",
  "WALK WITHOUT RHYTHM, OR ATTRACT THE WORM.",
  "SOMETHING STIRS BENEATH THE SAND.",
  "THE VOICE COMMANDS THE DUST.",
  "TWO MOONS RISE OVER THE BLUE SANDS.",
  "THE HORIZON HAS NO END.",
];