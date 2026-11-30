import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';

// ভুল রাস্তায় গেলে এই পাতা দেখাবে
export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-5 px-4 text-center">
      <p className="text-7xl font-extrabold text-primary">404</p>
      <h1 className="text-2xl font-bold text-foreground">Page not found</h1>
      <p className="max-w-md text-muted-foreground">
        The page you are looking for does not exist or has been moved.
      </p>
      {/* Plain link keeps real link semantics for assistive technology. */}
      <Link href="/" className={buttonVariants()}>
        Back to Home
      </Link>
    </div>
  );
}