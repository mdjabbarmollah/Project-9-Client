import TuitionDetails from '@/components/tuition/TuitionDetails';

export const metadata = { title: 'Tuition Details | MentorLagbe' };

// Next.js-এর নতুন নিয়ম: params একটা Promise, তাই await করতে হয়
export default async function TuitionDetailsPage({ params }) {
  const { id } = await params;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <TuitionDetails id={id} />
    </section>
  );
}
