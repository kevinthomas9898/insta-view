import React from 'react';
import Link from 'next/link';
import { EyeOff, ArrowLeft, HelpCircle, CheckCircle2 } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

interface ToolFaqItem {
  question: string;
  answer: string;
}

interface ToolStepItem {
  name: string;
  text: string;
}

interface ToolPageShellProps {
  title: string;
  description: string;
  url: string;
  faqs: ToolFaqItem[];
  howToSteps: ToolStepItem[];
  children: React.ReactNode;
}

export function ToolPageShell({
  title,
  description,
  url,
  faqs,
  howToSteps,
  children,
}: ToolPageShellProps) {
  const jsonLdApp = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: title,
    url,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web, iOS, Android, Windows, macOS',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    description,
  };

  const jsonLdHowTo = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: `How to use ${title}`,
    description,
    step: howToSteps.map((s, idx) => ({
      '@type': 'HowToStep',
      position: idx + 1,
      name: s.name,
      text: s.text,
    })),
  };

  const jsonLdFaq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-zinc-100 flex flex-col font-sans transition-colors duration-200">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdApp) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdHowTo) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }} />

      <header className="sticky top-0 z-30 bg-white/90 dark:bg-[#09090b]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-zinc-800/80 px-4 sm:px-8 py-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 group cursor-pointer">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 via-rose-500 to-fuchsia-600 flex items-center justify-center shadow-md shadow-rose-950/20 group-hover:scale-105 transition-transform">
              <EyeOff className="w-4 h-4 text-white" strokeWidth={1.75} />
            </div>
            <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
              Insta<span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500">View</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-semibold px-3 py-1.5 rounded-lg text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Story Viewer</span>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 flex-1 space-y-12">
        {children}

        {/* How-To Section */}
        <section className="rounded-3xl bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 p-6 sm:p-8 shadow-xs space-y-5">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            How to Use {title}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {howToSteps.map((step, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-50/80 dark:bg-zinc-950/60 border border-slate-200/80 dark:border-zinc-800/80"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-6 h-6 rounded-full bg-pink-500/15 text-pink-600 dark:text-pink-400 text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">{step.name}</h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section className="rounded-3xl bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex items-center gap-2 text-pink-600 dark:text-pink-400 text-xs font-bold uppercase tracking-wider">
            <HelpCircle className="w-4 h-4" />
            <span>Frequently Asked Questions</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-50/80 dark:bg-zinc-950/60 border border-slate-200/80 dark:border-zinc-800/80 space-y-1.5"
              >
                <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{faq.question}</span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed pl-6">{faq.answer}</p>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-200/80 dark:border-zinc-800/80 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-500 dark:text-zinc-400 mr-1">More Free Tools:</span>
            <Link href="/" className="px-3 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 hover:text-pink-500 transition-colors">
              Anonymous Story Viewer
            </Link>
            <Link href="/highlights" className="px-3 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 hover:text-pink-500 transition-colors">
              Highlights Viewer
            </Link>
            <Link href="/reels" className="px-3 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 hover:text-pink-500 transition-colors">
              Reels Downloader
            </Link>
            <Link href="/ig-font-generator" className="px-3 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 hover:text-pink-500 transition-colors">
              IG Font Generator
            </Link>
            <Link href="/ig-hashtag-generator" className="px-3 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 hover:text-pink-500 transition-colors">
              Hashtag &amp; Spacer Builder
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
