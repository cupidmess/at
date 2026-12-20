import { createServerFn } from '@tanstack/react-start';
import { getRequest } from '@tanstack/react-start/server';
import { atContactSchema, validReferenceBytes } from '@/data/at-contact';

export const sendAtContact = createServerFn({ method: 'POST' })
  .inputValidator(atContactSchema)
  .handler(async ({ data }) => {
    // Public write-only lead endpoint: no readback of private visitor data.
    if (data.trap) return { ok: false, message: 'Please try again without autofilling the hidden field.' };
    const request = getRequest();
    const origin = request.headers.get('origin');
    const fetchSite = request.headers.get('sec-fetch-site');
    if (fetchSite === 'cross-site' || (origin && new URL(origin).host !== new URL(request.url).host)) {
      return { ok: false, message: 'Please send your request from this website.' };
    }
    const identity = request.headers.get('cf-connecting-ip') || data.email.toLowerCase();
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(identity));
    const requestHash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { count, error: rateError } = await supabaseAdmin.from('contact_requests').select('id', { count: 'exact', head: true }).eq('request_hash', requestHash).gte('created_at', new Date(Date.now() - 15 * 60 * 1000).toISOString());
    if (rateError) return { ok: false, message: 'Requests are temporarily unavailable. Please try again.' };
    if ((count ?? 0) >= 5) return { ok: false, message: 'Please wait a little before sending another request.' };
    const id = crypto.randomUUID();
    let attachmentPath: string | null = null;
    if (data.attachment) {
      const bytes = Uint8Array.from(atob(data.attachment.base64), c => c.charCodeAt(0));
      if (!validReferenceBytes(bytes, data.attachment.type)) return { ok: false, message: 'Please attach a valid image or PDF under 2 MB.' };
      const extensions: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' };
      attachmentPath = `${id}/reference.${extensions[data.attachment.type]}`;
      const { error } = await supabaseAdmin.storage.from('at-contact-references').upload(attachmentPath, bytes, { contentType: data.attachment.type, upsert: false });
      if (error) return { ok: false, message: 'Your reference could not be saved. Please try again.' };
    }
    const { error } = await supabaseAdmin.from('contact_requests').insert({
      id, name: data.name, company: data.company, email: data.email, phone: data.phone,
      project_type: data.projectType, idea: data.idea, budget: data.budget, month: data.month,
      details: data.details, reference_url: data.referenceUrl, attachment_path: attachmentPath,
      attachment_name: data.attachment?.name ?? null, request_hash: requestHash,
    });
    if (error) {
      if (attachmentPath) await supabaseAdmin.storage.from('at-contact-references').remove([attachmentPath]);
      return { ok: false, message: error.message.includes('Please wait') ? 'Please wait a little before sending another request.' : 'That take did not save. Please try again.' };
    }
    // Team emails remain off until the owner supplies a recipient and sending is configured.
    return { ok: true, message: 'Your story has been saved.' };
  });
