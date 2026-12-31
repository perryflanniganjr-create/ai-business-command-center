let context: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  context ??= new Ctor();
  return context;
}

export function playTone(kind: "confirm" | "alert" | "command", enabled: boolean) {
  if (!enabled) return;
  const ctx = audio();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = kind === "alert" ? 220 : kind === "command" ? 520 : 380;
  gain.gain.value = 0.03;
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start();
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
  oscillator.stop(ctx.currentTime + 0.2);
}

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}
