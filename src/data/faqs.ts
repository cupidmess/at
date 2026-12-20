import { z } from 'zod';

// Section 07 — every question, answer and line of wording lives here.
// An answer that still starts with "[EDIT]" is a placeholder: it shows on the page
// but is left out of the search-engine FAQ data until it is replaced.
export type FaqColour = 'cream' | 'green' | 'pink' | 'grey';
export type Faq = { id: string; question: string; answer: string; colour: FaqColour };

export const faqs: Faq[] = [
  { id: 'cost', question: 'How much does a film/ad with you cost?', answer: '[EDIT] Add how you price a film or an ad.', colour: 'cream' },
  { id: 'timeline', question: 'How long does a project take?', answer: '[EDIT] Add your usual timeline from brief to delivery.', colour: 'green' },
  { id: 'idea', question: 'Do you only shoot, or do you write the idea too?', answer: '[EDIT] Add whether you write the idea and script as well as shoot.', colour: 'grey' },
  { id: 'budget', question: 'Can you work with our budget?', answer: '[EDIT] Add how you work with different budgets.', colour: 'pink' },
  { id: 'travel', question: 'Do you shoot outside Mumbai / India?', answer: '[EDIT] Add where you shoot and how travel works.', colour: 'cream' },
  { id: 'on-set', question: 'Can we be on set?', answer: '[EDIT] Add whether clients can be on set.', colour: 'green' },
  { id: 'marketing', question: 'Do you also handle the marketing?', answer: '[EDIT] Add what marketing help you offer.', colour: 'grey' },
  { id: 'revisions', question: 'How many revisions do we get?', answer: '[EDIT] Add how many rounds of changes are included.', colour: 'pink' },
  { id: 'start', question: 'What do you need from us to start?', answer: '[EDIT] Add what you need from a client to begin.', colour: 'cream' },
];

export const faqCopy = {
  label: '07 — Ask away',
  title: ['You asked.', 'We answered.'],
  askPill: 'Still have a question?',
  askPlaceholder: 'Type your question…',
  reply: 'Reply',
  answerTag: 'Answer',
  back: 'Back to all questions',
  sent: 'Sent! We’ll answer soon 🙌',
  pending: 'This one is with us. We’ll answer soon.',
};

export const faqAskSchema = z.object({
  question: z.string().trim().min(3, 'Type your question first.').max(200, 'Keep it under 200 characters.'),
  trap: z.string().max(200).default(''),
});

export const isDraftAnswer = (answer: string) => answer.trim().startsWith('[EDIT]');

/** FAQPage data for search engines, built only from finished answers; null while every answer is a placeholder. */
export function faqStructuredData(list: Faq[] = faqs) {
  const ready = list.filter(item => !isDraftAnswer(item.answer));
  if (!ready.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: ready.map(item => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })),
  };
}
