export type SolarCycle = "amber" | "eclipse" | "spiceBlue";

export interface CycleTheme {
  id: SolarCycle;
  label: string;
  bg: string;
  fog: string;
  accent: string;
  particlePrimary: string;
  particleSecondary: string;
  particleAccent: string;
  leakPrimary: string;
  leakSecondary: string;
  flashColor: string;
}

export const SOLAR_THEMES: Record<SolarCycle, CycleTheme> = {
  amber: {
    id: "amber",
    label: "SOLAR: AMBER",
    bg: "#0C0907",
    fog: "#140F0B",
    accent: "#C87A3B",
    particlePrimary: "#EFE3D0",
    particleSecondary: "#C9B396",
    particleAccent: "#D98236",
    leakPrimary: "rgba(214,132,58,0.42)",
    leakSecondary: "rgba(201,155,98,0.28)",
    flashColor: "rgba(217,130,54,0.48)",
  },
  eclipse: {
    id: "eclipse",
    label: "SOLAR: ECLIPSE",
    bg: "#0B0606",
    fog: "#1A0A08",
    accent: "#C94425",
    particlePrimary: "#F0D2C4",
    particleSecondary: "#B36A52",
    particleAccent: "#D93B1C",
    leakPrimary: "rgba(209,62,30,0.45)",
    leakSecondary: "rgba(138,34,20,0.32)",
    flashColor: "rgba(217,59,28,0.5)",
  },
  spiceBlue: {
    id: "spiceBlue",
    label: "SOLAR: BLUE NIGHT",
    bg: "#050911",
    fog: "#091224",
    accent: "#3B82C8",
    particlePrimary: "#DCE8F7",
    particleSecondary: "#7A9BBF",
    particleAccent: "#2A7AE2", // 弗瑞曼人「伊巴德之眼」香料深藍
    leakPrimary: "rgba(42,122,226,0.38)",
    leakSecondary: "rgba(24,68,140,0.32)",
    flashColor: "rgba(42,122,226,0.46)",
  },
};

export const SOLAR_CYCLE_ORDER: SolarCycle[] = [
  "amber",
  "eclipse",
  "spiceBlue",
];