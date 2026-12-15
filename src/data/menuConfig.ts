import type { MenuItemConfig } from '../types/navigation.ts';

export const MAIN_MENU_ITEMS: readonly MenuItemConfig[] = [
  {
    id: 'adventure',
    label: 'Adventure',
    subtitle: 'Embark on the Whispering Emberwood campaign',
    badge: 'Act I',
  },
  {
    id: 'collection',
    label: 'Collection',
    subtitle: 'Browse elemental cards, rarities & lore',
    badge: '14 Cards',
  },
  {
    id: 'deck-builder',
    label: 'Deck Builder',
    subtitle: 'Forge your 30-card Eternal Deck',
  },
  {
    id: 'shop',
    label: 'The Gilded Exchange',
    subtitle: 'Trade earned coins for recruitment resources',
    badge: 'Shop',
  },
  {
    id: 'arena',
    label: 'Arena',
    subtitle: 'Ranked duels & seasonal trials',
    locked: true,
    badge: 'Coming Soon',
  },
  {
    id: 'settings',
    label: 'Settings',
    subtitle: 'Audio, animation pace & controls',
  },
];
