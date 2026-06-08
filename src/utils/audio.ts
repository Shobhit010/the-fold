/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class AudioSynthesizer {
  private ctx: AudioContext | null = null;
  private primaryGain: GainNode | null = null;
  private isMuted: boolean = false;
  private ambientOsc: OscillatorNode | null = null;
  private ambientGain: GainNode | null = null;

  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.primaryGain = this.ctx.createGain();
      this.primaryGain.gain.setValueAtTime(0.5, this.ctx.currentTime);
      this.primaryGain.connect(this.ctx.destination);
      this.startAmbientDrone();
    } catch (e) {
      console.warn('Web Audio API not supported', e);
    }
  }

  setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.primaryGain && this.ctx) {
      this.primaryGain.gain.setValueAtTime(muted ? 0 : 0.4, this.ctx.currentTime);
    }
  }

  getMuted() {
    return this.isMuted;
  }

  private resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Plays a beautiful, physical paper crease rustle sound
  playFold() {
    this.init();
    this.resume();
    if (this.isMuted || !this.ctx || !this.primaryGain) return;

    const now = this.ctx.currentTime;
    
    // Create soft brown noise for the rustle
    const bufferSize = this.ctx.sampleRate * 0.3; // 0.3 seconds
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    // Fill the buffer with Brown noise
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5; // boost Brown noise loss
    }
    
    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = buffer;

    // Filter to make it sound like stiff paper creasing
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(400, now);
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.3);
    filter.Q.setValueAtTime(2.0, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.3, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    noiseNode.connect(filter);
    filter.connect(gain);
    gain.connect(this.primaryGain);

    noiseNode.start(now);

    // Complement node: A low-pitched warm thump for the paper impact folding together
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + 0.15);

    oscGain.gain.setValueAtTime(0.4, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(oscGain);
    oscGain.connect(this.primaryGain);

    osc.start(now);
    osc.stop(now + 0.2);
  }

  // Ticks smoothly as the light spark slides along pathways
  playStep() {
    this.init();
    this.resume();
    if (this.isMuted || !this.ctx || !this.primaryGain) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.04);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.primaryGain);

    osc.start(now);
    osc.stop(now + 0.06);
  }

  // Interactive Key collection sound (rising Major 7th arpeggio)
  playCollect() {
    this.init();
    this.resume();
    if (this.isMuted || !this.ctx || !this.primaryGain) return;

    const now = this.ctx.currentTime;
    const notes = [329.63, 392.00, 493.88, 587.33]; // E4, G4, B4, D5 (Em7 feel)
    
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.primaryGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      
      gain.gain.setValueAtTime(0.12, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.25);
      
      osc.connect(gain);
      gain.connect(this.primaryGain);
      
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.3);
    });
  }

  // Locked gate opening sequence
  playUnlock() {
    this.init();
    this.resume();
    if (this.isMuted || !this.ctx || !this.primaryGain) return;

    const now = this.ctx.currentTime;
    
    // First clack
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.frequency.setValueAtTime(220, now);
    gain1.gain.setValueAtTime(0.2, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc1.connect(gain1);
    gain1.connect(this.primaryGain);
    osc1.start(now);
    osc1.stop(now + 0.1);

    // Second clack (low resonant slide)
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(140, now + 0.1);
    osc2.frequency.linearRampToValueAtTime(90, now + 0.25);
    
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, now);
    
    gain2.gain.setValueAtTime(0.15, now + 0.1);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    
    osc2.connect(filter);
    filter.connect(gain2);
    gain2.connect(this.primaryGain);
    osc2.start(now + 0.1);
    osc2.stop(now + 0.35);
  }

  // Level cleared (gorgeous glowing victory chord sweep)
  playVictory() {
    this.init();
    this.resume();
    if (this.isMuted || !this.ctx || !this.primaryGain) return;

    const now = this.ctx.currentTime;
    // Beautiful cosmic pentatonic stack: F3 (174.61), C4 (261.63), G4 (392.00), C5 (523.25), D5 (587.33), G5 (783.99)
    const frequencies = [174.61, 261.63, 392.00, 523.25, 587.33, 783.99];
    
    frequencies.forEach((freq, idx) => {
      if (!this.ctx || !this.primaryGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.1);
      
      gain.gain.setValueAtTime(0.001, now + idx * 0.1);
      gain.gain.linearRampToValueAtTime(0.15, now + idx * 0.1 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.8);
      
      osc.connect(gain);
      gain.connect(this.primaryGain);
      
      osc.start(now + idx * 0.1);
      osc.stop(now + idx * 0.1 + 0.9);
    });
  }

  // Background ambient hum that makes space feel folded
  private startAmbientDrone() {
    if (!this.ctx || !this.primaryGain) return;
    try {
      const now = this.ctx.currentTime;
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(0.03, now); // soft baseline volume

      this.ambientOsc = this.ctx.createOscillator();
      this.ambientOsc.type = 'triangle';
      this.ambientOsc.frequency.setValueAtTime(82.41, now); // Low E2

      // Create a slowly oscillating filter to simulate paper expansion & compression
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(150, now);

      // Low frequency oscillator (LFO) to sweep the filter frequency
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(0.15, now); // 0.15Hz (slow sweep)
      lfoGain.gain.setValueAtTime(50, now); // range +/- 50Hz

      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      
      this.ambientOsc.connect(filter);
      filter.connect(this.ambientGain);
      this.ambientGain.connect(this.primaryGain);

      lfo.start(now);
      this.ambientOsc.start(now);
    } catch (e) {
      console.warn('Could not launch theme hum', e);
    }
  }
}

export const gameAudio = new AudioSynthesizer();
