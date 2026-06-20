import type { KeyboardEvent } from 'react';
import type { UserListItem } from '../types/github';
import { RepoCard } from './RepoCard';
import { Spinner } from './Spinner';

interface UserAccordionItemProps {
  user: UserListItem;
  isExpanded: boolean;
  onToggle: (userId: number) => void;
  onRetry: (userId: number) => void;
}

export function UserAccordionItem({ user, isExpanded, onToggle, onRetry }: UserAccordionItemProps) {
  const panelId = `repos-panel-${user.id}`;
  const headerId = `repos-header-${user.id}`;

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    // Space/Enter already activate native <button> elements; this lets
    // arrow-key style navigation feel natural too (no-op beyond default).
    if (event.key === 'Escape' && isExpanded) {
      onToggle(user.id);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
      <button
        type="button"
        id={headerId}
        aria-expanded={isExpanded}
        aria-controls={panelId}
        onClick={() => onToggle(user.id)}
        onKeyDown={handleKeyDown}
        className="flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors hover:bg-[var(--color-canvas)]"
      >
        <img
          src={user.avatar_url}
          alt=""
          width={32}
          height={32}
          className="h-8 w-8 shrink-0 rounded-full border border-[var(--color-border)]"
          loading="lazy"
        />
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-[var(--color-ink)]">
          {user.login}
        </span>
        {user.status === 'loading' && <Spinner className="h-4 w-4 text-[var(--color-accent)]" />}
        <ChevronIcon expanded={isExpanded} />
      </button>

      {isExpanded && (
        <div id={panelId} role="region" aria-labelledby={headerId} className="border-t border-[var(--color-border)] px-3.5 py-3">
          {user.status === 'loading' && (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-[var(--color-muted)]">
              <Spinner className="h-4 w-4 text-[var(--color-accent)]" />
              Loading repositories…
            </div>
          )}

          {user.status === 'error' && (
            <div className="flex flex-col items-center gap-2 py-6 text-center">
              <p className="text-sm text-[var(--color-danger)]">{user.errorMessage}</p>
              <button
                type="button"
                onClick={() => onRetry(user.id)}
                className="rounded-lg border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-canvas)]"
              >
                Try again
              </button>
            </div>
          )}

          {user.status === 'success' && user.repos.length === 0 && (
            <p className="py-6 text-center text-sm text-[var(--color-muted)]">
              This user has no public repositories yet.
            </p>
          )}

          {user.status === 'success' && user.repos.length > 0 && (
            <div className="flex max-h-80 flex-col gap-2 overflow-y-auto scrollbar-thin pr-1">
              {user.repos.map((repo) => (
                <RepoCard key={repo.id} repo={repo} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ChevronIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-4 w-4 shrink-0 text-[var(--color-muted)] transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
    </svg>
  );
}
