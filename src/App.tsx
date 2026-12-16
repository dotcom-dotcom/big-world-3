import { useEffect, useMemo, useState, type ReactElement } from 'react';
import { CARD_CATALOGUE } from './data/cardCatalogue.ts';
import { getCollectionSummary } from './engine/cardRules.ts';
import { loadSettings, saveSettings } from './engine/settingsStorage.ts';
import { AdventurePlaceholderScreen } from './screens/AdventurePlaceholderScreen.tsx';
import { CollectionScreen } from './screens/CollectionScreen.tsx';
import { DeckBuilderScreen } from './screens/DeckBuilderScreen.tsx';
import { MainMenuScreen } from './screens/MainMenuScreen.tsx';
import { SettingsScreen } from './screens/SettingsScreen.tsx';
import { ShopScreen } from './screens/ShopScreen.tsx';
import type { ScreenId } from './types/navigation.ts';
import type { GameSettings } from './types/settings.ts';

export function App(): ReactElement {
  const [activeScreen, setActiveScreen] = useState<ScreenId>('menu');
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());

  // Until real account/recruitment ownership is connected, start with an empty
  // collection. The catalogue remains visible in Eternal Vault, but no cards
  // are treated as owned or selectable in Deck Forge.
  const collection = useMemo(() => CARD_CATALOGUE, []);
  const summary = useMemo(() => getCollectionSummary(collection), [collection]);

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
          items={collection}
          onBack={() => setActiveScreen('menu')}
        />
      )}

      {activeScreen === 'adventure' && (
        <AdventurePlaceholderScreen onBack={() => setActiveScreen('menu')} />
      )}

      {activeScreen === 'deck-builder' && (
        <DeckBuilderScreen items={collection} onBack={() => setActiveScreen('menu')} />
      )}

      {activeScreen === 'shop' && (
        <ShopScreen onBack={() => setActiveScreen('menu')} />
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
