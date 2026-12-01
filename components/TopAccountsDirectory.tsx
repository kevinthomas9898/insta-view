'use client';

import React, { useState, useEffect } from 'react';
import {
  TOP_CATEGORIES,
  TOP_ACCOUNTS,
  TopCategoryId,
} from '@/lib/data/top-accounts';

interface TopAccountsDirectoryProps {
  onSelectAccount: (username: string) => void;
  labels?: {
    title?: string;
    sub?: string;
    badge?: string;
    explore?: string;
    collapse?: string;
  };
}

export function TopAccountsDirectory({ onSelectAccount, labels }: TopAccountsDirectoryProps) {
  const [activeCategory, setActiveCategory] = useState<TopCategoryId>('trending');
  // Collapsed by default on mobile (< 768px) to keep initial view compact; open on desktop
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      setIsExpanded(true);
    }
  }, []);

  const filteredAccounts = TOP_ACCOUNTS.filter(
    (acc) => acc.category === activeCategory
  );

  return (
    <div className="w-full max-w-4xl mx-auto rounded-xl border border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/40 px-4 py-3.5 sm:px-5 sm:py-4">
      {/* Header & Category Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-zinc-200 tracking-tight">
            {labels?.title || 'Popular profiles'}
          </h3>
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="sm:hidden text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
            aria-expanded={isExpanded}
          >
            {isExpanded ? (labels?.collapse || 'Hide') : (labels?.explore || 'Show')}
          </button>
        </div>

        <div className="flex items-center justify-between gap-3">
          {isExpanded && (
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
              {TOP_CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-zinc-400 dark:hover:text-zinc-200 dark:hover:bg-zinc-800/60'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="hidden sm:inline-block text-xs font-medium text-slate-400 hover:text-slate-700 dark:text-zinc-500 dark:hover:text-zinc-300 transition-colors cursor-pointer shrink-0"
            aria-expanded={isExpanded}
          >
            {isExpanded ? (labels?.collapse || 'Hide') : (labels?.explore || 'Show')}
          </button>
        </div>
      </div>

      {/* Symmetrical 2x5 Creator Grid */}
      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-zinc-800/70 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {filteredAccounts.map((acc) => (
            <button
              key={acc.username}
              type="button"
              onClick={() => onSelectAccount(acc.username)}
              className="group text-left px-3 py-2 rounded-lg bg-slate-50/70 hover:bg-slate-100 dark:bg-zinc-950/60 dark:hover:bg-zinc-800/80 border border-slate-200/70 dark:border-zinc-800/80 hover:border-slate-300 dark:hover:border-zinc-700 transition-colors cursor-pointer min-w-0"
              title={`View @${acc.username}`}
            >
              <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100 truncate">
                {acc.name}
              </div>
              <div className="flex items-center justify-between gap-1.5 mt-0.5 text-[11px] text-slate-500 dark:text-zinc-400">
                <span className="truncate">@{acc.username}</span>
                {acc.badge && (
                  <span className="text-[10px] font-medium text-slate-400 dark:text-zinc-500 shrink-0 tabular-nums">
                    {acc.badge}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
