import type { ReactElement } from 'react';
import { MAIN_MENU_ITEMS } from '../data/menuConfig.ts';
import type { ScreenId } from '../types/navigation.ts';
import {
  CardsIcon,
  CompassIcon,
  DeckIcon,
  LockIcon,
  SettingsIcon,
} from '../components/icons/FantasyIcons.tsx';

interface MainMenuScreenProps {
  totalUniqueCards: number;
  totalOwnedCopies: number;
  onNavigate: (screen: ScreenId) => void;
}

function renderMenuIcon(id: string): ReactElement {
  switch (id) {
    case 'adventure':
      return <CompassIcon size={22} />;
    case 'collection':
      return <CardsIcon size={22} />;
    case 'deck-builder':
      return <DeckIcon size={22} />;
    case 'recruitment':
      return <CardsIcon size={22} />;
    case 'shop':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 9H20L18.5 21H5.5L4 9Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M8 9V6A4 4 0 0 1 16 6V9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M9 13H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'arena':
      return <LockIcon size={22} />;
    case 'settings':
    default:
      return <SettingsIcon size={22} />;
  }
}

export function MainMenuScreen({
  totalUniqueCards,
  totalOwnedCopies,
  onNavigate,
}: MainMenuScreenProps): ReactElement {
  return (
    <main className="menu-screen">
      <section className="menu-hero">
        <span className="menu-eyebrow">Cartoon Fantasy Card RPG</span>
        <h1 className="menu-title">LEGENDS OF THE ETERNAL DECK</h1>
        <p className="menu-tagline">
          Master the seven primal elements, forge a deck of up to 29 cards, and
          challenge the Whispering Emberwood in tactical turn-based card battles.
        </p>

        <div className="menu-showcase">
          <div className="menu-stat-pill">
            <strong>{totalUniqueCards}</strong>
            <span>Unique Sample Cards</span>
          </div>
          <div className="menu-stat-pill">
            <strong>{totalOwnedCopies}</strong>
            <span>Total Copies Owned</span>
          </div>
          <div className="menu-stat-pill">
            <strong>7 Elements</strong>
            <span>5 Rarity Tiers</span>
          </div>
        </div>
      </section>

      <nav className="fantasy-panel fantasy-panel--gold menu-nav-panel" aria-label="Main Menu">
        {MAIN_MENU_ITEMS.map((item) => {
          const isFeatured = item.id === 'adventure';
          const isShop = item.id === 'shop';
          return (
            <button
              key={item.id}
              type="button"
              disabled={item.locked}
              className={`menu-nav-btn ${isFeatured ? 'menu-nav-btn--featured' : ''} ${isShop ? 'menu-nav-btn--shop' : ''}`}
              onClick={() => {
                if (!item.locked && item.id !== 'arena') {
                  onNavigate(item.id);
                }
              }}
            >
              <div className="menu-nav-left">
                <span className="menu-nav-icon">{renderMenuIcon(item.id)}</span>
                <span>
                  <span className="menu-nav-title">{item.label}</span>
                  <span className="menu-nav-sub">{item.subtitle}</span>
                </span>
              </div>

              {item.badge && (
                <span className={`menu-badge ${item.locked ? 'menu-badge--locked' : ''}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </main>
  );
}
