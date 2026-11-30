import { Inbox } from 'lucide-react';

// কিছু না থাকলে dashed border-এর খালি অবস্থা দেখাবে
export default function EmptyState({ title, description, action }) {
  return (
    <div className="mt-10 flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-border bg-card px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent/25">
        <Inbox className="h-7 w-7 text-primary" />
      </span>
      <div className="space-y-1">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        {description && <p className="max-w-md text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}
