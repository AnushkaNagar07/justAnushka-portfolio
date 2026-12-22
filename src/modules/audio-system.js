export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.isEnabled = false;
    this.ambientGain = null;
    this.ambientOsc1 = null;
    this.ambientOsc2 = null;

    // Pentatonic scale frequencies in Hz (soft atmospheric tuning)
    this.scale = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25]; // C, D, E, G, A, C, D, E
  }

  initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggle() {
    this.initContext();
    this.isEnabled = !this.isEnabled;

    if (this.isEnabled) {
      this.startAmbientDrone();
      this.playGlassChime(523.25);
    } else {
      this.stopAmbientDrone();
    }

    return this.isEnabled;
  }

  startAmbientDrone() {
    if (!this.ctx || this.ambientGain) return;

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    this.ambientGain.gain.exponentialRampToValueAtTime(0.04, this.ctx.currentTime + 3);
    this.ambientGain.connect(this.ctx.destination);

    // Warm dual harmonic detuned sine waves
    this.ambientOsc1 = this.ctx.createOscillator();
    this.ambientOsc1.type = 'sine';
    this.ambientOsc1.frequency.setValueAtTime(130.81, this.ctx.currentTime); // C3

    this.ambientOsc2 = this.ctx.createOscillator();
    this.ambientOsc2.type = 'triangle';
    this.ambientOsc2.frequency.setValueAtTime(196.00, this.ctx.currentTime); // G3

    this.ambientOsc1.connect(this.ambientGain);
    this.ambientOsc2.connect(this.ambientGain);

    this.ambientOsc1.start();
    this.ambientOsc2.start();
  }

  stopAmbientDrone() {
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 1);
      setTimeout(() => {
        if (this.ambientOsc1) {
          this.ambientOsc1.stop();
          this.ambientOsc1.disconnect();
          this.ambientOsc1 = null;
        }
        if (this.ambientOsc2) {
          this.ambientOsc2.stop();
          this.ambientOsc2.disconnect();
          this.ambientOsc2 = null;
        }
        if (this.ambientGain) {
          this.ambientGain.disconnect();
          this.ambientGain = null;
        }
      }, 1000);
    }
  }

  playGlassChime(freq = null) {
    if (!this.isEnabled || !this.ctx) return;

    const chosenFreq = freq || this.scale[Math.floor(Math.random() * this.scale.length)];
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(chosenFreq, now);

    // Subtle pitch glissando like struck crystal glass
    osc.frequency.exponentialRampToValueAtTime(chosenFreq * 1.01, now + 0.1);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 1.8);
  }

  playShatterChord() {
    if (!this.isEnabled || !this.ctx) return;
    // Play 3 cascading pentatonic notes
    [0, 120, 240].forEach((delay, idx) => {
      setTimeout(() => {
        const note = this.scale[3 + idx];
        this.playGlassChime(note);
      }, delay);
    });
  }
}
