import type { ChangeEvent, KeyboardEvent } from 'react';
import { Spinner } from './Spinner';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

export function SearchBar({ value, onChange, onSubmit, isLoading }: SearchBarProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      onSubmit();
    }
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value);

  return (
    <div className="flex flex-col gap-2.5">
      <label htmlFor="username-search" className="sr-only">
        Cari nama pengguna GitHub
      </label>
      <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-3 shadow-sm focus-within:border-[var(--color-accent)] transition-colors">
        <span className="font-mono text-[var(--color-accent)] select-none" aria-hidden="true">
          &gt;
        </span>
        <input
          id="username-search"
          type="text"
          inputMode="search"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="Enter username"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          className="w-full bg-transparent text-[15px] text-[var(--color-ink)] placeholder:text-[var(--color-muted)] outline-none"
        />
      </div>
      <button
        type="button"
        onClick={onSubmit}
        disabled={isLoading}
        className="flex items-center justify-center gap-2 rounded-xl bg-[var(--color-accent)] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-accent-dark)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? (
          <>
            <Spinner />
            <span>Searching…</span>
          </>
        ) : (
          <span>Search</span>
        )}
      </button>
    </div>
  );
}
