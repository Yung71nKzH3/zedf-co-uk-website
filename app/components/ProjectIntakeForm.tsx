'use client';

import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Rocket,
  Server,
  Sparkles,
  Terminal,
} from 'lucide-react';

export type HostingPreference =
  | 'Self-host / Take the code for free'
  | 'Managed Hosting by Fons'
  | 'Not sure yet';

interface ProjectIntakeFormProps {
  preselectedHosting?: HostingPreference;
}

interface FormState {
  // Step 1
  name: string;
  email: string;
  projectName: string;
  contactMethod: string;
  contactHandle: string;
  // Step 2
  appType: string;
  pitch: string;
  targetAudience: string;
  coreProblem: string;
  // Step 3
  mustHaveFeatures: string[];
  niceToHaves: string;
  vibeTags: string[];
  inspirationLinks: string;
  // Step 4
  hostingPreference: HostingPreference;
  domainStatus: string;
  launchWindow: string;
  extraNotes: string;
}

const CONTACT_METHODS = ['Email', 'Discord', 'WhatsApp / Phone', 'Video Call'];

const APP_TYPES = [
  'Landing Page',
  'Web App / Dashboard',
  'Booking / Form Tool',
  'E-Commerce / Storefront',
  'Internal Tool',
  'Other',
];

const FEATURE_OPTIONS = [
  'Auth / Login',
  'Payments',
  'Database / Admin',
  'Email Notifications',
  'File Uploads',
  'Calendar / Booking',
  'Custom API',
  'Analytics',
];

const VIBE_TAGS = [
  'Minimal & Clean',
  'Dark & Technical',
  'Warm & Editorial',
  'Playful & Bold',
  'High-Contrast / Brutalist',
  'Corporate & Trustworthy',
];

const HOSTING_OPTIONS: { value: HostingPreference; label: string; hint: string }[] = [
  {
    value: 'Self-host / Take the code for free',
    label: 'Self-host / Take the code for free',
    hint: 'You get the full GitHub repo & deploy instructions. Zero ongoing fees.',
  },
  {
    value: 'Managed Hosting by Fons',
    label: 'Managed Hosting (Paid Service)',
    hint: 'Paid monthly hosting under your own custom domain (separate from zedf), with SSL, backups, and upkeep.',
  },
  {
    value: 'Not sure yet',
    label: 'Not sure yet',
    hint: 'We can decide together over email once your app is ready to launch.',
  },
];

const DOMAIN_OPTIONS = [
  'I already have a domain',
  'Need help buying one',
  'Not sure yet — let’s discuss over email',
];

const LAUNCH_WINDOWS = [
  'ASAP (1–2 weeks)',
  'This month',
  '1–3 months',
  'Flexible / No rush',
];

const STEPS = [
  { id: 1, title: 'Basics & Contact' },
  { id: 2, title: 'What Are We Building?' },
  { id: 3, title: 'Features & Inspiration' },
  { id: 4, title: 'Hosting & Timeline' },
];

const COOLDOWN_STORAGE_KEY = 'fons_last_submitted_at';
const CLIENT_COOLDOWN_MS = 15 * 60 * 1000;

interface QueueStatus {
  acceptingOrders: boolean;
  remainingSlots: number;
  maxWeeklyOrders: number;
}

