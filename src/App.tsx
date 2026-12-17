import { useEffect, useMemo, useState, type ReactElement } from 'react';
import { CARD_CATALOGUE } from './data/cardCatalogue.ts';
import { getCollectionSummary } from './engine/cardRules.ts';
import { completeStarterRecruitment, loadStarterProgress, openStarterPack, saveStarterProgress, type StarterPackId } from './engine/starterRecruitment.ts';
import { loadSettings, saveSettings } from './engine/settingsStorage.ts';
import { loadShopSave } from './engine/shopStorage.ts';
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
  const [shopSave] = useState(() => loadShopSave());
  const collection = useMemo(() => CARD_CATALOGUE.map((item) => ({
    ...item,
    quantity: (starterProgress.ownedQuantities[item.card.id] ?? 0) + (shopSave.recruitedCards[item.card.id] ?? 0),
  })), [starterProgress.ownedQuantities, shopSave.recruitedCards]);
  const summary = useMemo(() => getCollectionSummary(collection), [collection]);

  useEffect(() => { saveSettings(settings); }, [settings]);
  useEffect(() => {
    const handleGlobalKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && activeScreen !== 'menu') setActiveScreen('menu');
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [activeScreen]);

  return (
    <div className="app-shell">
      {!starterProgress.completed ? (
        <StarterRecruitmentScreen progress={starterProgress}
          onOpenPack={(packId: StarterPackId) => setStarterProgress(openStarterPack(starterProgress, packId))}
          onContinue={() => { const next = completeStarterRecruitment(starterProgress); saveStarterProgress(next); setStarterProgress(next); }} />
      ) : <>
        {activeScreen === 'menu' && <MainMenuScreen totalUniqueCards={summary.uniqueOwned} totalOwnedCopies={summary.totalCopies} onNavigate={setActiveScreen} />}
        {activeScreen === 'collection' && <CollectionScreen items={collection} onBack={() => setActiveScreen('menu')} />}
        {activeScreen === 'adventure' && (
          <section style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <button type="button" onClick={() => setActiveScreen('menu')} style={{ padding: '10px 16px', borderRadius: 10, border: '1px solid #d4a64a', background: '#1b223d', color: '#f6f2e9', cursor: 'pointer', fontWeight: 700 }}>
                ← Back to Main Menu
              </button>
            </div>
            <iframe
              title="Legends of the Eternal Deck — Adventure"
              src="/legends-adventure-playable.html?screen=adventure"
              onLoad={(event) => {
                // The uploaded standalone campaign contains its own launcher.
                // Enter its Adventure screen automatically when embedded here.
                const adventureButton = event.currentTarget.contentDocument?.querySelector<HTMLButtonElement>('.menu-nav-btn--featured');
                adventureButton?.click();
              }}
              style={{ display: 'block', width: '100%', height: 'calc(100vh - 64px)', minHeight: 640, border: 0, borderRadius: 14, background: '#090c17' }}
              allow="fullscreen"
            />
          </section>
        )}
        {activeScreen === 'deck-builder' && <DeckBuilderScreen items={collection} onBack={() => setActiveScreen('menu')} />}
        {activeScreen === 'shop' && <ShopScreen onBack={() => setActiveScreen('menu')} />}
        {activeScreen === 'settings' && <SettingsScreen settings={settings} onChange={setSettings} onBack={() => setActiveScreen('menu')} />}
      </>}
    </div>
  );
}
export default App;