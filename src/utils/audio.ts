let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type SoundKind = 'move' | 'capture' | 'check' | 'win' | 'wrong' | 'tap';

export function playChessSound(kind: SoundKind, enabled = true): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  const tone = (freq: number, start: number, duration: number, type: OscillatorType, gainVal: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(gainVal, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration);
  };

  switch (kind) {
    case 'move':
      tone(290, now, 0.065, 'triangle', 0.14);
      tone(190, now + 0.015, 0.055, 'sine', 0.08);
      break;
    case 'capture':
      tone(160, now, 0.09, 'sawtooth', 0.11);
      tone(95, now + 0.01, 0.11, 'triangle', 0.14);
      break;
    case 'check':
      tone(580, now, 0.09, 'triangle', 0.12);
      tone(760, now + 0.075, 0.14, 'sine', 0.11);
      break;
    case 'win':
      tone(523.25, now, 0.14, 'triangle', 0.12);
      tone(659.25, now + 0.11, 0.14, 'triangle', 0.12);
      tone(783.99, now + 0.22, 0.28, 'sine', 0.13);
      break;
    case 'wrong':
      tone(195, now, 0.12, 'sawtooth', 0.08);
      tone(145, now + 0.09, 0.16, 'sawtooth', 0.07);
      break;
    case 'tap':
      tone(420, now, 0.035, 'sine', 0.05);
      break;
  }
}
