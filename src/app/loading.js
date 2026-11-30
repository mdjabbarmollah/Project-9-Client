import { Loader2 } from 'lucide-react';

// পেজ ডেটা আনার সময় দেখানো loading state
export default function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
      </div>
      <p className="text-sm text-muted-foreground">Loading...</p>
    </div>
  );
}