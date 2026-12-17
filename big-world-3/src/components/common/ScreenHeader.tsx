import type { ReactElement } from 'react';

interface ScreenHeaderProps {
  title: string;
  subtitle: string;
  onBack: () => void;
  rightSlot?: ReactElement;
}

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  rightSlot,
}: ScreenHeaderProps): ReactElement {
  return (
    <header className="screen-header">
      <div className="screen-header-left">
        <button
          type="button"
          className="fantasy-btn fantasy-btn--ghost"
          onClick={onBack}
        >
          ← Menu
        </button>
        <div>
          <h1 className="screen-title">{title}</h1>
          <p className="screen-subtitle">{subtitle}</p>
        </div>
      </div>
      {rightSlot}
    </header>
  );
}
