import { GraduationCap } from 'lucide-react';

// Designed cover for subjects that have no direct ImgBB image yet.
// Uses only palette tokens and fills the same image area as a real cover.
export default function CoverFallback({ subject, compact = false }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-brand-primary-deep text-white">
      <GraduationCap
        className={compact ? 'h-6 w-6 text-accent' : 'h-12 w-12 text-accent sm:h-16 sm:w-16'}
        aria-hidden="true"
      />
      <span
        className={
          compact
            ? 'text-[9px] font-semibold uppercase tracking-widest text-white'
            : 'text-xs font-semibold uppercase tracking-[0.2em] text-white'
        }
      >
        {subject}
      </span>
    </div>
  );
}
