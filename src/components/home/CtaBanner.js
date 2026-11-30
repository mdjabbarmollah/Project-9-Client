import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function CtaBanner() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <div className="premium-surface relative overflow-hidden rounded-[2rem] border border-white/10 px-8 py-14 text-center text-white shadow-[0_20px_45px_-24px_rgba(10,6,14,0.85)] sm:px-16">
        <h2 className="text-3xl font-extrabold sm:text-4xl">Ready to start learning or teaching?</h2>
        <p className="mx-auto mt-4 max-w-xl text-amber-100/80">
          Join MentorLagbe today. Find the right tutor, or share your knowledge with students who need it.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button
            nativeButton={false}
            render={<Link href="/tuitions" />}
            className="bg-accent text-accent-foreground hover:bg-accent/90"
          >
            Find a Tutor
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/sign-up" />}
            className="border-amber-100/50 bg-transparent text-white hover:bg-white/10 hover:text-white"
          >
            Become a Tutor
          </Button>
        </div>
      </div>
    </section>
  );
}
