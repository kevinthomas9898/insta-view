import React from 'react';
import Link from 'next/link';
import { CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import { PAGE_GUIDES } from '@/lib/data/page-guides';

interface PageSeoGuideProps {
  guideKey: string;
}

export function PageSeoGuide({ guideKey }: PageSeoGuideProps) {
  const guide = PAGE_GUIDES[guideKey];
  if (!guide) return null;

  return (
    <section
      aria-label={guide.heading}
      className="rounded-3xl bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 p-6 sm:p-8 shadow-xs space-y-6"
    >
      <div className="space-y-2.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/20 text-[11px] font-bold text-pink-600 dark:text-pink-400">
          <Sparkles className="w-3 h-3" />
          <span>{guide.badge}</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {guide.heading}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed max-w-3xl">
          {guide.intro}
        </p>
      </div>

      {/* Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {guide.highlights.map((item, idx) => (
          <div
            key={idx}
            className="p-4 rounded-2xl bg-slate-50/80 dark:bg-zinc-950/60 border border-slate-200/80 dark:border-zinc-800/80"
          >
            <div className="flex items-start gap-2 mb-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                {item.title}
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed pl-6">
              {item.detail}
            </p>
          </div>
        ))}
      </div>

      {/* Optional Comparison Matrix */}
      {guide.comparison && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-zinc-800">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-100/80 dark:bg-zinc-950/80 border-b border-slate-200 dark:border-zinc-800">
                <th className="py-3 px-4 font-bold text-slate-700 dark:text-zinc-200">Feature</th>
                <th className="py-3 px-4 font-bold text-pink-600 dark:text-pink-400">InstaView</th>
                <th className="py-3 px-4 font-semibold text-slate-500 dark:text-zinc-400">
                  {guide.comparison.competitorName}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
              {guide.comparison.rows.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/30">
                  <td className="py-2.5 px-4 font-medium text-slate-800 dark:text-zinc-200">
                    {row.feature}
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-emerald-600 dark:text-emerald-400">
                    {row.instaview}
                  </td>
                  <td className="py-2.5 px-4 text-slate-500 dark:text-zinc-400">
                    {row.competitor}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Optional Quick Tips List */}
      {guide.tips && guide.tips.length > 0 && (
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-950/50 border border-slate-200/70 dark:border-zinc-800/70 space-y-2">
          {guide.tipsTitle && (
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              {guide.tipsTitle}
            </h3>
          )}
          <ul className="space-y-1.5 text-xs text-slate-600 dark:text-zinc-400">
            {guide.tips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-bold text-pink-500">{idx + 1}.</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Related Internal Tool & Guide Links */}
      {guide.relatedLinks && guide.relatedLinks.length > 0 && (
        <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/80 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mr-1">
            Related Tools:
          </span>
          {guide.relatedLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 hover:bg-pink-50 dark:bg-zinc-800/80 dark:hover:bg-pink-500/15 text-slate-700 hover:text-pink-600 dark:text-zinc-300 dark:hover:text-pink-400 text-xs font-medium transition-colors"
            >
              <span>{link.label}</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
