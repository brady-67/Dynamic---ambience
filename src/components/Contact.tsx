import { useState } from 'react';
import { Phone, MapPin, Clock, Send, Check, Loader2 } from 'lucide-react';
import { useReveal } from '@/lib/useReveal';

// Enquiries are delivered to this inbox via FormSubmit (https://formsubmit.co).
// The first submission after deploying triggers a one-time activation email to this
// address; click the link in it and the form starts delivering.
const ENQUIRY_EMAIL = 'dynamickenya1989@gmail.com';
const ENQUIRY_ENDPOINT = `https://formsubmit.co/ajax/${ENQUIRY_EMAIL}`;

type Status = 'idle' | 'sending' | 'sent' | 'error';

export default function Contact() {
  const { ref, visible } = useReveal<HTMLDivElement>();
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;

    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const phone = String(data.get('phone') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();

    if (!name || !message) {
      setStatus('error');
      setError('Please enter your name and a few details about your project.');
      return;
    }
    if (!phone && !email) {
      setStatus('error');
      setError('Please add a phone number or an email so we can reply.');
      return;
    }

    setStatus('sending');
    setError('');

    try {
      const res = await fetch(ENQUIRY_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name,
          phone: phone || 'Not provided',
          email: email || undefined,
          message,
          _honey: String(data.get('_honey') ?? ''),
          _subject: `New enquiry from ${name} — Dynamic Ambience website`,
          _template: 'table',
          _captcha: 'false',
        }),
      });

      const result = (await res.json().catch(() => null)) as
        | { success?: boolean | string; message?: string }
        | null;
      const ok = res.ok && (result?.success === true || result?.success === 'true');

      if (!ok) {
        throw new Error(result?.message || 'The enquiry could not be sent.');
      }

      form.reset();
      setStatus('sent');
      window.setTimeout(() => setStatus('idle'), 6000);
    } catch {
      setStatus('error');
      setError('Sorry, we could not send your enquiry. Please try again or call us on 0707 083807.');
    }
  };

  const sending = status === 'sending';
  const sent = status === 'sent';

  return (
    <section id="contact" className="bg-ink-950 py-24 text-sand-50 lg:py-32">
      <div
        ref={ref}
        className={`mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 container-px ${visible ? 'animate-fade-up' : 'reveal'}`}
      >
        <div>
          <span className="eyebrow text-clay-400">Get in touch</span>
          <h2 className="heading mt-4 text-4xl text-sand-50 sm:text-5xl">
            Let us design your next space
          </h2>
          <p className="mt-5 max-w-md text-lg text-sand-200/80">
            Tell us about your project — a room, an office or a café — and we will get back to you
            with a tailored proposal.
          </p>

          <div className="mt-10 space-y-5">
            <a href="tel:+254707083807" className="flex items-center gap-4 group">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-sand-50/10 text-clay-300 transition-colors group-hover:bg-clay-500 group-hover:text-sand-50">
                <Phone className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-xs uppercase tracking-widest text-sand-200/60">Phone</span>
                <span className="font-serif text-lg text-sand-50">0707 083807</span>
              </span>
            </a>
            <div className="flex items-center gap-4">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-sand-50/10 text-clay-300">
                <MapPin className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-xs uppercase tracking-widest text-sand-200/60">Address</span>
                <span className="font-serif text-lg text-sand-50">Mombasa Road, Nairobi</span>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-sand-50/10 text-clay-300">
                <Clock className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-xs uppercase tracking-widest text-sand-200/60">Hours</span>
                <span className="font-serif text-lg text-sand-50">Open · Closes 6 pm</span>
              </span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-3xl bg-sand-50/[0.05] p-8 ring-1 ring-sand-50/10 backdrop-blur"
        >
          {/* Honeypot: hidden from people, filled in by spam bots */}
          <input
            type="text"
            name="_honey"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Name" id="name" placeholder="Jane Doe" autoComplete="name" required />
            <Field
              label="Phone"
              id="phone"
              type="tel"
              placeholder="07XX XXX XXX"
              autoComplete="tel"
            />
          </div>
          <div className="mt-5">
            <Field
              label="Email"
              id="email"
              type="email"
              placeholder="you@email.com"
              autoComplete="email"
            />
          </div>
          <div className="mt-5">
            <label htmlFor="message" className="block text-xs uppercase tracking-widest text-sand-200/70">
              Project details
            </label>
            <textarea
              id="message"
              name="message"
              rows={4}
              required
              placeholder="Tell us about your space, budget and timeline..."
              className="mt-2 w-full resize-none rounded-xl border border-sand-50/15 bg-ink-900/40 px-4 py-3 text-sand-50 placeholder:text-sand-200/40 focus:border-clay-400 focus:outline-none focus:ring-2 focus:ring-clay-400/40"
            />
          </div>

          {status === 'error' && error && (
            <p role="alert" className="mt-5 text-sm text-clay-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={sending}
            className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium tracking-wide transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-80 ${
              sent ? 'bg-sage-500 text-sand-50' : 'bg-clay-500 text-sand-50 hover:bg-clay-400'
            }`}
          >
            {sending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Sending…
              </>
            ) : sent ? (
              <>
                <Check className="h-4 w-4" /> Message sent — we will be in touch
              </>
            ) : (
              <>
                <Send className="h-4 w-4" /> Send enquiry
              </>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}

function Field({
  label,
  id,
  type = 'text',
  placeholder,
  autoComplete,
  required,
}: {
  label: string;
  id: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs uppercase tracking-widest text-sand-200/70">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        className="mt-2 w-full rounded-xl border border-sand-50/15 bg-ink-900/40 px-4 py-3 text-sand-50 placeholder:text-sand-200/40 focus:border-clay-400 focus:outline-none focus:ring-2 focus:ring-clay-400/40"
      />
    </div>
  );
}
