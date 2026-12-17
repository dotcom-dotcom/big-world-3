import type { ReactElement } from 'react';
import { ScreenHeader } from '../components/common/ScreenHeader.tsx';

interface AdventurePlaceholderScreenProps {
  onBack: () => void;
}

export function AdventurePlaceholderScreen({
  onBack,
}: AdventurePlaceholderScreenProps): ReactElement {
  return (
    <section>
      <ScreenHeader
        title="Adventure Mode"
        subtitle="Act I: Whispering Emberwood — Foundation Ready"
        onBack={onBack}
      />
      <div className="fantasy-panel fantasy-panel--gold placeholder-panel">
        <h2 style={{ margin: 0, color: 'var(--gold-400)' }}>
          Campaign Map & Turn-Based Combat Coming Next
        </h2>
        <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          Adventure Mode will feature branching region maps, multi-tier enemy AI,
          an Elite encounter, and a multi-phase Region Boss. This foundation step
          focuses on the visual theme, Main Menu, and Collection architecture.
        </p>
        <div>
          <button type="button" className="fantasy-btn fantasy-btn--primary" onClick={onBack}>
            Return to Main Menu
          </button>
        </div>
      </div>
    </section>
  );
}
