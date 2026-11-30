// Dashboard-এর overview পাতার সংখ্যার card
export default function StatCard({ icon: Icon, label, value, tone = 'primary' }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
          tone === 'accent' ? 'bg-accent text-accent-foreground' : 'bg-secondary text-primary'
        }`}
      >
        <Icon className="h-6 w-6" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-extrabold text-foreground">{value ?? '—'}</p>
      </div>
    </div>
  );
}
