export type ScreenId =
  | 'menu'
  | 'adventure'
  | 'collection'
  | 'deck-builder'
  | 'shop'
  | 'settings';

export interface MenuItemConfig {
  id: ScreenId | 'arena';
  label: string;
  subtitle: string;
  locked?: boolean;
  badge?: string;
}
