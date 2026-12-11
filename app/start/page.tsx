import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import ProjectIntakeForm from '../components/ProjectIntakeForm';

export const metadata = {
  title: 'Start a Build',
  description: 'Submit your project brief to Fons in 4 quick steps.',
};

export default function StartPage() {
  return (
    <div className="min-h-screen bg-[#0c1422] text-slate-100 overflow-x-hidden relative font-sans">
      <div
        className="fixed inset-0 z-0 opacity-50 pointer-events-none"
        style={{
          background: 'linear-gradient(120deg, #0c1422 0%, #152033 50%, #0c1422 100%)',
          backgroundSize: '200% 200%',
          animation: 'moveGradient 15s ease infinite alternate',
        }}
        aria-hidden="true"
      />

      <header className="sticky top-0 z-40 border-b border-slate-800/70 bg-[#0c1422]/80 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-cyan-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Fons
          </Link>
          <a
            href="https://www.zedf.co.uk"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-mono text-slate-400 hover:text-cyan-300 transition-colors"
          >
            zedf.co.uk
            <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>
      </header>

      <main id="main-content" className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-xs font-mono uppercase tracking-widest mb-3">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            FONS.ZEDF.CO.UK / PROJECT INTAKE
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-display text-slate-100">
            Start Your Free Build
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-400">
            Tell us what you need in 4 quick steps. No technical jargon required.
          </p>
        </div>

        <ProjectIntakeForm />
      </main>
    </div>
  );
}
