import { useEffect, useRef } from 'react';
import { type NewYearEffect, getNewYear } from './newYearPreferences';

const snowmanChimeEvent = 'kep:new-year:snowman-chime';
export function playSnowmanChime() {
  window.dispatchEvent(new Event(snowmanChimeEvent));
}

type Tone = readonly [pitch: number, delay: number, duration: number, endPitch?: number];
const phrases: Record<NewYearEffect, { timbre: OscillatorType; notes: Tone[]; repeat?: number }> = {
  tree: {
    timbre: 'triangle',
    notes: [
      [392, 0, 0.23],
      [493.88, 0.15, 0.25],
      [587.33, 0.31, 0.3],
      [783.99, 0.53, 0.5],
    ],
  },
  snow: {
    timbre: 'sine',
    notes: [
      [1174.66, 0, 0.48],
      [880, 0.38, 0.66],
    ],
    repeat: 15000,
  },
  lights: {
    timbre: 'sine',
    notes: [
      [659.25, 0, 0.44],
      [783.99, 0.24, 0.48],
      [987.77, 0.55, 0.68],
    ],
    repeat: 12000,
  },
  frost: {
    timbre: 'sine',
    notes: [
      [1046.5, 0, 0.42],
      [1567.98, 0.17, 0.28],
      [1318.51, 0.38, 0.56],
    ],
  },
  fireworks: {
    timbre: 'triangle',
    notes: [
      [200, 0, 0.33, 580],
      [130, 0.34, 0.29, 62],
      [1046.5, 0.42, 0.13],
      [1318.51, 0.58, 0.17],
      [783.99, 0.71, 0.25],
    ],
  },
};

class NewYearAudio {
  private context?: AudioContext;
  private output?: GainNode;
  private timer?: number;
  private revision = -1;

  stop = () => {
    window.clearTimeout(this.timer);
    this.output?.disconnect();
    this.output = undefined;
    if (this.context) void this.context.close().catch(() => {});
    this.context = undefined;
    this.revision = -1;
  };

  private play(
    context: AudioContext,
    output: GainNode,
    effect: NewYearEffect,
    scheduleRepeat = true,
  ) {
    if (document.hidden || context !== this.context || output !== this.output) return;
    const { timbre, notes, repeat } = phrases[effect];
    const now = context.currentTime;
    for (const [pitch, delay, duration, endPitch] of notes) {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      const start = now + delay;
      oscillator.type = timbre;
      oscillator.frequency.setValueAtTime(pitch, start);
      if (endPitch) oscillator.frequency.exponentialRampToValueAtTime(endPitch, start + duration);
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(0.12, start + 0.015);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(envelope).connect(output);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
      };
      oscillator.start(start);
      oscillator.stop(start + duration + 0.01);
    }
    if (repeat && scheduleRepeat)
      this.timer = window.setTimeout(() => this.play(context, output, effect), repeat);
  }

  chime = () => {
    const { effect, sound, volume } = getNewYear();
    if (effect !== 'snow' || !sound || !volume || document.hidden) return;
    const previousOutput = this.output;
    this.sync(true);
    if (previousOutput && previousOutput === this.output && this.context?.state === 'running')
      this.play(this.context, previousOutput, effect, false);
  };

  sync(gesture = false) {
    const { effect, sound, volume, revision } = getNewYear();
    if (!effect || !sound || !volume || document.hidden) {
      if (this.context) this.stop();
      return;
    }
    if (!this.context) {
      if (!gesture) return;
      try {
        this.context = new AudioContext();
      } catch {
        return;
      }
    }
    const context = this.context;
    if (this.output && revision === this.revision) {
      this.output.gain.setTargetAtTime(volume / 100, context.currentTime, 0.025);
      if (gesture && context.state === 'suspended') void context.resume().catch(() => {});
      return;
    }
    window.clearTimeout(this.timer);
    this.output?.disconnect();
    const output = context.createGain();
    output.gain.value = volume / 100;
    output.connect(context.destination);
    this.output = output;
    this.revision = revision;
    if (context.state === 'running') this.play(context, output, effect);
    else
      void context
        .resume()
        .then(() => this.play(context, output, effect))
        .catch(() => {
          if (this.context === context && this.output === output) this.stop();
        });
  }
}

export function useNewYearAudio(sound: boolean, volume: number, revision: number) {
  const player = useRef<NewYearAudio | null>(null);
  if (!player.current) player.current = new NewYearAudio();

  useEffect(() => {
    const audio = player.current!;
    const unlock = () => audio.sync(true);
    const visibility = () => audio.sync();
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock);
    window.addEventListener('pagehide', audio.stop);
    window.addEventListener(snowmanChimeEvent, audio.chime);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('pagehide', audio.stop);
      window.removeEventListener(snowmanChimeEvent, audio.chime);
      document.removeEventListener('visibilitychange', visibility);
      audio.stop();
    };
  }, []);

  useEffect(() => {
    player.current?.sync();
  }, [sound, volume, revision]);
  return () => player.current?.sync(true);
}
