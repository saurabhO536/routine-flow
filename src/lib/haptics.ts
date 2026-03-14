export type HapticPattern = "button" | "task-complete" | "streak";

const patterns: Record<HapticPattern, number | number[]> = {
  button: 8,
  "task-complete": 20,
  streak: [30, 40, 30],
};

export function triggerHaptic(pattern: HapticPattern) {
  if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
  navigator.vibrate(patterns[pattern]);
}
