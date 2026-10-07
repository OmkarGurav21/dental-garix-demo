import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadJetbrains } from "@remotion/google-fonts/JetBrainsMono";

const jakarta = loadJakarta("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

const jetbrains = loadJetbrains("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

export const FONT = jakarta.fontFamily;
export const MONO = jetbrains.fontFamily;

export const C = {
  bg: "#080B10",
  panel: "rgba(255,255,255,0.045)",
  panelStrong: "rgba(255,255,255,0.07)",
  border: "rgba(255,255,255,0.09)",
  cyan: "#22d3ee",
  cyanDeep: "#06b6de",
  blue: "#3b82f6",
  emerald: "#10b981",
  amber: "#f59e0b",
  amberSoft: "#fde68a",
  rose: "#f43f5e",
  violet: "#a78bfa",
  pink: "#ec4899",
  text: "#f1f5f9",
  dim: "#94a3b8",
  dimmer: "#64748b",
  ghost: "rgba(148,163,184,0.5)",
};
