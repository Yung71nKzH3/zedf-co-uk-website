'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Code2,
  Compass,
  GitBranch,
  Layers,
  Rocket,
  Server,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import ParticleCanvas from './components/ParticleCanvas';
import ProjectIntakeForm, { type HostingPreference } from './components/ProjectIntakeForm';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Tell Me What You Need',
    description:
      'Fill out the 2-minute brief below in plain English. No technical jargon required—just what you are building and who it helps.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Bespoke Build (Free)',
    description:
      'No cookie-cutter templates. I build your bespoke app, site, or tool from scratch at zero build cost—iterating with you over email until it fits your exact needs.',
    icon: Code2,
  },
  {
    step: '03',
    title: 'Self-Host or Paid Managed',
    description:
      'Take the full source code and host it yourself for free, or choose Paid Managed Hosting where I run it professionally under your own domain.',
    icon: Rocket,
  },
];

const SELF_HOST_FEATURES = [
  '100% bespoke build — £0 upfront',
  'Full ownership of the source code (GitHub repo)',
  'Deploy anywhere (Vercel, Cloudflare, Netlify, VPS)',
  'Step-by-step README & handoff guide included',
  'Zero lock-in, zero recurring fees to Fons',
];

const MANAGED_FEATURES = [
  'Everything in Free Product Build included',
  'Paid monthly service — transparent, predictable pricing',
  'Professionally hosted under your own domain (no zedf branding)',
  'Managed cloud hosting, global CDN & automatic SSL',
  '24/7 uptime monitoring, backups & ongoing updates',
];

