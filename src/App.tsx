import { SearchBar } from './components/SearchBar';
import { StatusMessage } from './components/StatusMessage';
import { UserAccordionItem } from './components/UserAccordionItem';
import { useGithubExplorer } from './hooks/useGithubExplorer';

function App() {
  const {
    query,
    submittedQuery,
    status,
    errorMessage,
    users,
    expandedIds,
    setQuery,
    submitSearch,
    toggleUser,
    retryUserRepos,
  } = useGithubExplorer();

  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-5 px-4 py-6 sm:py-10">
        <header className="flex flex-col gap-1">
          <h1 className="text-xl font-extrabold tracking-tight text-[var(--color-ink)]">
            GitHub Repositories Explorer
          </h1>
          <p className="text-[13px] text-[var(--color-muted)]">
            Search up to 5 matching GitHub users, then open one to browse their public repositories.
          </p>
        </header>

        <SearchBar value={query} onChange={setQuery} onSubmit={submitSearch} isLoading={status === 'loading'} />

        <main className="flex flex-1 flex-col gap-3">
          {status === 'idle' && (
            <StatusMessage
              title="Start by searching a username"
              description="Try a GitHub handle, e.g. “torvalds” or “octocat”."
            />
          )}

          {status === 'loading' && (
            <StatusMessage title="Searching users…" description="Talking to the GitHub API, just a moment." />
          )}

          {status === 'error' && (
            <StatusMessage
              title="Couldn't complete that search"
              description={errorMessage ?? undefined}
              tone="error"
              action={{ label: 'Try again', onClick: submitSearch }}
            />
          )}

          {status === 'success' && (
            <>
              {submittedQuery && (
                <p className="text-[13px] text-[var(--color-muted)]">
                  Showing users for <span className="font-medium text-[var(--color-ink)]">“{submittedQuery}”</span>
                </p>
              )}

              {users.length === 0 ? (
                <StatusMessage
                  title="No users found"
                  description="Try a different or shorter username."
                />
              ) : (
                <div className="flex flex-col gap-2.5">
                  {users.map((user) => (
                    <UserAccordionItem
                      key={user.id}
                      user={user}
                      isExpanded={Boolean(expandedIds[user.id])}
                      onToggle={toggleUser}
                      onRetry={retryUserRepos}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </main>

        <footer className="pt-2 text-center text-[11px] text-[var(--color-muted)]">
          Data from the{' '}
          <a
            href="https://developer.github.com/v3/"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-dotted underline-offset-2 hover:text-[var(--color-accent)]"
          >
            GitHub REST API
          </a>
          .
        </footer>
      </div>
    </div>
  );
}

export default App;