export default function ProjectIntakeForm({ preselectedHosting }: ProjectIntakeFormProps) {
  const [step, setStep] = useState(1);
  const [debugMode, setDebugMode] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [queueStatus, setQueueStatus] = useState<QueueStatus | null>(null);
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    projectName: '',
    contactMethod: 'Email',
    contactHandle: '',
    appType: 'Web App / Dashboard',
    pitch: '',
    targetAudience: '',
    coreProblem: '',
    mustHaveFeatures: [],
    niceToHaves: '',
    vibeTags: [],
    inspirationLinks: '',
    hostingPreference: preselectedHosting ?? 'Not sure yet',
    domainStatus: 'I already have a domain',
    launchWindow: 'This month',
    extraNotes: '',
  });

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedPayload, setSubmittedPayload] = useState<Record<string, unknown> | null>(null);
  const [submissionMode, setSubmissionMode] = useState<'email' | 'webhook' | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (preselectedHosting) {
      setForm((prev) => ({ ...prev, hostingPreference: preselectedHosting }));
    }
  }, [preselectedHosting]);

  useEffect(() => {
    const webhookUrl = process.env.NEXT_PUBLIC_GOOGLE_SHEET_WEBHOOK_URL?.trim();
    if (!webhookUrl) return;
    let cancelled = false;
    fetch(webhookUrl)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.acceptingOrders === 'boolean') {
          setQueueStatus({
            acceptingOrders: data.acceptingOrders,
            remainingSlots: Number(data.remainingSlots ?? 0),
            maxWeeklyOrders: Number(data.maxWeeklyOrders ?? 5),
          });
        }
      })
      .catch(() => {
        // Ignore slot check errors so form stays usable
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleArrayItem = (field: 'mustHaveFeatures' | 'vibeTags', item: string) => {
    setForm((prev) => {
      const exists = prev[field].includes(item);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((x) => x !== item) : [...prev[field], item],
      };
    });
  };

  const validateStep = (currentStep: number): string | null => {
    if (currentStep === 1) {
      if (!form.name.trim()) return 'Please enter your name.';
      if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        return 'Please enter a valid email address.';
      }
      if (!form.projectName.trim()) return 'Please give your project or business a name.';
    }
    if (currentStep === 2) {
      if (!form.pitch.trim()) return 'Please write a quick 1-sentence pitch of what you want built.';
      if (!form.coreProblem.trim()) {
        return 'Tell us briefly what problem this solves or what it replaces.';
      }
    }
    return null;
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setStep((s) => Math.min(4, s + 1));
  };

  const handleBack = () => {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot.trim()) {
      return;
    }

    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }

    if (queueStatus && !queueStatus.acceptingOrders) {
      setError('The bespoke build queue is full for this week. Please check back soon or email contact@zedf.co.uk.');
      return;
    }

    try {
      const lastSubmitted = Number(window.localStorage.getItem(COOLDOWN_STORAGE_KEY) || '0');
      const elapsed = Date.now() - lastSubmitted;
      if (lastSubmitted && elapsed < CLIENT_COOLDOWN_MS) {
        const minsLeft = Math.max(1, Math.ceil((CLIENT_COOLDOWN_MS - elapsed) / 60000));
        setError(`You already sent a brief recently. Please wait ${minsLeft} minute${minsLeft === 1 ? '' : 's'} before submitting another.`);
        return;
      }
    } catch {
      // Ignore storage errors
    }

    setError(null);
    setSubmitting(true);

    const payload = {
      submittedAt: new Date().toISOString(),
      source: 'fons.zedf.co.uk',
      _gotcha: honeypot,
      ...form,
    };

    const webhookUrl = process.env.NEXT_PUBLIC_GOOGLE_SHEET_WEBHOOK_URL?.trim();

    try {
      if (webhookUrl) {
        const webhookRes = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
        });
        const webhookData = await webhookRes.json().catch(() => null);
        if (webhookData && webhookData.ok === false) {
          if (webhookData.code === 'QUEUE_FULL') {
            setQueueStatus((prev) => ({
              acceptingOrders: false,
              remainingSlots: 0,
              maxWeeklyOrders: Number(webhookData.maxWeeklyOrders ?? prev?.maxWeeklyOrders ?? 5),
            }));
          }
          throw new Error(webhookData.error || 'Build queue limit reached.');
        }
        if (webhookData && typeof webhookData.remainingSlots === 'number') {
          setQueueStatus((prev) => ({
            acceptingOrders: webhookData.remainingSlots > 0,
            remainingSlots: webhookData.remainingSlots,
            maxWeeklyOrders: Number(webhookData.maxWeeklyOrders ?? prev?.maxWeeklyOrders ?? 5),
          }));
        }
      }

      const emailPayload = {
        _subject: `New Fons Brief: ${form.projectName} (${form.name})`,
        _replyto: form.email,
        _template: 'table',
        Name: form.name,
        Email: form.email,
        Project: form.projectName,
        'Contact Method': form.contactHandle
          ? `${form.contactMethod} (${form.contactHandle})`
          : form.contactMethod,
        'App Type': form.appType,
        Pitch: form.pitch,
        'Target Audience': form.targetAudience || '—',
        'Core Problem': form.coreProblem,
        'Must-Have Features': form.mustHaveFeatures.length ? form.mustHaveFeatures.join(', ') : 'None selected',
        'Nice-to-Haves': form.niceToHaves || '—',
        'Vibe Tags': form.vibeTags.length ? form.vibeTags.join(', ') : 'None selected',
        'Inspiration Links': form.inspirationLinks || '—',
        Hosting: form.hostingPreference,
        Domain: form.domainStatus,
        'Launch Window': form.launchWindow,
        'Extra Notes': form.extraNotes || '—',
      };

      const emailRes = await fetch('https://formsubmit.co/ajax/contact@zedf.co.uk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(emailPayload),
      });

      if (!emailRes.ok) {
        throw new Error(`Email service responded with status ${emailRes.status}`);
      }

      try {
        window.localStorage.setItem(COOLDOWN_STORAGE_KEY, String(Date.now()));
      } catch {
        // Ignore storage errors
      }

      setSubmittedPayload(payload);
      setSubmissionMode('email');
    } catch (err) {
      setError(
        err instanceof Error
          ? `Could not send brief (${err.message}). Please try again or email contact@zedf.co.uk directly.`
          : 'Could not send brief. Please try again or email contact@zedf.co.uk.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyJson = async () => {
    if (!submittedPayload) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(submittedPayload, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleReset = () => {
    setSubmittedPayload(null);
    setSubmissionMode(null);
    setStep(1);
    setError(null);
  };

  if (submittedPayload) {
    return (
      <div className="rounded-2xl bg-[#131d31]/90 border border-cyan-500/30 p-6 md:p-10 shadow-[0_0_40px_rgba(6,182,212,0.12)]">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6 text-cyan-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-cyan-950/70 border border-cyan-500/30 text-cyan-300 text-[11px] font-mono uppercase tracking-wider mb-2">
              Brief Sent to contact@zedf.co.uk
            </div>
            <h3 className="text-xl md:text-2xl font-bold text-slate-100 font-display">
              Got it, {form.name}! Your brief for &ldquo;{form.projectName}&rdquo; is in.
            </h3>
            <p className="mt-2 text-sm text-slate-400 leading-relaxed">
              Your answers have been emailed straight to <span className="text-cyan-300">contact@zedf.co.uk</span>. I&apos;ll review everything and reach out via {form.contactMethod} ({form.email}) within 24–48 hours with a build plan.
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-xl bg-[#0c1422] border border-slate-800 p-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400">
              <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              Captured Brief Payload
            </span>
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#172033] hover:bg-[#1f2b45] text-xs font-mono text-slate-300 border border-slate-700/70 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-cyan-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy JSON'}
            </button>
          </div>
          <pre className="text-xs font-mono text-cyan-200/90 overflow-x-auto max-h-60 custom-scrollbar leading-relaxed">
            {JSON.stringify(submittedPayload, null, 2)}
          </pre>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium text-sm transition-all cursor-pointer"
          >
            Submit Another Project
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-[#131d31]/85 backdrop-blur-md border border-slate-700/60 p-6 md:p-8 shadow-[0_0_50px_rgba(6,182,212,0.08)]"
      noValidate
    >
      {/* Stepper Header */}
      <div className="mb-8">
        {/* Honeypot field for bot filtering */}
        <input
          type="text"
          name="_gotcha"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="sr-only"
        />

        {queueStatus && (
          <div
            className={`mb-4 rounded-xl px-3.5 py-2 text-xs font-mono flex items-center justify-between border ${
              queueStatus.acceptingOrders
                ? 'bg-cyan-950/40 border-cyan-500/30 text-cyan-300'
                : 'bg-amber-950/40 border-amber-500/40 text-amber-200'
            }`}
          >
            <span>
              {queueStatus.acceptingOrders
                ? `${queueStatus.remainingSlots} of ${queueStatus.maxWeeklyOrders} bespoke build slots open this week`
                : 'Build queue is full for this week — check back soon'}
            </span>
          </div>
        )}
        <div className="flex items-center justify-between gap-2 mb-4">
          <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
            Step {step} of {STEPS.length}
          </span>
          <div className="flex items-center gap-3">
            {process.env.NODE_ENV === 'development' && (
              <button
                type="button"
                onClick={() => setDebugMode((d) => !d)}
                className={`text-[11px] font-mono px-2.5 py-0.5 rounded-full border transition-all cursor-pointer ${
                  debugMode
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                    : 'bg-slate-900/60 border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
                title="Unlock all steps to preview every menu"
              >
                {debugMode ? 'Debug: All Steps Unlocked' : 'Debug: Jump Steps'}
              </button>
            )}
            <span className="text-xs font-mono text-slate-400">
              {STEPS[step - 1].title}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {STEPS.map((s) => {
            const active = s.id === step;
            const completed = s.id < step;
            const clickable = debugMode || s.id < step;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  if (clickable) {
                    setError(null);
                    setStep(s.id);
                  }
                }}
                disabled={!clickable && s.id !== step}
                className={`group text-left transition-all ${clickable ? 'cursor-pointer' : 'cursor-default'}`}
                aria-label={`Step ${s.id}: ${s.title}`}
              >
                <div
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    active
                      ? 'bg-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.6)]'
                      : completed
                      ? 'bg-cyan-500/60'
                      : 'bg-slate-800'
                  }`}
                />
                <span
                  className={`hidden sm:block mt-2 text-[11px] font-mono truncate ${
                    active ? 'text-cyan-300' : completed ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  0{s.id}. {s.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 1: Basics & Contact */}
      {step === 1 && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="fons-name" className="block text-sm font-medium text-slate-200 mb-1.5">
                Your Name <span className="text-cyan-400">*</span>
              </label>
              <input
                id="fons-name"
                type="text"
                required
                placeholder="Alex Morgan"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl bg-[#0c1422] border border-slate-700/80 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
              />
            </div>

            <div>
              <label htmlFor="fons-email" className="block text-sm font-medium text-slate-200 mb-1.5">
                Email Address <span className="text-cyan-400">*</span>
              </label>
              <input
                id="fons-email"
                type="email"
                required
                placeholder="alex@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl bg-[#0c1422] border border-slate-700/80 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
              />
            </div>
          </div>

          <div>
            <label htmlFor="fons-project" className="block text-sm font-medium text-slate-200 mb-1.5">
              Project or Business Name <span className="text-cyan-400">*</span>
            </label>
            <input
              id="fons-project"
              type="text"
              required
              placeholder="e.g. Oakwood Coffee Roasters, Local Dog Walker Booking, My Portfolio"
              value={form.projectName}
              onChange={(e) => setForm({ ...form, projectName: e.target.value })}
              className="w-full rounded-xl bg-[#0c1422] border border-slate-700/80 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-200 mb-2">
              Preferred Contact Method
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {CONTACT_METHODS.map((method) => {
                const selected = form.contactMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setForm({ ...form, contactMethod: method })}
                    className={`px-3 py-2.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                      selected
                        ? 'bg-cyan-500/15 border-cyan-400 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                        : 'bg-[#0c1422] border-slate-700/70 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {method}
                  </button>
                );
              })}
            </div>
          </div>

          {form.contactMethod !== 'Email' && (
            <div>
              <label htmlFor="fons-handle" className="block text-sm font-medium text-slate-200 mb-1.5">
                Your {form.contactMethod} Handle or Number
              </label>
              <input
                id="fons-handle"
                type="text"
                placeholder={
                  form.contactMethod === 'Discord'
                    ? 'e.g. @alexmorgan'
                    : form.contactMethod === 'WhatsApp / Phone'
                    ? 'e.g. +44 7700 900077'
                    : 'Preferred timezone / availability'
                }
                value={form.contactHandle}
                onChange={(e) => setForm({ ...form, contactHandle: e.target.value })}
                className="w-full rounded-xl bg-[#0c1422] border border-slate-700/80 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
              />
            </div>
          )}
        </div>
      )}

      {/* Step 2: What Are We Building? */}
      {step === 2 && (
        <div className="space-y-5">
          <div>
            <span className="block text-sm font-medium text-slate-200 mb-2">
              What kind of thing are we building?
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {APP_TYPES.map((type) => {
                const selected = form.appType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setForm({ ...form, appType: type })}
                    className={`px-3.5 py-2.5 rounded-xl text-left text-sm border transition-all cursor-pointer flex items-center justify-between ${
                      selected
                        ? 'bg-cyan-500/15 border-cyan-400 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                        : 'bg-[#0c1422] border-slate-700/70 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <span>{type}</span>
                    {selected && <Check className="w-4 h-4 text-cyan-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="fons-pitch" className="block text-sm font-medium text-slate-200 mb-1.5">
              1-Sentence Pitch <span className="text-cyan-400">*</span>
            </label>
            <input
              id="fons-pitch"
              type="text"
              required
              placeholder="e.g. A simple booking page where local pet owners can reserve dog-walking slots and pay online."
              value={form.pitch}
              onChange={(e) => setForm({ ...form, pitch: e.target.value })}
              className="w-full rounded-xl bg-[#0c1422] border border-slate-700/80 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="fons-audience" className="block text-sm font-medium text-slate-200 mb-1.5">
              Who is this for? (Target Audience)
            </label>
            <input
              id="fons-audience"
              type="text"
              placeholder="e.g. Busy pet owners in Bristol, or our 10-person warehouse team"
              value={form.targetAudience}
              onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
              className="w-full rounded-xl bg-[#0c1422] border border-slate-700/80 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="fons-problem" className="block text-sm font-medium text-slate-200 mb-1.5">
              What core problem does it solve? <span className="text-cyan-400">*</span>
            </label>
            <textarea
              id="fons-problem"
              rows={3}
              required
              placeholder="e.g. Right now people DM me on Instagram and I manually track bookings in a messy spreadsheet."
              value={form.coreProblem}
              onChange={(e) => setForm({ ...form, coreProblem: e.target.value })}
              className="w-full rounded-xl bg-[#0c1422] border border-slate-700/80 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
            />
          </div>
        </div>
      )}

      {/* Step 3: Features & Inspiration */}
      {step === 3 && (
        <div className="space-y-6">
          <div>
            <span className="block text-sm font-medium text-slate-200 mb-1">
              Must-Have Features
            </span>
            <p className="text-xs text-slate-400 mb-3">
              Select everything your app needs on day one.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {FEATURE_OPTIONS.map((feat) => {
                const checked = form.mustHaveFeatures.includes(feat);
                return (
                  <button
                    key={feat}
                    type="button"
                    onClick={() => toggleArrayItem('mustHaveFeatures', feat)}
                    className={`px-3 py-2.5 rounded-xl text-xs font-medium border text-left flex items-center gap-2 transition-all cursor-pointer ${
                      checked
                        ? 'bg-cyan-500/15 border-cyan-400 text-cyan-200'
                        : 'bg-[#0c1422] border-slate-700/70 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                        checked
                          ? 'bg-cyan-400 border-cyan-400 text-slate-950'
                          : 'border-slate-600'
                      }`}
                    >
                      {checked && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <span className="truncate">{feat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="fons-nice" className="block text-sm font-medium text-slate-200 mb-1.5">
              Nice-to-Haves (Optional)
            </label>
            <textarea
              id="fons-nice"
              rows={2}
              placeholder="Any bonus features you'd love if time permits (e.g. dark mode toggle, CSV export, SMS reminders)"
              value={form.niceToHaves}
              onChange={(e) => setForm({ ...form, niceToHaves: e.target.value })}
              className="w-full rounded-xl bg-[#0c1422] border border-slate-700/80 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-200 mb-2">
              Visual Vibe (Pick any that fit)
            </span>
            <div className="flex flex-wrap gap-2">
              {VIBE_TAGS.map((tag) => {
                const active = form.vibeTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleArrayItem('vibeTags', tag)}
                    className={`px-3 py-1.5 rounded-full text-xs font-mono border transition-all cursor-pointer ${
                      active
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                        : 'bg-[#0c1422] border-slate-700/80 text-slate-400 hover:text-slate-200 hover:border-slate-500'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="fons-inspo" className="block text-sm font-medium text-slate-200 mb-1.5">
              1–3 Inspiration Links (Optional)
            </label>
            <input
              id="fons-inspo"
              type="text"
              placeholder="e.g. https://linear.app, https://cal.com — sites whose look or feel you like"
              value={form.inspirationLinks}
              onChange={(e) => setForm({ ...form, inspirationLinks: e.target.value })}
              className="w-full rounded-xl bg-[#0c1422] border border-slate-700/80 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
            />
          </div>
        </div>
      )}

      {/* Step 4: Hosting & Timeline */}
      {step === 4 && (
        <div className="space-y-6">
          <div>
            <span className="block text-sm font-medium text-slate-200 mb-2">
              How would you like to host it?
            </span>
            <div className="space-y-2.5">
              {HOSTING_OPTIONS.map((opt) => {
                const selected = form.hostingPreference === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm({ ...form, hostingPreference: opt.value })}
                    className={`w-full p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                      selected
                        ? 'bg-cyan-500/15 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.15)]'
                        : 'bg-[#0c1422] border-slate-700/70 hover:border-slate-500'
                    }`}
                  >
                    <div
                      className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                        selected ? 'border-cyan-400' : 'border-slate-600'
                      }`}
                    >
                      {selected && <div className="w-2 h-2 rounded-full bg-cyan-400" />}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                        {opt.value === 'Managed Hosting by Fons' ? (
                          <Server className="w-3.5 h-3.5 text-cyan-400" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                        )}
                        {opt.label}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{opt.hint}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="fons-domain" className="block text-sm font-medium text-slate-200 mb-1.5">
                Domain Status
              </label>
              <select
                id="fons-domain"
                value={form.domainStatus}
                onChange={(e) => setForm({ ...form, domainStatus: e.target.value })}
                className="w-full rounded-xl bg-[#0c1422] border border-slate-700/80 px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
              >
                {DOMAIN_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="fons-launch" className="block text-sm font-medium text-slate-200 mb-1.5">
                Target Launch Window
              </label>
              <select
                id="fons-launch"
                value={form.launchWindow}
                onChange={(e) => setForm({ ...form, launchWindow: e.target.value })}
                className="w-full rounded-xl bg-[#0c1422] border border-slate-700/80 px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
              >
                {LAUNCH_WINDOWS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="fons-notes" className="block text-sm font-medium text-slate-200 mb-1.5">
              Anything else we should know? (Optional)
            </label>
            <textarea
              id="fons-notes"
              rows={3}
              placeholder="Existing brand colors, copy you already wrote, or questions for us."
              value={form.extraNotes}
              onChange={(e) => setForm({ ...form, extraNotes: e.target.value })}
              className="w-full rounded-xl bg-[#0c1422] border border-slate-700/80 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
            />
          </div>
        </div>
      )}

      {/* Validation / Submission Error */}
      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl bg-rose-950/50 border border-rose-500/40 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      {/* Navigation Footer */}
      <div className="mt-8 pt-5 border-t border-slate-800/80 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleBack}
          disabled={step === 1 || submitting}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${
            step === 1
              ? 'opacity-0 pointer-events-none'
              : 'bg-[#172033]/80 hover:bg-[#1f2b45] text-slate-200 border-slate-700/60 hover:border-cyan-500/50 cursor-pointer'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {step < 4 ? (
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium text-sm transition-all duration-200 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] cursor-pointer"
          >
            Continue
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={submitting || (queueStatus !== null && !queueStatus.acceptingOrders)}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-all duration-200 shadow-[0_0_20px_rgba(6,182,212,0.35)] hover:shadow-[0_0_28px_rgba(6,182,212,0.55)] cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Sending Brief...
              </>
            ) : (
              <>
                <Rocket className="w-4 h-4" />
                Submit Project Brief
              </>
            )}
          </button>
        )}
      </div>
      {/* Scope guardrail note */}
      <p className="mt-4 text-[11px] font-mono text-slate-500 text-center">
        Free bespoke build covers design &amp; code. Third-party costs (custom domains, paid APIs, external databases) remain yours.
      </p>
    </form>
  );
}
