import type { ReactElement } from 'react';
import { ScreenHeader } from '../components/common/ScreenHeader.tsx';
import { DEFAULT_SETTINGS } from '../engine/settingsStorage.ts';
import type { GameSettings } from '../types/settings.ts';

interface SettingsScreenProps {
  settings: GameSettings;
  onChange: (next: GameSettings) => void;
  onBack: () => void;
}

export function SettingsScreen({
  settings,
  onChange,
  onBack,
}: SettingsScreenProps): ReactElement {
  return (
    <section>
      <ScreenHeader
        title="Settings"
        subtitle="Preferences are saved locally on this device"
        onBack={onBack}
        rightSlot={
          <button
            type="button"
            className="fantasy-btn fantasy-btn--ghost"
            onClick={() => onChange(DEFAULT_SETTINGS)}
          >
            Restore Defaults
          </button>
        }
      />

      <div className="settings-grid">
        <div className="fantasy-panel setting-row">
          <div>
            <strong>Music Volume</strong>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {settings.musicVolume}%
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={settings.musicVolume}
            onChange={(e) =>
              onChange({ ...settings, musicVolume: Number(e.target.value) })
            }
            aria-label="Music Volume"
          />
        </div>

        <div className="fantasy-panel setting-row">
          <div>
            <strong>Sound Effects Volume</strong>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {settings.sfxVolume}%
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={settings.sfxVolume}
            onChange={(e) =>
              onChange({ ...settings, sfxVolume: Number(e.target.value) })
            }
            aria-label="Sound Effects Volume"
          />
        </div>

        <div className="fantasy-panel setting-row">
          <div>
            <strong>Animation Speed</strong>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Choose combat & card transition pace
            </div>
          </div>
          <select
            className="fantasy-select"
            value={settings.animationSpeed}
            onChange={(e) =>
              onChange({
                ...settings,
                animationSpeed: e.target.value === 'fast' ? 'fast' : 'normal',
              })
            }
            aria-label="Animation Speed"
          >
            <option value="normal">Normal</option>
            <option value="fast">Fast</option>
          </select>
        </div>

        <div className="fantasy-panel setting-row">
          <div>
            <strong>Reduced Motion</strong>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Minimize hover and transition effects
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.reducedMotion}
            onChange={(e) =>
              onChange({ ...settings, reducedMotion: e.target.checked })
            }
            aria-label="Reduced Motion"
          />
        </div>

        <div className="fantasy-panel setting-row">
          <div>
            <strong>Keyboard Shortcuts</strong>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Show keybind hints on PC
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.showKeyboardHints}
            onChange={(e) =>
              onChange({ ...settings, showKeyboardHints: e.target.checked })
            }
            aria-label="Keyboard Shortcuts"
          />
        </div>
      </div>
    </section>
  );
}
