import { useEffect, useMemo, useState, type ReactElement } from 'react';
import { CARD_CATALOGUE } from './data/cardCatalogue.ts';
import { getCollectionSummary } from './engine/cardRules.ts';
import { completeStarterRecruitment, loadStarterProgress, openStarterPack, saveStarterProgress, type StarterPackId } from './engine/starterRecruitment.ts';
import { loadSettings, saveSettings } from './engine/settingsStorage.ts';
import { AdventurePlaceholderScreen } from './screens/AdventurePlaceholderScreen.tsx';
import { CollectionScreen } from './screens/CollectionScreen.tsx';
import { DeckBuilderScreen } from './screens/DeckBuilderScreen.tsx';
import { MainMenuScreen } from './screens/MainMenuScreen.tsx';
import { SettingsScreen } from './screens/SettingsScreen.tsx';
import { StarterRecruitmentScreen } from './screens/StarterRecruitmentScreen.tsx';
import { ShopScreen } from './screens/ShopScreen.tsx';
import type { ScreenId } from './types/navigation.ts';
import type { GameSettings } from './types/settings.ts';

export function App(): ReactElement {
  const [activeScreen, setActiveScreen] = useState<ScreenId>('menu');
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [starterProgress, setStarterProgress] = useState(() => loadStarterProgress());

  // Ownership is granted only by starter packs the player actually opens.
  const collection = useMemo(() => CARD_CATALOGUE.map((item) => ({
    ...item,
    quantity: starterProgress.ownedQuantities[item.card.id] ?? 0,
  })), [starterProgress.ownedQuantities]);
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
      {!starterProgress.completed ? (
        <StarterRecruitmentScreen
          progress={starterProgress}
          onOpenPack={(packId: StarterPackId) => setStarterProgress((current) => openStarterPack(current, packId))}
          onContinue={() => setStarterProgress((current) => { const next = completeStarterRecruitment(current); saveStarterProgress(next); return next; })}
        />
      ) : <>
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
      </>}
    </div>
  );
}

export default App;
