import { GraduationCap, HeartHandshake, ShieldCheck } from 'lucide-react';
import FadeIn from '@/components/common/FadeIn';
import SectionHeading from '@/components/common/SectionHeading';

const principles = [
  {
    icon: ShieldCheck,
    title: 'Academic Integrity',
    text: 'We verify every educator and protect the originality of the study resources shared on our platform.',
  },
  {
    icon: HeartHandshake,
    title: 'Equal Opportunity',
    text: 'Quality mentorship should reach students from every background, wherever they study or live.',
  },
  {
    icon: GraduationCap,
    title: 'Empowering Mentors',
    text: 'Simple tools and clear pathways help tutors focus on teaching and growing their practice.',
  },
];

// About page-এ "How MentorLagbe Works"-এর উপরে দেখানো হয়
export default function GuidingPrinciples() {
  return (
    <section className="bg-background py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          badge="Our Foundation"
          title="Our Guiding"
          highlight="Principles"
          description="Every feature and policy on MentorLagbe is designed with student safety, educational excellence and real mentor connection at its center."
        />

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {principles.map((item, index) => {
            const Icon = item.icon;
            return (
              <FadeIn
                key={item.title}
                delay={index * 0.08}
                className="rounded-2xl border border-border bg-card p-7 shadow-sm"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent">
                  <Icon className="h-6 w-6 text-accent-foreground" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}
