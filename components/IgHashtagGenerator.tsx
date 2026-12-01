'use client';

import React, { useMemo, useState } from 'react';
import { Hash, Copy, Check, Plus, X } from 'lucide-react';

interface NichePack {
  id: string;
  label: string;
  tags: string[];
}

const NICHE_PACKS: NichePack[] = [
  {
    id: 'reels',
    label: 'Reels & Viral',
    tags: [
      'reels', 'reelsinstagram', 'instareels', 'reelsvideo', 'trendingreels',
      'explorepage', 'viralreels', 'reelitfeelit', 'reelsindia', 'creators',
      'contentcreator', 'dailyreels', 'shortformvideo', 'fyp', 'instadaily',
    ],
  },
  {
    id: 'photography',
    label: 'Photography',
    tags: [
      'photography', 'photooftheday', 'portraitphotography', 'streetphotography', 'visualsoflife',
      'moodygrams', 'shotoniphone', 'lightroom', 'aestheticshots', 'lensculture',
      'depthobsessed', 'ig_color', 'artofvisuals', 'creativeoptic', 'photographylovers',
    ],
  },
  {
    id: 'travel',
    label: 'Travel',
    tags: [
      'travel', 'wanderlust', 'travelphotography', 'exploremore', 'travelgram',
      'passionpassport', 'solotravel', 'bucketlist', 'roamtheplanet', 'scenicviews',
      'hiddenplaces', 'weekendgetaway', 'traveldiaries', 'beautifuldestinations', 'vacayvibes',
    ],
  },
  {
    id: 'fitness',
    label: 'Fitness',
    tags: [
      'fitness', 'workout', 'gymmotivation', 'fitlife', 'strengthtraining',
      'fitnessjourney', 'healthylifestyle', 'bodybuilding', 'cardio', 'trainingday',
      'homeworkout', 'mobility', 'wellness', 'gymlife', 'progressnotperfection',
    ],
  },
  {
    id: 'fashion',
    label: 'Fashion & OOTD',
    tags: [
      'ootd', 'fashionstyle', 'streetwear', 'minimalstyle', 'outfitinspo',
      'styleblogger', 'lookbook', 'wardrobeessentials', 'fashiondaily', 'chicstyle',
      'vintagefashion', 'mensfashion', 'womensfashion', 'styleguide', 'fitcheck',
    ],
  },
  {
    id: 'food',
    label: 'Food & Recipes',
    tags: [
      'foodie', 'instafood', 'homecooking', 'easyrecipes', 'foodphotography',
      'comfortfood', 'healthyrecipes', 'foodlover', 'streetfood', 'mealprep',
      'desserttime', 'quickmeals', 'chefmode', 'foodreels', 'yummy',
    ],
  },
  {
    id: 'music',
    label: 'Music & Audio',
    tags: [
      'music', 'newmusic', 'musician', 'indiemusic', 'musicproducer',
      'acoustic', 'covermusic', 'studioflow', 'playlist', 'soundtrack',
      'beats', 'liveperformance', 'songwriting', 'singer', 'trendingaudio',
    ],
  },
  {
    id: 'tech',
    label: 'Tech & AI',
    tags: [
      'tech', 'aitools', 'productivity', 'webdesign', 'coding',
      'buildinpublic', 'startuplife', 'minimalsetup', 'desksetup', 'uiux',
      'softwaredeveloper', 'techreels', 'futuretech', 'gadgets', 'creatorsetup',
    ],
  },
];

export function IgHashtagGenerator() {
  const [keyword, setKeyword] = useState('');
  const [activeNiche, setActiveNiche] = useState<string>('reels');
  const [selectedTags, setSelectedTags] = useState<string[]>(NICHE_PACKS[0].tags.slice(0, 12));
  const [copied, setCopied] = useState(false);

  const suggestedTags = useMemo(() => {
    const basePack = NICHE_PACKS.find((p) => p.id === activeNiche) || NICHE_PACKS[0];
    const clean = keyword.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!clean) return basePack.tags;

    const custom = [
      clean,
      `${clean}life`,
      `${clean}daily`,
      `${clean}reels`,
      `${clean}lover`,
      `${clean}vibes`,
      `${clean}community`,
      `${clean}gram`,
      `explore${clean}`,
      `${clean}2026`,
    ];
    return Array.from(new Set([...custom, ...basePack.tags]));
  }, [activeNiche, keyword]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => {
      if (prev.includes(tag)) return prev.filter((t) => t !== tag);
      if (prev.length >= 30) return prev;
      return [...prev, tag];
    });
  };

  const selectNiche = (nicheId: string) => {
    setActiveNiche(nicheId);
    const found = NICHE_PACKS.find((p) => p.id === nicheId);
    if (found) {
      setSelectedTags(found.tags.slice(0, 12));
    }
  };

  const formattedOutput = useMemo(() => {
    return selectedTags.map((t) => `#${t}`).join(' ');
  }, [selectedTags]);

  const handleCopy = async () => {
    if (!formattedOutput) return;
    try {
      await navigator.clipboard.writeText(formattedOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center max-w-3xl mx-auto space-y-2.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-pink-600 dark:text-pink-400 font-semibold shadow-2xs">
          <Hash className="w-3.5 h-3.5" />
          <span>Up to 30 Clean Instagram Hashtags — Instant Selection</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white">
          Instagram{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500">
            Hashtag Generator
          </span>
        </h1>
        <p className="text-sm text-slate-600 dark:text-zinc-400">
          Pick a niche or enter your topic keyword to assemble balanced hashtag sets for Reels, Photos, and Carousels without hitting spam tags.
        </p>
      </div>

      {/* Controls */}
      <div className="bg-white dark:bg-zinc-900/70 border border-slate-200 dark:border-zinc-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Optional topic keyword (e.g. coffee, mumbai, portrait, sneaker)..."
          className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm sm:text-base text-slate-900 dark:text-white focus:outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20"
        />

        <div className="flex flex-wrap gap-2">
          {NICHE_PACKS.map((niche) => (
            <button
              key={niche.id}
              type="button"
              onClick={() => selectNiche(niche.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeNiche === niche.id
                  ? 'bg-gradient-to-r from-pink-600 to-rose-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700'
              }`}
            >
              {niche.label}
            </button>
          ))}
        </div>

        {/* Clickable Hashtag Chips */}
        <div className="pt-2 border-t border-slate-200/70 dark:border-zinc-800/70 space-y-2">
          <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
            Tap tags to add or remove from your copy box:
          </p>
          <div className="flex flex-wrap gap-2">
            {suggestedTags.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-pink-500/15 border-pink-500/40 text-pink-600 dark:text-pink-300'
                      : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-slate-300'
                  }`}
                >
                  <span>#{tag}</span>
                  {active ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Output Box */}
      <div className="bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            Selected Hashtags ({selectedTags.length} / 30)
          </span>
          <div className="flex items-center gap-2">
            {selectedTags.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedTags([])}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-zinc-200 cursor-pointer"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={handleCopy}
              disabled={selectedTags.length === 0}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied Hashtags!' : 'Copy Hashtags'}</span>
            </button>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm text-slate-700 dark:text-zinc-200 font-mono leading-relaxed min-h-[72px] select-all break-words">
          {formattedOutput || 'Select tags above to build your hashtag group...'}
        </div>
      </div>
    </div>
  );
}
