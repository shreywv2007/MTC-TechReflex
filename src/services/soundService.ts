/**
 * Sound Service
 * Manages all game sound effects using Web Audio API
 */

class SoundService {
  private audioContext: AudioContext | null = null;
  private sounds: Map<string, AudioBuffer> = new Map();
  private enabled: boolean = true;

  constructor() {
    // Initialize on user interaction (required for autoplay policy)
    if (typeof window !== 'undefined') {
      this.initAudioContext();
    }
  }

  private initAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API not supported');
    }
  }

  /**
   * Generate a soft pop sound for correct answers
   */
  private createCorrectSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.15;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate;
      // Soft pop with quick decay
      const envelope = Math.exp(-t * 20);
      const frequency = 800 + (200 * Math.exp(-t * 10));
      data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.3;
    }

    return buffer;
  }

  /**
   * Generate a buzzer sound for wrong answers
   */
  private createWrongSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.25;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate;
      // Harsh buzzer with decay
      const envelope = Math.exp(-t * 8);
      const frequency = 150;
      data[i] = (Math.sin(2 * Math.PI * frequency * t) + 
                 Math.sin(2 * Math.PI * (frequency * 1.5) * t)) * envelope * 0.2;
    }

    return buffer;
  }

  /**
   * Generate a beep sound for game start
   */
  private createGameStartSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.3;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate;
      // Rising beep
      const envelope = Math.min(1, t * 10) * Math.exp(-(t - 0.1) * 5);
      const frequency = 400 + (t * 600);
      data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.25;
    }

    return buffer;
  }

  /**
   * Generate arcade-style time up sound
   */
  private createTimeUpSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.8;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate;
      // Descending arcade tone
      const envelope = Math.exp(-t * 2);
      const frequency = 800 - (t * 600);
      data[i] = Math.sin(2 * Math.PI * frequency * t) * envelope * 0.3;
    }

    return buffer;
  }

  /**
   * Generate arcade end tone (success)
   */
  private createGameEndSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 1.0;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    // Victory melody: C-E-G-C
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    const noteLength = duration / notes.length;

    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate;
      const noteIndex = Math.min(Math.floor(t / noteLength), notes.length - 1);
      const noteTime = t - (noteIndex * noteLength);
      
      const envelope = Math.exp(-noteTime * 8) * 0.25;
      const frequency = notes[noteIndex];
      
      data[i] = Math.sin(2 * Math.PI * frequency * noteTime) * envelope;
    }

    return buffer;
  }

  /**
   * Generate combo sound (special achievement)
   */
  private createComboSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.4;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate;
      // Sparkly rising tone
      const envelope = Math.exp(-t * 6);
      const frequency = 600 + (t * 800);
      const harmonic = Math.sin(2 * Math.PI * frequency * 2 * t) * 0.3;
      data[i] = (Math.sin(2 * Math.PI * frequency * t) + harmonic) * envelope * 0.2;
    }

    return buffer;
  }

  /**
   * Initialize all sounds
   */
  async init() {
    if (!this.audioContext) {
      this.initAudioContext();
    }

    if (!this.audioContext) {
      console.warn('Could not initialize audio context');
      return;
    }

    // Resume context if suspended (required for autoplay policy)
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }

    // Generate all sound buffers
    this.sounds.set('correct', this.createCorrectSound());
    this.sounds.set('wrong', this.createWrongSound());
    this.sounds.set('gameStart', this.createGameStartSound());
    this.sounds.set('timeUp', this.createTimeUpSound());
    this.sounds.set('gameEnd', this.createGameEndSound());
    this.sounds.set('combo', this.createComboSound());
  }

  /**
   * Play a sound by name
   */
  play(soundName: string, volume: number = 1.0) {
    if (!this.enabled || !this.audioContext || this.audioContext.state === 'suspended') {
      return;
    }

    const buffer = this.sounds.get(soundName);
    if (!buffer) {
      console.warn(`Sound "${soundName}" not found`);
      return;
    }

    try {
      const source = this.audioContext.createBufferSource();
      const gainNode = this.audioContext.createGain();
      
      source.buffer = buffer;
      gainNode.gain.value = Math.max(0, Math.min(1, volume));
      
      source.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      source.start(0);
    } catch (e) {
      console.error('Error playing sound:', e);
    }
  }

  /**
   * Enable/disable all sounds
   */
  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  /**
   * Check if sounds are enabled
   */
  isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * Resume audio context (call on user interaction)
   */
  async resume() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }
}

// Export singleton instance
export const soundService = new SoundService();
