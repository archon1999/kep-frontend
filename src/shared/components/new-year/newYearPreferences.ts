import { useSyncExternalStore } from 'react';

export const newYearEffects = ['tree', 'snow', 'lights', 'frost', 'fireworks'] as const;
export type NewYearEffect = (typeof newYearEffects)[number];
export type NewYearMode = NewYearEffect | 'random' | 'off';
export type SnowmanPosition = { x: number; y: number };

interface Preferences {
  mode: NewYearMode;
  sound: boolean;
  volume: number;
  music: boolean;
  musicVolume: number;
  snowMotion: boolean | null;
  snowman: boolean;
  surprises: boolean;
  snowmanPosition: SnowmanPosition | null;
}

export const newYearStorageKey = 'kep:new-year';
const storageKey = newYearStorageKey;
const defaults: Preferences = {
  mode: 'snow',
  sound: false,
  volume: 45,
  music: false,
  musicVolume: 30,
  snowMotion: null,
  snowman: true,
  surprises: true,
  snowmanPosition: null,
};

function readVolume(value: unknown, fallback: number) {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(0, Math.min(100, Math.round(value)))
    : fallback;
}

export function readNewYearPreferences(value: string | null): Preferences {
  try {
    const input = JSON.parse(value ?? 'null');
    if (!input || typeof input !== 'object') return defaults;
    const modes: readonly NewYearMode[] = [...newYearEffects, 'random', 'off'];
    const point = input.snowmanPosition;
    const position =
      point &&
      [point.x, point.y].every(
        (coordinate) => Number.isFinite(coordinate) && coordinate >= 0 && coordinate <= 1,
      )
        ? { x: point.x, y: point.y }
        : null;
    return {
      mode: modes.includes(input.mode) ? input.mode : defaults.mode,
      sound: input.sound === true,
      volume: readVolume(input.volume, defaults.volume),
      music: input.music === true,
      musicVolume: readVolume(input.musicVolume, defaults.musicVolume),
      snowMotion:
        typeof input.snowMotion === 'boolean'
          ? input.snowMotion
          : input.animateSnow === true
            ? true
            : null,
      snowman: input.snowman !== false,
      surprises: input.surprises !== false,
      snowmanPosition: position,
    };
  } catch {
    return defaults;
  }
}

export function resolveNewYearEffect(
  mode: NewYearMode,
  previous?: NewYearEffect | null,
): NewYearEffect | null {
  if (mode === 'off') return null;
  if (mode !== 'random') return mode;
  const choices = newYearEffects.filter((effect) => effect !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
}

function loadPreferences() {
  try {
    return readNewYearPreferences(window.localStorage.getItem(storageKey));
  } catch {
    return defaults;
  }
}

function initialSnapshot(preferences: Preferences) {
  return { ...preferences, effect: resolveNewYearEffect(preferences.mode), revision: 0 };
}

const serverSnapshot = { ...defaults, effect: null, revision: 0 };
let snapshot = typeof window === 'undefined' ? serverSnapshot : initialSnapshot(loadPreferences());
const listeners = new Set<() => void>();
let memoryOnly = false;

function update(next: Preferences, replay = false) {
  const changed = next.mode !== snapshot.mode;
  if (
    !replay &&
    !changed &&
    next.sound === snapshot.sound &&
    next.volume === snapshot.volume &&
    next.music === snapshot.music &&
    next.musicVolume === snapshot.musicVolume &&
    next.snowMotion === snapshot.snowMotion &&
    next.snowman === snapshot.snowman &&
    next.surprises === snapshot.surprises &&
    next.snowmanPosition?.x === snapshot.snowmanPosition?.x &&
    next.snowmanPosition?.y === snapshot.snowmanPosition?.y
  )
    return;
  snapshot = {
    ...next,
    effect: changed || replay ? resolveNewYearEffect(next.mode, snapshot.effect) : snapshot.effect,
    revision: snapshot.revision + Number(changed || replay),
  };
  listeners.forEach((notify) => notify());
}

function onStorage(event: StorageEvent) {
  if (event.key === storageKey || event.key === null) update(loadPreferences());
}

function subscribe(notify: () => void) {
  if (!listeners.size) {
    window.addEventListener('storage', onStorage);
    if (!memoryOnly) update(loadPreferences());
  }
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
    if (!listeners.size) window.removeEventListener('storage', onStorage);
  };
}

export const getNewYear = () => snapshot;
export const useNewYear = () => useSyncExternalStore(subscribe, getNewYear, () => serverSnapshot);

export function setNewYearPreferences(changes: Partial<Preferences>) {
  const {
    mode,
    sound,
    volume,
    music,
    musicVolume,
    snowMotion,
    snowman,
    surprises,
    snowmanPosition,
  } = {
    ...snapshot,
    ...changes,
  };
  const next = {
    mode,
    sound,
    volume,
    music,
    musicVolume,
    snowMotion,
    snowman,
    surprises,
    snowmanPosition,
  };
  update(next, changes.mode !== undefined);
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(next));
    memoryOnly = false;
  } catch {
    memoryOnly = true;
  }
  return snapshot;
}
