import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import auldLangSyne from 'assets/audio/new-year/auld-lang-syne.mp3';
import deckTheHalls from 'assets/audio/new-year/deck-the-halls.mp3';
import jingleBells from 'assets/audio/new-year/jingle-bells.mp3';
import { getNewYear, useNewYear } from './newYearPreferences';

const tracks = [
  { key: 'jingleBells', src: jingleBells },
  { key: 'deckTheHalls', src: deckTheHalls },
  { key: 'auldLangSyne', src: auldLangSyne },
] as const;

type MusicControls = {
  trackKey: string;
  needsRetry: boolean;
  sync: (gesture?: boolean) => void;
  skip: (direction: number) => void;
  retry: () => void;
};

const MusicContext = createContext<MusicControls | null>(null);
export const useNewYearMusic = () => useContext(MusicContext)!;

export default function NewYearMusicProvider({ children }: { children: ReactNode }) {
  const { effect, music, musicVolume } = useNewYear();
  const enabled = Boolean(effect) && music;
  const player = useRef<HTMLAudioElement>(null);
  const unlocked = useRef(false);
  const selected = useRef(0);
  const failed = useRef(new Set<number>());
  const mixer = useRef<{ context: AudioContext; gain: GainNode } | null>(null);
  const [trackIndex, setTrackIndex] = useState(0);
  const [needsRetry, setNeedsRetry] = useState(false);

  const pause = useCallback(() => {
    if (player.current && !player.current.paused) player.current.pause();
    const context = mixer.current?.context;
    if (context?.state === 'running') void context.suspend().catch(() => {});
  }, []);

  const sync = useCallback(
    (gesture = false) => {
      const audio = player.current;
      const settings = getNewYear();
      if (!audio) return;
      if (!settings.effect || !settings.music || !settings.musicVolume || document.hidden) {
        pause();
        return;
      }
      if (gesture) unlocked.current = true;
      if (!unlocked.current || failed.current.size === tracks.length) return;

      const level = settings.musicVolume / 100;
      try {
        audio.volume = mixer.current ? 1 : level;
        // iOS can reserve element volume for the hardware buttons.
        if (!mixer.current && Math.abs(audio.volume - level) > 0.001) {
          const context = new AudioContext();
          const gain = context.createGain();
          context.createMediaElementSource(audio).connect(gain).connect(context.destination);
          mixer.current = { context, gain };
          audio.volume = 1;
        }
        if (mixer.current) {
          const { context, gain } = mixer.current;
          gain.gain.value = level;
          if (context.state === 'suspended') void context.resume().catch(() => {});
        }
      } catch {
        pause();
        setNeedsRetry(true);
        return;
      }

      const src = tracks[selected.current].src;
      if (audio.getAttribute('src') !== src) audio.src = src;
      else if (audio.error) audio.load();
      if (!audio.paused && !audio.ended) return;
      void audio.play().catch((error: DOMException) => {
        if (error.name === 'NotAllowedError' && audio.getAttribute('src') === src)
          setNeedsRetry(true);
      });
    },
    [pause],
  );

  const advance = useCallback(
    (direction: number, manual: boolean) => {
      if (manual) failed.current.clear();
      for (let step = 1; step <= tracks.length; step++) {
        const index = (selected.current + direction * step + tracks.length) % tracks.length;
        if (failed.current.has(index)) continue;
        selected.current = index;
        setTrackIndex(index);
        setNeedsRetry(false);
        sync(manual);
        return;
      }
      setNeedsRetry(true);
    },
    [sync],
  );

  useEffect(() => {
    if (!enabled) return;
    const gesture = () => {
      if (player.current?.paused || mixer.current?.context.state === 'suspended') sync(true);
    };
    const visibility = () => sync();
    window.addEventListener('click', gesture);
    window.addEventListener('keydown', gesture);
    window.addEventListener('pagehide', pause);
    window.addEventListener('pageshow', visibility);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      window.removeEventListener('click', gesture);
      window.removeEventListener('keydown', gesture);
      window.removeEventListener('pagehide', pause);
      window.removeEventListener('pageshow', visibility);
      document.removeEventListener('visibilitychange', visibility);
      pause();
    };
  }, [enabled, sync, pause]);

  useEffect(
    () => () => {
      if (mixer.current) void mixer.current.context.close().catch(() => {});
      mixer.current = null;
    },
    [],
  );

  useEffect(() => {
    if (!enabled) {
      failed.current.clear();
      setNeedsRetry(false);
    }
    sync();
  }, [enabled, musicVolume, sync]);

  function retry() {
    failed.current.clear();
    sync(true);
  }

  return (
    <MusicContext.Provider
      value={{
        trackKey: tracks[trackIndex].key,
        needsRetry,
        sync,
        skip: (direction) => advance(direction, true),
        retry,
      }}
    >
      <audio
        ref={player}
        preload="none"
        aria-hidden="true"
        onPlaying={() => setNeedsRetry(false)}
        onEnded={() => advance(1, false)}
        onError={() => {
          if (
            !player.current?.error ||
            player.current.getAttribute('src') !== tracks[selected.current].src
          )
            return;
          failed.current.add(selected.current);
          advance(1, false);
        }}
      />
      {children}
    </MusicContext.Provider>
  );
}
