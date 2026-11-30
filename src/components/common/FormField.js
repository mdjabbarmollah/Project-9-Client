import { Label } from '@/components/ui/label';

// Label, input ও error message একসাথে। সব form-এ একই চেহারা
export default function FormField({ id, label, error, hint, children }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm font-semibold text-foreground">
        {label}
      </Label>
      {children}
      {error ? (
        <p className="text-sm text-destructive">{error.message}</p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
