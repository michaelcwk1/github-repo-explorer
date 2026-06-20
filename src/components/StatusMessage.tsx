interface StatusMessageProps {
  title: string;
  description?: string;
  tone?: 'neutral' | 'error';
  action?: { label: string; onClick: () => void };
}

export function StatusMessage({ title, description, tone = 'neutral', action }: StatusMessageProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-10 text-center">
      <p className={`text-sm font-medium ${tone === 'error' ? 'text-[var(--color-danger)]' : 'text-[var(--color-ink)]'}`}>
        {title}
      </p>
      {description && <p className="max-w-xs text-[13px] text-[var(--color-muted)]">{description}</p>}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="mt-1 rounded-lg bg-[var(--color-accent)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--color-accent-dark)]"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
