// Turkey Trot — every sound is synthesised with WebAudio. No audio files,
// no network: the game ships no .mp3 or .wav at all.
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  // Browsers only allow audio after a user gesture; call from the first
  // click or keypress that starts the game.
  unlock() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
    }
    if (this.context.state === 'suspended') void this.context.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone({ frequency = 440, endFrequency = null, duration = 0.15, type = 'sine', volume = 0.16, delay = 0 }) {
    if (!this.context || this.muted) return;
    const startAt = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startAt);
    if (endFrequency !== null) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), startAt + duration);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.05);
  }

  noiseBurst({ duration = 0.12, volume = 0.2, delay = 0 }) {
    if (!this.context || this.muted) return;
    const startAt = this.context.currentTime + delay;
    const length = Math.max(1, Math.floor(this.context.sampleRate * duration));
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    const gain = this.context.createGain();
    source.buffer = buffer;
    gain.gain.setValueAtTime(volume, startAt);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    source.connect(gain).connect(this.context.destination);
    source.start(startAt);
  }

  gobble() {
    // Two quick descending clucks: the turkey's own voice.
    this.tone({ frequency: 520, endFrequency: 300, duration: 0.09, type: 'square', volume: 0.1 });
    this.tone({ frequency: 470, endFrequency: 260, duration: 0.11, type: 'square', volume: 0.1, delay: 0.09 });
    this.tone({ frequency: 420, endFrequency: 240, duration: 0.1, type: 'square', volume: 0.08, delay: 0.19 });
  }

  playJump() {
    this.tone({ frequency: 300, endFrequency: 640, duration: 0.16, type: 'sine', volume: 0.14 });
  }

  playDash() {
    this.noiseBurst({ duration: 0.16, volume: 0.1 });
    this.tone({ frequency: 220, endFrequency: 520, duration: 0.14, type: 'triangle', volume: 0.1 });
  }

  playPickup() {
    this.tone({ frequency: 880, duration: 0.08, type: 'triangle', volume: 0.14 });
    this.tone({ frequency: 1318, duration: 0.12, type: 'triangle', volume: 0.12, delay: 0.07 });
  }

  playFeather() {
    [1046, 1318, 1568].forEach((frequency, i) => {
      this.tone({ frequency, duration: 0.1, type: 'triangle', volume: 0.12, delay: i * 0.06 });
    });
  }

  playStumble() {
    this.noiseBurst({ duration: 0.18, volume: 0.22 });
    this.tone({ frequency: 180, endFrequency: 70, duration: 0.22, type: 'sawtooth', volume: 0.14 });
  }

  playSpotted() {
    // A short dissonant sting: the farmer has seen you.
    this.tone({ frequency: 220, duration: 0.22, type: 'sawtooth', volume: 0.16 });
    this.tone({ frequency: 233, duration: 0.22, type: 'sawtooth', volume: 0.16 });
    this.tone({ frequency: 440, endFrequency: 660, duration: 0.18, type: 'square', volume: 0.08, delay: 0.2 });
  }

  playCaught() {
    [392, 370, 349, 311].forEach((frequency, i) => {
      this.tone({ frequency, duration: 0.22, type: 'triangle', volume: 0.15, delay: i * 0.16 });
    });
  }

  playEscaped() {
    // A small major fanfare for making it to the forest gate.
    [523, 659, 784, 1046, 1318].forEach((frequency, i) => {
      this.tone({ frequency, duration: 0.24, type: 'triangle', volume: 0.14, delay: i * 0.11 });
    });
  }

  playStageClear() {
    [659, 784, 988].forEach((frequency, i) => {
      this.tone({ frequency, duration: 0.14, type: 'triangle', volume: 0.12, delay: i * 0.08 });
    });
  }

  startMusic() {
    if (!this.context || this.musicTimer !== null) return;
    // A gentle two-bar bass walk, one soft note per beat, looped with a timer.
    const bassLine = [110, 110, 131, 98, 110, 110, 147, 131];
    this.musicTimer = window.setInterval(() => {
      if (this.muted) return;
      const frequency = bassLine[this.musicStep % bassLine.length];
      this.musicStep += 1;
      this.tone({ frequency, duration: 0.42, type: 'sine', volume: 0.05 });
      if (this.musicStep % 2 === 0) this.noiseBurst({ duration: 0.03, volume: 0.02 });
    }, 430);
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
