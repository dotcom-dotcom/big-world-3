export type AnimationSpeed = 'normal' | 'fast';

export interface GameSettings {
  musicVolume: number;
  sfxVolume: number;
  animationSpeed: AnimationSpeed;
  reducedMotion: boolean;
  showKeyboardHints: boolean;
}
