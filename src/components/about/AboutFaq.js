'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import FadeIn from '@/components/common/FadeIn';
import SectionHeading from '@/components/common/SectionHeading';

const faqs = [
  {
    question: 'How does MentorLagbe verify tutors?',
    answer:
      'Every tuition batch is reviewed by our admin team. Only approved and active batches appear on Browse Tuitions, so students only see listings that have passed review.',
  },
  {
    question: 'Is MentorLagbe free to use?',
    answer:
      'Yes. Students and tutors can join free. Free tutors can post up to 2 batches and free students can save up to 5 tuitions. The Pro plan removes those limits.',
  },
  {
    question: 'Can I choose between online and in-person tuitions?',
    answer:
      'Yes. Browse Tuitions lets you filter by subject, class level and mode, so you can find Online or Offline batches that fit your routine.',
  },
  {
    question: 'How do I apply for a tuition?',
    answer:
      'Sign in as a student, open an approved batch and send an application with your phone number and preferred schedule. You can follow its pending, accepted or rejected status in your dashboard.',
  },
  {
    question: 'How does the Pro subscription work?',
    answer:
      'Pro is a monthly Stripe subscription: $15 per month for tutors and $10 per month for students. After a successful payment the plan is confirmed on the success page and your account updates automatically.',
  },
];

export default function AboutFaq() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="bg-background py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <SectionHeading
            badge="Got questions?"
            title="Frequently Asked"
            highlight="Questions"
            description="Find answers about finding tutors, posting batches, applications and subscriptions."
          />
        </FadeIn>

        <div className="mt-12 space-y-4">
          {faqs.map((item, index) => {
            const open = openIndex === index;
            return (
              <FadeIn key={item.question} delay={index * 0.05}>
                <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`faq-answer-${index}`}
                    onClick={() => setOpenIndex(open ? -1 : index)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="font-semibold text-foreground">{item.question}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-5 w-5 shrink-0 text-primary transition-transform duration-200 ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <div id={`faq-answer-${index}`} className="border-t border-border px-6 py-5">
                      <p className="text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
                    </div>
                  )}
                </div>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}
