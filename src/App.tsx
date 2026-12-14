import { useEffect, useMemo, useState, type ReactElement } from 'react';
import { MOCK_COLLECTION } from './data/mockCards.ts';
import { getCollectionSummary } from './engine/cardRules.ts';
import { loadSettings, saveSettings } from './engine/settingsStorage.ts';
import { AdventurePlaceholderScreen } from './screens/AdventurePlaceholderScreen.tsx';
import { CollectionScreen } from './screens/CollectionScreen.tsx';
import { DeckBuilderPlaceholderScreen } from './screens/DeckBuilderPlaceholderScreen.tsx';
import { MainMenuScreen } from './screens/MainMenuScreen.tsx';
import { SettingsScreen } from './screens/SettingsScreen.tsx';
import type { ScreenId } from './types/navigation.ts';
import type { GameSettings } from './types/settings.ts';

export function App(): ReactElement {
  const [activeScreen, setActiveScreen] = useState<ScreenId>('menu');
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());

  const summary = useMemo(() => getCollectionSummary(MOCK_COLLECTION), []);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    const handleGlobalKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && activeScreen !== 'menu') {
        setActiveScreen('menu');
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [activeScreen]);

  return (
    <div className="app-shell">
      {activeScreen === 'menu' && (
        <MainMenuScreen
          totalUniqueCards={summary.uniqueOwned}
          totalOwnedCopies={summary.totalCopies}
          onNavigate={setActiveScreen}
        />
      )}

      {activeScreen === 'collection' && (
        <CollectionScreen
          items={MOCK_COLLECTION}
          onBack={() => setActiveScreen('menu')}
        />
      )}

      {activeScreen === 'adventure' && (
        <AdventurePlaceholderScreen onBack={() => setActiveScreen('menu')} />
      )}

      {activeScreen === 'deck-builder' && (
        <DeckBuilderPlaceholderScreen onBack={() => setActiveScreen('menu')} />
      )}

      {activeScreen === 'settings' && (
        <SettingsScreen
          settings={settings}
          onChange={setSettings}
          onBack={() => setActiveScreen('menu')}
        />
      )}
    </div>
  );
}

export default App;
