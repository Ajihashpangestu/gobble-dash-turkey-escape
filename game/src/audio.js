// Procedural sound for Gobble Dash: every effect is synthesised with
// WebAudio at run time, so the game ships no audio files and never
// touches the network. Sound starts on the first user gesture.

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;

  function ensureContext() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume();
      return true;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return false;
    ctx = new AudioCtor();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    return true;
  }

  function tone({ type = "sine", from = 440, to = null, seconds = 0.15, gain = 0.3, delay = 0 }) {
    if (!ensureContext()) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    if (to !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + seconds);
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(amp).connect(master);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  function noise({ seconds = 0.2, gain = 0.2, delay = 0, lowpass = 1200 }) {
    if (!ensureContext()) return;
    const start = ctx.currentTime + delay;
    const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = lowpass;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    source.connect(filter).connect(amp).connect(master);
    source.start(start);
  }

  // A short, cheerful banjo-ish loop: plucked triangle notes over a
  // walking bass, all scheduled a step at a time.
  const MELODY = [392, 494, 587, 494, 440, 587, 659, 587, 392, 494, 587, 784, 659, 587, 494, 440];
  const BASS = [98, 98, 147, 98, 110, 110, 165, 110];

  function playMusicStep() {
    if (!ctx || muted) return;
    const note = MELODY[musicStep % MELODY.length];
    tone({ type: "triangle", from: note, seconds: 0.16, gain: 0.12 });
    if (musicStep % 2 === 0) {
      tone({ type: "sine", from: BASS[(musicStep / 2) % BASS.length], seconds: 0.22, gain: 0.1 });
    }
    musicStep++;
  }

  return {
    unlock() {
      ensureContext();
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    get muted() {
      return muted;
    },
    startMusic() {
      if (!ensureContext() || musicTimer) return;
      musicStep = 0;
      musicTimer = window.setInterval(playMusicStep, 190);
    },
    stopMusic() {
      if (musicTimer) window.clearInterval(musicTimer);
      musicTimer = null;
    },
    gobble() {
      // A rapid descending warble: the turkey's panic call.
      for (let i = 0; i < 5; i++) {
        tone({ type: "sawtooth", from: 620 - i * 55, to: 380 - i * 30, seconds: 0.07, gain: 0.08, delay: i * 0.055 });
      }
    },
    jump() {
      tone({ type: "sine", from: 300, to: 720, seconds: 0.16, gain: 0.16 });
      noise({ seconds: 0.1, gain: 0.05, lowpass: 2400 });
    },
    flap() {
      noise({ seconds: 0.14, gain: 0.12, lowpass: 900 });
      tone({ type: "sine", from: 500, to: 900, seconds: 0.12, gain: 0.1 });
    },
    dash() {
      noise({ seconds: 0.3, gain: 0.16, lowpass: 3200 });
      tone({ type: "triangle", from: 240, to: 980, seconds: 0.28, gain: 0.1 });
    },
    corn() {
      tone({ type: "sine", from: 880, seconds: 0.09, gain: 0.16 });
      tone({ type: "sine", from: 1318, seconds: 0.14, gain: 0.14, delay: 0.07 });
    },
    feather() {
      tone({ type: "triangle", from: 659, seconds: 0.1, gain: 0.14 });
      tone({ type: "triangle", from: 988, seconds: 0.12, gain: 0.14, delay: 0.08 });
      tone({ type: "triangle", from: 1318, seconds: 0.2, gain: 0.12, delay: 0.16 });
    },
    hit() {
      tone({ type: "square", from: 160, to: 60, seconds: 0.22, gain: 0.2 });
      noise({ seconds: 0.18, gain: 0.18, lowpass: 700 });
    },
    knifeWhistle() {
      tone({ type: "sine", from: 2200, to: 700, seconds: 0.28, gain: 0.07 });
    },
    flameWhoosh() {
      noise({ seconds: 0.35, gain: 0.14, lowpass: 1600 });
    },
    spotted() {
      tone({ type: "square", from: 740, seconds: 0.09, gain: 0.12 });
      tone({ type: "square", from: 740, seconds: 0.12, gain: 0.12, delay: 0.12 });
    },
    stageClear() {
      [523, 659, 784, 1046].forEach((note, i) =>
        tone({ type: "triangle", from: note, seconds: 0.16, gain: 0.14, delay: i * 0.09 }),
      );
    },
    caught() {
      tone({ type: "sawtooth", from: 392, to: 98, seconds: 0.7, gain: 0.16 });
      this.gobble();
    },
    escaped() {
      [523, 659, 784, 1046, 1318].forEach((note, i) =>
        tone({ type: "triangle", from: note, seconds: 0.22, gain: 0.15, delay: i * 0.11 }),
      );
    },
  };
}
