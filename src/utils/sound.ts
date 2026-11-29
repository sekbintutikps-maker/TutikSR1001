// Efek suara sintetis ringan via WebAudio API tanpa file audio eksternal

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delaySec = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export const soundFX = {
  click(muted: boolean) {
    if (muted) return;
    playTone(540, 0.06, 'triangle', 0.045);
  },
  record(muted: boolean) {
    if (muted) return;
    playTone(523.25, 0.09, 'sine', 0.07, 0);
    playTone(659.25, 0.12, 'sine', 0.07, 0.07);
  },
  correct(muted: boolean) {
    if (muted) return;
    playTone(523.25, 0.1, 'triangle', 0.08, 0);
    playTone(659.25, 0.1, 'triangle', 0.08, 0.08);
    playTone(783.99, 0.18, 'triangle', 0.09, 0.16);
  },
  wrong(muted: boolean) {
    if (muted) return;
    playTone(260, 0.12, 'sawtooth', 0.05, 0);
    playTone(210, 0.16, 'sawtooth', 0.05, 0.1);
  },
  missionComplete(muted: boolean) {
    if (muted) return;
    playTone(523.25, 0.11, 'triangle', 0.08, 0);
    playTone(659.25, 0.11, 'triangle', 0.08, 0.09);
    playTone(783.99, 0.11, 'triangle', 0.08, 0.18);
    playTone(1046.5, 0.25, 'triangle', 0.1, 0.27);
  },
};
