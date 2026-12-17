export interface GenerationParams {
  seed: string;
  form: number;    // 0 ~ 1：空間形狀結構（球體 → 軌道環 → 星雲）
  density: number; // 0 ~ 1：粒子數量與存在感
  motion: number;  // 0 ~ 1：動態與旋轉強度
  chaos: number;   // 0 ~ 1：有機擾動與混亂度
  color: number;   // 0 ~ 1：暗紅色（#8C2028）的滲透比例
  texture: number; // 0 ~ 1：35mm 底片顆粒與漏光強度
}

export const DEFAULT_PARAMS: GenerationParams = {
  seed: "ARC-001A",
  form: 0.45,
  density: 0.72,
  motion: 0.5,
  chaos: 0.38,
  color: 0.25,
  texture: 0.55,
};

// 產生隨機的可讀種子碼（例如 ARC-7F9A）
export function generateSeed(): string {
  const chars = "0123456789ABCDEF";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `ARC-${code}`;
}

// 將字串轉成 32-bit 數字雜湊
function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Mulberry32 可重現隨機數產生器（回傳 0 ~ 1）
export function createSeededRandom(seed: string): () => number {
  let a = hashString(seed);
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}