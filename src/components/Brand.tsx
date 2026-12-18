import { ListOrdered } from 'lucide-react';

export function LogoMark({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="6" fill="currentColor" />
      <path d="M9 23 16 8l7 15" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M11.8 17.5h8.4" stroke="#fff" strokeWidth="2.6" />
    </svg>
  );
}

export function Brand({ onHome, compact = false }: { onHome?: () => void; compact?: boolean }) {
  const content = (
    <>
      <LogoMark className={compact ? 'size-7 text-ink' : 'size-8 text-ink'} />
      <span className={`font-semibold tracking-[-0.01em] text-ink ${compact ? 'text-[17px]' : 'text-[19px]'}`}>AptitudeLab</span>
    </>
  );
  if (!onHome) return <div className="flex items-center gap-2.5">{content}</div>;
  return (
    <button type="button" onClick={onHome} className="flex items-center gap-2.5 rounded-md" aria-label="AptitudeLab home">
      {content}
    </button>
  );
}

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-line bg-paper">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 sm:px-8 py-6 text-[13px] text-muted">
        <p>
          Built by <span className="font-semibold text-ink">Anjorin Olamide</span>
        </p>
        <p>Independent practice site. Not affiliated with Dragnet or any employer.</p>
      </div>
    </footer>
  );
}

interface TopBarProps {
  onHome: () => void;
  /** Opens the score history. Left out on pages where it would be no use, such as the history itself. */
  onScores?: () => void;
  right?: React.ReactNode;
}

export function TopBar({ onHome, onScores, right }: TopBarProps) {
  return (
    <header className="no-print border-b border-line bg-paper">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-8">
        <Brand onHome={onHome} />
        <div className="flex items-center gap-4 text-[14px] text-muted">
          {right ?? <span className={onScores ? 'hidden lg:inline' : 'hidden sm:inline'}>Prepare. Practise. Improve.</span>}
          {onScores && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onScores}>
              <ListOrdered className="size-4" aria-hidden /> Your scores
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
