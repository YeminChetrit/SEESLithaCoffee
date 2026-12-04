/**
 * Ambiance sonore facultative, synthétisée avec WebAudio : zéro fichier audio, zéro poids.
 * Un souffle grave pendant l'extraction, puis deux notes quand le café est prêt.
 */
export function createSound() {
  let ctx = null;
  let brew = null;

  function audio() {
    try {
      const Ctor = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!Ctor) return null;
      ctx = ctx || new Ctor();
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch {
      return null;
    }
  }

  function start() {
    if (brew) return;
    const c = audio();
    if (!c) return;
    const buffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const lowpass = c.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 420;
    const gain = c.createGain();
    gain.gain.value = 0.045;
    src.connect(lowpass).connect(gain).connect(c.destination);
    src.start();
    brew = { src, gain };
  }

  function stop() {
    if (!brew || !ctx) return;
    const { src, gain } = brew;
    brew = null;
    try {
      gain.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
      src.stop(ctx.currentTime + 0.7);
    } catch {
      /* déjà arrêté */
    }
  }

  function tone(freq, delay, duration) {
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.12, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.05);
  }

  function ready() {
    stop();
    if (!audio()) return;
    tone(880, 0, 0.3);
    tone(1318.5, 0.18, 0.55);
  }

  return { start, stop, ready };
}
