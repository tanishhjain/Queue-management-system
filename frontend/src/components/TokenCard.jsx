const ArrowUp = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M12 19V5M5 12l7-7 7 7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ArrowDown = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M12 5v14M19 12l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const XIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function TokenCard({
  token,
  rank,
  isFirst,
  isLast,
  onMoveUp,
  onMoveDown,
  onCancel,
  busy,
}) {
  return (
    <div className="flex items-center gap-4 border-b border-line py-3.5 last:border-b-0">
      <span className="w-6 shrink-0 text-center text-xs font-semibold text-muted">{rank}</span>

      <span className="led-badge shrink-0 text-sm">#{String(token.tokenNumber).padStart(3, "0")}</span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">{token.personName}</p>
        {(token.phone || token.note) && (
          <p className="truncate text-xs text-muted">
            {[token.phone, token.note].filter(Boolean).join(" · ")}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          className="btn-icon"
          onClick={onMoveUp}
          disabled={isFirst || busy}
          title="Move up"
          aria-label="Move up"
        >
          <ArrowUp />
        </button>
        <button
          className="btn-icon"
          onClick={onMoveDown}
          disabled={isLast || busy}
          title="Move down"
          aria-label="Move down"
        >
          <ArrowDown />
        </button>
        <button
          className="btn-icon hover:!border-danger hover:!text-danger"
          onClick={onCancel}
          disabled={busy}
          title="Cancel token"
          aria-label="Cancel token"
        >
          <XIcon />
        </button>
      </div>
    </div>
  );
}
