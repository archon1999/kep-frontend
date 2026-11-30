type Playing = { type: 'playing'; tab: string; started: number; track: number };
type Notice = Playing | { type: 'listen' } | { type: 'leave'; tab: string };

function openMusicChannel() {
  try {
    return typeof BroadcastChannel === 'undefined'
      ? null
      : new BroadcastChannel('kep:new-year:music');
  } catch {
    return null;
  }
}

// Keep the audible tab playing when the user opens another KEP page.
export class NewYearMusicTabs {
  private readonly tab = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36);
  private readonly channel = openMusicChannel();
  private active: Playing | null = null;

  constructor(onOtherPlayer: (track: number) => void) {
    if (!this.channel) return;
    this.channel.onmessage = ({ data }: MessageEvent<Notice>) => {
      if (!data) return;
      if (data.type === 'listen') {
        if (this.active?.tab === this.tab) this.channel?.postMessage(this.active);
      } else if (data.type === 'leave') {
        if (this.active?.tab === data.tab) this.active = null;
      } else if (data.type === 'playing' && Number.isInteger(data.track)) {
        // Concurrent starts converge on the most recent user action.
        if (
          this.active &&
          (this.active.started > data.started ||
            (this.active.started === data.started && this.active.tab > data.tab))
        ) {
          if (this.active.tab === this.tab) this.channel?.postMessage(this.active);
          return;
        }
        this.active = data;
        onOtherPlayer(data.track);
      }
    };
    this.discover();
  }

  get playingElsewhere() {
    return this.active !== null && this.active.tab !== this.tab;
  }

  discover() {
    this.channel?.postMessage({ type: 'listen' });
  }

  takeOver() {
    this.active = null;
  }

  playing(track: number) {
    if (this.playingElsewhere) return;
    this.active = {
      type: 'playing',
      tab: this.tab,
      started: this.active?.started ?? performance.timeOrigin + performance.now(),
      track,
    };
    this.channel?.postMessage(this.active);
  }

  leave() {
    if (this.active?.tab === this.tab) this.channel?.postMessage({ type: 'leave', tab: this.tab });
    this.active = null;
  }

  close() {
    this.leave();
    this.channel?.close();
  }
}
