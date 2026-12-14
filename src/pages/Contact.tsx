import { useState } from 'react';
import { Phone, Mail, MapPin, Send, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import SEO from '../components/SEO';
import { BRAND } from '../lib/constants';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email) || !form.message.trim()) {
      setError('Please enter your name, a valid email and a message.'); setStatus('error'); return;
    }
    setStatus('loading');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) { const j = await res.json().catch(() => ({})); throw new Error(j.error || 'Could not send message'); }
      setStatus('success'); setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err: any) { setError(err.message); setStatus('error'); }
  };

  return (
    <>
      <SEO title="Contact Us" description={`Contact The Tailors’ Corner in ${BRAND.address}. Phone ${BRAND.phone}, email ${BRAND.email}.`} />
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="font-display text-3xl font-semibold text-pine-800 sm:text-4xl">Get in touch</h1>
          <p className="mt-2 text-sm text-stone">Questions about an order? Use your order number on the track page. For anything else, reach us below.</p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            {[
              { icon: Phone, label: 'Phone', value: BRAND.phone, href: `tel:${BRAND.phone}` },
              { icon: Mail, label: 'Email', value: BRAND.email, href: `mailto:${BRAND.email}` },
              { icon: MapPin, label: 'Location', value: BRAND.address, href: undefined },
            ].map((c) => (
              <div key={c.label} className="flex items-start gap-4 rounded-2xl border border-linen bg-white p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pine-100 text-pine-700"><c.icon className="h-5 w-5" /></span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-stone">{c.label}</p>
                  {c.href ? <a href={c.href} className="font-medium text-pine-800 hover:text-pine-900">{c.value}</a> : <p className="font-medium text-pine-800">{c.value}</p>}
                </div>
              </div>
            ))}
            <div className="rounded-2xl border border-linen bg-pine-50 p-5 text-sm text-pine-800">
              <p className="font-medium">Post-purchase support</p>
              <p className="mt-1 text-pine-700">For order support, WhatsApp is available on your order confirmation and tracking pages — with your order number prefilled. There is no general pre-purchase WhatsApp shopping.</p>
            </div>
          </div>

          <form onSubmit={submit} className="rounded-2xl border border-linen bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-pine-800">Send a message</h2>
            <div className="mt-4 grid gap-4">
              <div><label className="mb-1 block text-xs font-medium text-stone">Name *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-linen bg-white px-3 py-2.5 text-sm focus:border-pine-400 focus:outline-none" /></div>
              <div><label className="mb-1 block text-xs font-medium text-stone">Email *</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-lg border border-linen bg-white px-3 py-2.5 text-sm focus:border-pine-400 focus:outline-none" /></div>
              <div><label className="mb-1 block text-xs font-medium text-stone">Subject</label><input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full rounded-lg border border-linen bg-white px-3 py-2.5 text-sm focus:border-pine-400 focus:outline-none" /></div>
              <div><label className="mb-1 block text-xs font-medium text-stone">Message *</label><textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={4} className="w-full rounded-lg border border-linen bg-white px-3 py-2.5 text-sm focus:border-pine-400 focus:outline-none" /></div>
            </div>
            {status === 'error' && <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700"><AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}</p>}
            {status === 'success' && <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-pine-50 px-3 py-2 text-xs text-pine-700"><CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Thank you — your message has been received. We’ll reply by email.</p>}
            <button type="submit" disabled={status === 'loading'} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-pine-700 py-3 text-sm font-semibold text-cream hover:bg-pine-800 disabled:opacity-70">
              {status === 'loading' ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : <><Send className="h-4 w-4" /> Send message</>}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
