import Link from 'next/link';
import Image from 'next/image';
import { GraduationCap, MapPin, Monitor, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

// একটা টিউশন card। Grid-এ সব card সমান উচ্চতা পায়
export default function TuitionCard({ tuition }) {
  const { _id, title, subject, classLevel, mode, monthlyFee, tutorName, bannerImage } = tuition;
  const isOnline = mode === 'Online';

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-44 w-full overflow-hidden bg-secondary">
        {bannerImage ? (
          <Image
            src={bannerImage}
            alt={title}
            width={800}
            height={450}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <GraduationCap className="h-12 w-12 text-primary/60" />
          </div>
        )}
        <Badge className="absolute left-3 top-3 bg-card text-primary shadow-sm hover:bg-card">
          {subject}
        </Badge>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="space-y-3">
          <h3 className="line-clamp-2 min-h-[3.25rem] text-lg font-bold leading-snug text-foreground">
            {title}
          </h3>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-primary">
              <GraduationCap className="h-3.5 w-3.5" />
              {classLevel}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ${
                isOnline ? 'bg-secondary text-primary' : 'bg-accent/30 text-foreground'
              }`}
            >
              {isOnline ? <Monitor className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}
              {mode}
            </span>
          </div>
        </div>

        <div className="mt-auto space-y-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <User className="h-4 w-4" />
            <span className="truncate">{tutorName}</span>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
            <p className="text-sm text-muted-foreground">
              <span className="text-2xl font-extrabold text-foreground">
                ৳{Number(monthlyFee).toLocaleString('en-US')}
              </span>{' '}
              /month
            </p>
            <Button size="sm" nativeButton={false} render={<Link href={`/tuitions/${_id}`} />}>
              View Details
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

// ডেটা আসার আগে দেখানো placeholder card
export function TuitionCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <Skeleton className="h-44 w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-4 p-5">
        <Skeleton className="h-6 w-4/5" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="mt-auto h-10 w-full" />
      </div>
    </div>
  );
}
