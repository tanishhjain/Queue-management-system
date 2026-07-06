export default function StatCard({ label, value, suffix, accent = false }) {
  return (
    <div className="card flex flex-col gap-2">
      <span className="label">{label}</span>
      <span
        className={`font-mono text-3xl font-bold tracking-tight ${
          accent ? "text-amber" : "text-ink"
        }`}
      >
        {value}
        {suffix && <span className="ml-1 text-base font-medium text-muted">{suffix}</span>}
      </span>
    </div>
  );
}
