export type ScreenId =
  | 'menu'
  | 'adventure'
  | 'collection'
  | 'deck-builder'
  | 'settings';

export interface MenuItemConfig {
  id: ScreenId | 'arena';
  label: string;
  subtitle: string;
  locked?: boolean;
  badge?: string;
}