export default function HomePage() {
  const [selectedHosting, setSelectedHosting] = useState<HostingPreference>('Not sure yet');

  const chooseTierAndScroll = (tier: HostingPreference) => {
    setSelectedHosting(tier);
    const el = document.getElementById('intake');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#0c1422] text-slate-100 overflow-x-hidden relative font-sans">
      {/* Animated Background Gradient matching zedf.co.uk */}
      <div
        className="fixed inset-0 z-0 opacity-50 pointer-events-none"
        style={{
          background: 'linear-gradient(120deg, #0c1422 0%, #152033 50%, #0c1422 100%)',
          backgroundSize: '200% 200%',
          animation: 'moveGradient 15s ease infinite alternate',
        }}
        aria-hidden="true"
      />

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-800/70 bg-[#0c1422]/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="font-display font-bold text-lg tracking-tight text-slate-100 flex items-center gap-2"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.8)]" />
              FONS
            </Link>
            <span className="hidden sm:inline-block text-slate-700">/</span>
            <a
              href="https://www.zedf.co.uk"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1 text-xs font-mono text-slate-400 hover:text-cyan-300 transition-colors"
            >
              zedf.co.uk
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>

          <nav className="flex items-center gap-2 sm:gap-5 text-sm">
            <a
              href="#how-it-works"
              className="hidden md:inline-block text-slate-300 hover:text-cyan-300 transition-colors"
            >
              How It Works
            </a>
            <a
              href="#pricing"
              className="hidden md:inline-block text-slate-300 hover:text-cyan-300 transition-colors"
            >
              Self-Host vs Managed
            </a>
            <Link
              href="/start"
              className="hidden sm:inline-block text-slate-300 hover:text-cyan-300 transition-colors font-mono text-xs"
            >
              /start
            </Link>
            <a
              href="#intake"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-medium text-xs sm:text-sm transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:shadow-[0_0_22px_rgba(6,182,212,0.5)]"
            >
              Start a Build
            </a>
          </nav>
        </div>
      </header>

      <main id="main-content" className="relative z-10">
        {/* Hero Section with Interactive ParticleCanvas */}
        <section className="relative min-h-[680px] md:min-h-[760px] flex flex-col items-center justify-center px-4 pt-12 pb-20">
          <ParticleCanvas
            text="FONS"
            textSizeDesktop={140}
            textSizeMobile={86}
            yFactorDesktop={0.21}
            yFactorMobile={0.32}
            className="absolute top-0 left-0 w-full h-[300px] md:h-full z-0 pointer-events-none"
          />

          <div className="relative z-20 flex flex-col items-center text-center max-w-3xl mt-[215px] md:mt-[280px]">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-xs font-mono uppercase tracking-widest shadow-[0_0_12px_rgba(6,182,212,0.2)] mb-5">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              FONS.ZEDF.CO.UK / OPEN SOURCE BUILD STUDIO
            </div>

            <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-slate-100 font-display leading-[1.1]">
              Do you want to build an{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-cyan-500">
                app
              </span>
              ?
            </h1>

            <p className="mt-4 text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
              Anyone can spin up a generic template in seconds.{' '}
              <span className="text-cyan-300 font-medium">Fons</span> builds bespoke apps made for your exact needs—for{' '}
              <span className="text-cyan-300 font-semibold">free</span>, and you own the source.
            </p>

            <blockquote
              style={{ fontFamily: 'var(--font-quote), Georgia, serif' }}
              className="mt-5 px-5 py-2.5 rounded-xl bg-[#131d31]/60 border border-slate-700/60 italic text-sm sm:text-base text-slate-300 max-w-xl"
            >
              <strong className="not-italic font-semibold text-slate-100">Fons</strong>{' '}
              <span className="text-slate-400">(Latin for fountain / source)</span> is an independent build studio by{' '}
              <a
                href="https://www.zedf.co.uk"
                target="_blank"
                rel="noreferrer"
                className="not-italic text-cyan-300 hover:text-cyan-200 underline decoration-cyan-500/40 underline-offset-4"
              >
                zedf.co.uk
              </a>
              .
            </blockquote>

            {/* Two-part model summary pills */}
            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl text-left">
              <div className="rounded-xl bg-[#131d31]/80 border border-slate-700/60 p-4 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-cyan-300 font-mono text-xs uppercase tracking-wider mb-1">
                  <GitBranch className="w-3.5 h-3.5" />
                  Free Bespoke Build
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Built bespoke from scratch for free through a personal email back-and-forth. You get full ownership of the code to self-host anytime.
                </p>
              </div>
              <div className="rounded-xl bg-[#131d31]/80 border border-cyan-500/30 p-4 backdrop-blur-sm shadow-[0_0_20px_rgba(6,182,212,0.08)]">
                <div className="flex items-center gap-2 text-cyan-300 font-mono text-xs uppercase tracking-wider mb-1">
                  <Server className="w-3.5 h-3.5" />
                  Paid Managed Hosting
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  A paid monthly service—professionally hosted under your own domain (not under zedf), with SSL, monitoring &amp; updates handled for you.
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <a
                href="#intake"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-all duration-200 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_28px_rgba(6,182,212,0.5)] hover:scale-105 active:scale-95"
              >
                <Sparkles className="w-4 h-4" />
                Start Your Free Build
              </a>
              <a
                href="#pricing"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#172033]/80 hover:bg-[#1f2b45] text-slate-200 border border-slate-700/60 hover:border-cyan-500/50 font-medium text-sm transition-all duration-200 hover:scale-105 active:scale-95"
              >
                <Layers className="w-4 h-4 text-cyan-400" />
                Compare Self-Host vs Managed
                <ArrowDown className="w-3.5 h-3.5 text-slate-400" />
              </a>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 py-20 border-t border-slate-800/60">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block text-xs font-mono uppercase tracking-widest text-cyan-400 mb-2">
              Simple Process
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold font-display text-slate-100">
              How Fons Works
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400">
              Built for founders, small businesses, and creators who want real software without agency bloat.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl bg-[#131d31]/75 border border-slate-700/60 hover:border-cyan-500/40 p-6 transition-all duration-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs text-cyan-400/80 bg-cyan-950/60 border border-cyan-500/20 px-2.5 py-1 rounded-full">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold font-display text-slate-100">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-400 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 2-Tier Comparison Cards */}
        <section id="pricing" className="max-w-5xl mx-auto px-4 sm:px-6 py-20 border-t border-slate-800/60">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block text-xs font-mono uppercase tracking-widest text-cyan-400 mb-2">
              Transparent Model
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold font-display text-slate-100">
              Choose How You Launch
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400">
              The build is always free. You only pay if you want a professionally managed hosting &amp; upkeep plan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Tier 1: Self-Host (Free) */}
            <div className="rounded-2xl bg-[#131d31]/80 border border-slate-700/70 p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-xs font-mono uppercase tracking-wider">
                    Option A
                  </span>
                  <Code2 className="w-5 h-5 text-cyan-400" />
                </div>
                <h3 className="text-2xl font-bold font-display text-slate-100">Self-Host</h3>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-4xl font-bold font-display text-cyan-300">£0</span>
                  <span className="text-sm font-mono text-slate-400">/ forever</span>
                </div>
                <p className="mt-3 text-sm text-slate-400 leading-relaxed">
                  Ideal if you have a developer, use Vercel/Cloudflare/Netlify, or want full control of your own infrastructure.
                </p>

                <ul className="mt-6 space-y-3">
                  {SELF_HOST_FEATURES.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => chooseTierAndScroll('Self-host / Take the code for free')}
                className="mt-8 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#172033] hover:bg-[#1f2b45] text-slate-100 border border-slate-700/80 hover:border-cyan-500/50 font-medium text-sm transition-all cursor-pointer"
              >
                Choose Self-Host (Free)
              </button>
            </div>

            {/* Tier 2: Managed Hosting (Paid) */}
            <div className="rounded-2xl bg-gradient-to-b from-[#16243d]/95 to-[#111b2e]/95 border border-cyan-500/50 p-7 flex flex-col justify-between shadow-[0_0_40px_rgba(6,182,212,0.12)] relative">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-mono uppercase tracking-wider">
                    Option B · Paid Service
                  </span>
                  <ShieldCheck className="w-5 h-5 text-cyan-400" />
                </div>
                <h3 className="text-2xl font-bold font-display text-slate-100">Managed Hosting</h3>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-4xl font-bold font-display text-cyan-300">Paid Monthly</span>
                  <span className="text-sm font-mono text-slate-400">hosting &amp; upkeep</span>
                </div>
                <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                  A paid service for clients who want their app professionally hosted under their own custom domain (separate from zedf), with SSL, backups, and updates handled.
                </p>

                <ul className="mt-6 space-y-3">
                  {MANAGED_FEATURES.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-200">
                      <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => chooseTierAndScroll('Managed Hosting by Fons')}
                className="mt-8 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_28px_rgba(6,182,212,0.5)] cursor-pointer"
              >
                Choose Managed Hosting
              </button>
            </div>
          </div>
        </section>

        {/* Smart Project Intake Form */}
        <section id="intake" className="max-w-4xl mx-auto px-4 sm:px-6 py-20 border-t border-slate-800/60">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-xs font-mono uppercase tracking-widest mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              Project Intake
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold font-display text-slate-100">
              Tell Us What You&apos;re Building
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-400">
              Answer 4 quick steps so we have everything needed to design and build your app cleanly—no endless back-and-forth.
            </p>
          </div>

          <ProjectIntakeForm preselectedHosting={selectedHosting} />
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-800/70 bg-[#0a101c]/90">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 font-mono">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
            <span>FONS · fons.zedf.co.uk</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/start" className="hover:text-cyan-300 transition-colors">
              /start
            </Link>
            <a
              href="https://www.zedf.co.uk"
              target="_blank"
              rel="noreferrer"
              className="hover:text-cyan-300 transition-colors inline-flex items-center gap-1"
            >
              zedf.co.uk
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
