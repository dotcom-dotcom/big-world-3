import type { GameSettings } from '../types/settings.ts';

const SETTINGS_STORAGE_KEY = 'eternal_deck_settings_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 70,
  sfxVolume: 85,
  animationSpeed: 'normal',
  reducedMotion: false,
  showKeyboardHints: true,
};

export function loadSettings(): GameSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      musicVolume: typeof parsed.musicVolume === 'number' ? clampVolume(parsed.musicVolume) : DEFAULT_SETTINGS.musicVolume,
      sfxVolume: typeof parsed.sfxVolume === 'number' ? clampVolume(parsed.sfxVolume) : DEFAULT_SETTINGS.sfxVolume,
      animationSpeed: parsed.animationSpeed === 'fast' ? 'fast' : 'normal',
      reducedMotion: Boolean(parsed.reducedMotion),
      showKeyboardHints: parsed.showKeyboardHints ?? DEFAULT_SETTINGS.showKeyboardHints,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors in restricted browser modes
  }
}

function clampVolume(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}
