import { createServerFn } from '@tanstack/react-start';
import { getRequest } from '@tanstack/react-start/server';
import { faqAskSchema } from '@/data/faqs';

export const sendFaqQuestion = createServerFn({ method: 'POST' })
  .inputValidator(faqAskSchema)
  .handler(async ({ data }) => {
    // Public write-only endpoint: questions are stored for the team and never read back to visitors.
    if (data.trap) return { ok: false, message: 'Please try again without autofilling the hidden field.' };
    const request = getRequest();
    const origin = request.headers.get('origin');
    if (request.headers.get('sec-fetch-site') === 'cross-site' || (origin && new URL(origin).host !== new URL(request.url).host)) {
      return { ok: false, message: 'Please send your question from this website.' };
    }
    const identity = request.headers.get('cf-connecting-ip') || 'unknown';
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(identity));
    const requestHash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { error } = await supabaseAdmin.from('faq_questions').insert({ question: data.question, request_hash: requestHash });
    if (error) return { ok: false, message: error.message.includes('Please wait') ? 'Please wait a little before sending another question.' : 'That did not send. Please try again.' };
    return { ok: true, message: 'Saved.' };
  });
