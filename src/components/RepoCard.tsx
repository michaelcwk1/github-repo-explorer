import type { GithubRepo } from '../types/github';

interface RepoCardProps {
  repo: GithubRepo;
}

export function RepoCard({ repo }: RepoCardProps) {
  return (
    <a
      href={repo.html_url}
      target="_blank"
      rel="noreferrer"
      className="block rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] px-3.5 py-3 transition-colors hover:border-[var(--color-accent)] hover:bg-white"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[var(--color-ink)]">{repo.name}</p>
          <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-[var(--color-muted)]">
            {repo.description ?? 'No description provided.'}
          </p>
          {repo.language && (
            <span className="mt-2 inline-flex items-center gap-1.5 text-[12px] text-[var(--color-muted)]">
              <span className="h-2 w-2 rounded-full bg-[var(--color-accent)]" aria-hidden="true" />
              {repo.language}
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1 font-mono text-[13px] font-medium text-[var(--color-signal)]">
          <StarIcon />
          {repo.stargazers_count}
        </div>
      </div>
    </a>
  );
}

function StarIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
      <path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.75.75 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25z" />
    </svg>
  );
}
