// Procedural Web Audio API sound effects + British English Web Speech API voice guide
// 100% offline-capable, zero external audio dependencies!

class MagicAudioEngine {
  private ctx: AudioContext | null = null;
  public sfxEnabled = true;
  public voiceEnabled = true;
  public preferredVoiceUri = '';
  private cachedVoices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        this.cachedVoices = window.speechSynthesis.getVoices();
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  public unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if ('speechSynthesis' in window) {
      this.cachedVoices = window.speechSynthesis.getVoices();
    }
  }

  public getVoices(): SpeechSynthesisVoice[] {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    const list = window.speechSynthesis.getVoices();
    if (list.length > 0) this.cachedVoices = list;
    return this.cachedVoices;
  }

  private pickBritishVoice(): SpeechSynthesisVoice | null {
    const voices = this.getVoices();
    if (voices.length === 0) return null;

    if (this.preferredVoiceUri) {
      const match = voices.find((v) => v.voiceURI === this.preferredVoiceUri);
      if (match) return match;
    }

    const gbVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en-gb'));
    if (gbVoices.length > 0) {
      // Prefer warm, clear female UK voices commonly found on Android / Samsung / Edge / Chrome
      const preferredKeywords = ['female', 'libby', 'sonia', 'hazel', 'serena', 'martha', 'kate', 'google uk english female', 'samantha'];
      for (const kw of preferredKeywords) {
        const hit = gbVoices.find((v) => v.name.toLowerCase().includes(kw));
        if (hit) return hit;
      }
      return gbVoices[0];
    }

    const anyEn = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    return anyEn || voices[0];
  }

  public speak(text: string, opts?: { rate?: number; pitch?: number; interrupt?: boolean }) {
    if (!this.voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      if (opts?.interrupt !== false) {
        window.speechSynthesis.cancel();
      }
      const utter = new SpeechSynthesisUtterance(text);
      const voice = this.pickBritishVoice();
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang || 'en-GB';
      } else {
        utter.lang = 'en-GB';
      }
      utter.rate = opts?.rate ?? 0.92;
      utter.pitch = opts?.pitch ?? 1.12;
      utter.volume = 1.0;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore synthesis errors on restricted browsers
    }
  }

  public stopSpeaking() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public speakLetterPhonics(letter: string) {
    const upper = letter.toUpperCase();
    const phonicsSpoken: Record<string, string> = {
      A: 'a', B: 'buh', C: 'kuh', D: 'duh', E: 'eh', F: 'fff', G: 'guh',
      H: 'huh', I: 'ih', J: 'juh', K: 'kuh', L: 'lll', M: 'mmm', N: 'nnn',
      O: 'oh', P: 'puh', Q: 'kwuh', R: 'rrr', S: 'sss', T: 'tuh', U: 'uh',
      V: 'vvv', W: 'wuh', X: 'ks', Y: 'yuh', Z: 'zzz'
    };
    this.speak(phonicsSpoken[upper] || upper.toLowerCase(), { rate: 0.9, pitch: 1.15 });
  }

  public speakLetterName(letter: string) {
    const upper = letter.toUpperCase();
    // Ensure British "zed"
    const spoken = upper === 'Z' ? 'zed' : upper;
    this.speak(spoken, { rate: 0.88, pitch: 1.12 });
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.16,
    delay = 0,
    slideToFreq?: number
  ) {
    if (!this.sfxEnabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playTap() {
    this.playTone(580, 0.08, 'sine', 0.12, 0, 740);
  }

  public playCountPop(index: number) {
    // Rising pentatonic marimba note for counting 1..20!
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
    const freq = scale[index % scale.length];
    this.playTone(freq, 0.16, 'triangle', 0.18, 0, freq * 1.03);
  }

  public playCrystalPop() {
    this.playTone(987.77, 0.11, 'sine', 0.16, 0, 1567.98);
    this.playTone(1318.51, 0.14, 'triangle', 0.12, 0.04, 1975.53);
  }

  public playSparkle() {
    const notes = [659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((n, i) => {
      this.playTone(n, 0.22, 'sine', 0.11, i * 0.055);
    });
  }

  public playSuccess() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.26, 'triangle', 0.16, i * 0.075);
      this.playTone(n * 2, 0.2, 'sine', 0.07, i * 0.075 + 0.02);
    });
  }

  public playGentleTryAgain() {
    // Warm, non-punishing soft marimba "boop-boop"
    this.playTone(349.23, 0.14, 'sine', 0.11, 0, 311.13);
    this.playTone(293.66, 0.16, 'sine', 0.1, 0.12);
  }

  public playFanfare() {
    const melody = [
      { f: 523.25, d: 0.14, t: 0 },
      { f: 659.25, d: 0.14, t: 0.11 },
      { f: 783.99, d: 0.14, t: 0.22 },
      { f: 1046.5, d: 0.42, t: 0.34 },
      { f: 783.99, d: 0.14, t: 0.54 },
      { f: 1046.5, d: 0.55, t: 0.68 }
    ];
    melody.forEach((m) => {
      this.playTone(m.f, m.d, 'triangle', 0.18, m.t);
      this.playTone(m.f * 1.5, m.d * 0.8, 'sine', 0.06, m.t + 0.02);
    });
  }

  public playWandNote(progressRatio: number) {
    const freq = 440 + Math.min(1, Math.max(0, progressRatio)) * 660;
    this.playTone(freq, 0.09, 'sine', 0.07);
  }

  public playStickerNote(freq: number) {
    this.playTone(freq, 0.22, 'triangle', 0.15, 0, freq * 1.08);
    this.playTone(freq * 2, 0.16, 'sine', 0.07, 0.04);
  }
}

export const audio = new MagicAudioEngine();

const PRAISE_PHRASES = [
  'Brilliant!',
  'Well done!',
  'Superstar!',
  'Magical job!',
  'Clever princess!',
  'Hooray! You did it!',
  'Sparkling work!',
  'Amazing!'
];

export function pickPraise(childName?: string): string {
  const base = PRAISE_PHRASES[Math.floor(Math.random() * PRAISE_PHRASES.length)];
  const trimmed = childName?.trim();
  if (trimmed && Math.random() < 0.55) {
    return `${base} ${trimmed}!`;
  }
  return base;
}

const ENCOURAGE_PHRASES = [
  'Nearly! Have another go!',
  'Ooh, so close! Try another one!',
  'Good try! Let us look closely!',
  'Almost there! You can do it!'
];

export function pickEncouragement(): string {
  return ENCOURAGE_PHRASES[Math.floor(Math.random() * ENCOURAGE_PHRASES.length)];
}
