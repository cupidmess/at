import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { atContent, formatAtEnquiry } from '@/data/at-content';

export function AtEnquiry({ projectTypes = atContent.projectTypes }: { projectTypes?: string[] }) {
  const [saved, setSaved] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = formatAtEnquiry({ name: String(data.get('name') || ''), email: String(data.get('email') || ''), company: String(data.get('company') || ''), type: String(data.get('type') || ''), description: String(data.get('description') || '') });
    if (atContent.email) {
      window.location.href = `mailto:${atContent.email}?subject=${encodeURIComponent('Project enquiry for at.')}&body=${encodeURIComponent(body)}`;
    } else {
      const url = URL.createObjectURL(new Blob([body], { type: 'text/plain;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'at-project-brief.txt';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setSaved(true);
    }
  }
  return <form onSubmit={submit} className="space-y-5">
    <div className="grid gap-6 sm:grid-cols-2">
      <label className="at-label text-at-muted">Your name<input className="at-field font-at-display text-base normal-case" name="name" required autoComplete="name" placeholder="Name" /></label>
      <label className="at-label text-at-muted">Email address<input className="at-field font-at-display text-base normal-case" name="email" type="email" required autoComplete="email" placeholder="you@example.com" /></label>
      <label className="at-label text-at-muted">Company / brand<input className="at-field font-at-display text-base normal-case" name="company" autoComplete="organization" placeholder="Optional" /></label>
      <label className="at-label text-at-muted">Project type<select className="at-field font-at-display text-base normal-case" name="type" required defaultValue=""><option value="" disabled>Select a type</option>{projectTypes.map(type => <option key={type}>{type}</option>)}</select></label>
    </div>
    <label className="at-label block text-at-muted">The idea<textarea className="at-field min-h-28 resize-y font-at-display text-base normal-case" name="description" required placeholder="Tell us what you have in mind." /></label>
    {!atContent.email && <p className="text-sm text-at-muted">Contact details are pending. Save your brief below; nothing is sent.</p>}
    <Button type="submit" className="h-12 rounded-none px-6">{atContent.email ? 'Start a conversation' : 'Save project brief'}{atContent.email ? <ArrowUpRight /> : <Download />}</Button>
    {saved && <p role="status" className="text-sm text-at-acid">Your brief has been downloaded. It has not been sent.</p>}
  </form>;
}