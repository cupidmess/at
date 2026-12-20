import { z } from 'zod';

export const contactTypes = ['Film', 'Ad', 'Music video', 'Brand story', 'Something wild'] as const;
export const contactBudgets = ['Not decided yet', 'Under ₹1 lakh', '₹1–5 lakh', '₹5–10 lakh', '₹10 lakh+'] as const;
export const contactMonths = ['Flexible', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;
export const referenceLimit = 2 * 1024 * 1024;
export const referenceTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'] as const;
export const attachmentSchema = z.object({
  name: z.string().trim().min(1).max(150),
  type: z.enum(referenceTypes),
  base64: z.string().max(Math.ceil(referenceLimit / 3) * 4).regex(/^[A-Za-z0-9+/]*={0,2}$/),
});
export const atContactSchema = z.object({
  name: z.string().trim().min(1, 'We need your name for the opening credits.').max(100),
  company: z.string().trim().max(150).default(''),
  email: z.string().trim().min(1, 'We need your email to write back!').email('That email needs another take.').max(255),
  phone: z.string().trim().max(30).refine(v => !v || /^[+0-9 ()-]{7,30}$/.test(v), 'Please check your phone number.').default(''),
  projectType: z.enum(contactTypes, { errorMap: () => ({ message: 'What kind of story are we making?' }) }),
  idea: z.string().trim().min(1, 'Give us one line about your idea.').max(300, 'Keep this to 300 characters — add more below.'),
  budget: z.enum(contactBudgets).default('Not decided yet'),
  month: z.enum(contactMonths).default('Flexible'),
  details: z.string().trim().max(4000).default(''),
  referenceUrl: z.string().trim().max(2000).refine(v => !v || /^https?:\/\//i.test(v), 'Use a full http or https link.').refine(v => !v || z.string().url().safeParse(v).success, 'Please check your reference link.').default(''),
  attachment: attachmentSchema.optional(),
  trap: z.string().max(200).default(''),
});
export type AtContactInput = z.infer<typeof atContactSchema>;
export function validReferenceBytes(bytes: Uint8Array, type: string) {
  if (!bytes.length || bytes.length > referenceLimit) return false;
  const head = Array.from(bytes.slice(0, 12));
  if (type === 'image/jpeg') return head[0] === 255 && head[1] === 216 && head[2] === 255;
  if (type === 'image/png') return [137,80,78,71,13,10,26,10].every((v,i) => head[i] === v);
  if (type === 'application/pdf') return String.fromCharCode(...head.slice(0,5)) === '%PDF-';
  if (type === 'image/webp') return String.fromCharCode(...head.slice(0,4)) === 'RIFF' && String.fromCharCode(...head.slice(8,12)) === 'WEBP';
  return false;
}
