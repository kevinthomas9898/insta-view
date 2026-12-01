'use client';

import React, { useMemo, useState } from 'react';
import { Copy, Check, Type, Sparkles, RotateCcw } from 'lucide-react';

interface FontStyle {
  id: string;
  label: string;
  category: 'clean' | 'script' | 'fancy';
  transform: (text: string) => string;
}

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';

function mapAlphabet(
  input: string,
  upperMap: string | string[],
  lowerMap: string | string[],
  digitMap?: string | string[]
): string {
  const uArr = Array.isArray(upperMap) ? upperMap : Array.from(upperMap);
  const lArr = Array.isArray(lowerMap) ? lowerMap : Array.from(lowerMap);
  const dArr = digitMap ? (Array.isArray(digitMap) ? digitMap : Array.from(digitMap)) : null;

  return Array.from(input)
    .map((ch) => {
      const ui = UPPER.indexOf(ch);
      if (ui !== -1 && uArr[ui]) return uArr[ui];
      const li = LOWER.indexOf(ch);
      if (li !== -1 && lArr[li]) return lArr[li];
      if (dArr) {
        const di = DIGITS.indexOf(ch);
        if (di !== -1 && dArr[di]) return dArr[di];
      }
      return ch;
    })
    .join('');
}

function combineMarks(input: string, mark: string): string {
  return Array.from(input)
    .map((ch) => (ch.trim() ? `${ch}${mark}` : ch))
    .join('');
}

const FONT_STYLES: FontStyle[] = [
  {
    id: 'bold-sans',
    label: 'Bold Sans (Instagram Classic)',
    category: 'clean',
    transform: (t) =>
      mapAlphabet(
        t,
        '𝗔𝗕𝗖𝗗𝗘𝗙𝗚𝗛𝗜𝗝𝗞𝗟𝗠𝗡𝗢𝗣𝗤𝗥𝗦𝗧𝗨𝗩𝗪𝗫𝗬𝗭',
        '𝗮𝗯𝗰𝗱𝗲𝗳𝗴𝗵𝗶𝗷𝗸𝗹𝗺𝗻𝗼𝗽𝗾𝗿𝘀𝘁𝘂𝘃𝘄𝘅𝘆𝘇',
        '𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵'
      ),
  },
  {
    id: 'bold-serif',
    label: 'Bold Serif',
    category: 'clean',
    transform: (t) =>
      mapAlphabet(
        t,
        '𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙',
        '𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳',
        '𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗'
      ),
  },
  {
    id: 'italic-sans',
    label: 'Italic Sans',
    category: 'clean',
    transform: (t) =>
      mapAlphabet(
        t,
        '𝘈𝘉𝘊𝘋𝘌𝘍𝘎𝘏𝘐𝘑𝘒𝘓𝘔𝘕𝘖𝘗𝘘𝘙𝘚𝘛𝘜𝘝𝘞𝘟𝘠𝘡',
        '𝘢𝘣𝘤𝘥𝘦𝘧𝘨𝘩𝘪𝘫𝘬𝘭𝘮𝘯𝘰𝘱𝘲𝘳𝘴𝘵𝘶𝘷𝘸𝘹𝘺𝘻'
      ),
  },
  {
    id: 'bold-italic-sans',
    label: 'Bold Italic Sans',
    category: 'clean',
    transform: (t) =>
      mapAlphabet(
        t,
        '𝘼𝘽𝘾𝘿𝙀𝙁𝙂𝙃𝙄𝙅𝙆𝙇𝙈𝙉𝙊𝙋𝙌𝙍𝙎𝙏𝙐𝙑𝙒𝙓𝙔𝙕',
        '𝙖𝙗𝙘𝙙𝙚𝙛𝙜𝙝𝙞𝙟𝙠𝙡𝙢𝙣𝙤𝙥𝙦𝙧𝙨𝙩𝙪𝙫𝙬𝙭𝙮𝙯'
      ),
  },
  {
    id: 'small-caps',
    label: 'Small Caps (Bio Aesthetic)',
    category: 'clean',
    transform: (t) =>
      mapAlphabet(
        t,
        'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'
      ),
  },
  {
    id: 'monospace',
    label: 'Monospace Typewriter',
    category: 'clean',
    transform: (t) =>
      mapAlphabet(
        t,
        '𝙰𝙱𝙲𝙳𝙴𝙵𝙶𝙷𝙸𝙹𝙺𝙻𝙼𝙽𝙾𝙿𝚀𝚁𝚂𝚃𝚄𝚅𝚆𝕏𝚈𝚉',
        '𝚊𝚋𝚌𝚍𝚎𝚏𝚐𝚑𝚒𝚓𝚔𝚕𝚖𝚗𝚘𝚙𝚚𝚛𝚜𝚝𝚞𝚟𝚠𝚡𝚢𝚣',
        '𝟶𝟷𝟸𝟹𝟺𝟻𝟼𝟽𝟾𝟿'
      ),
  },
  {
    id: 'bold-script',
    label: 'Bold Cursive Script',
    category: 'script',
    transform: (t) =>
      mapAlphabet(
        t,
        '𝓐𝓑𝓒𝓓𝓔𝓕𝓖𝓗𝓘𝓙𝓚𝓛𝓜𝓝𝓞𝓟𝓠𝓡𝓢𝓣𝓤𝓥𝓦𝓧𝓨𝓩',
        '𝓪𝓫𝓬𝓭𝓮𝓯𝓰𝓱𝓲𝓳𝓴𝓵𝓶𝓷𝓸𝓹𝓺𝓻𝓼𝓽𝓾𝓿𝔀𝔁𝔂𝔃'
      ),
  },
  {
    id: 'cursive-script',
    label: 'Soft Cursive Script',
    category: 'script',
    transform: (t) =>
      mapAlphabet(
        t,
        ['𝒜', 'ℬ', '𝒞', '𝒟', 'ℰ', 'ℱ', '𝒢', 'ℋ', 'ℐ', '𝒥', '𝒦', 'ℒ', 'ℳ', '𝒩', '𝒪', '𝒫', '𝒬', 'ℛ', '𝒮', '𝒯', '𝒰', '𝒱', '𝒲', '𝒳', '𝒴', '𝒵'],
        ['𝒶', '𝒷', '𝒸', '𝒹', 'ℯ', '𝒻', 'ℊ', '𝒽', '𝒾', '𝒿', '𝓀', '𝓁', '𝓂', '𝓃', 'ℴ', '𝓅', '𝓆', '𝓇', '𝓈', '𝓉', '𝓊', '𝓋', '𝓌', '𝓍', '𝓎', '𝓏']
      ),
  },
  {
    id: 'double-struck',
    label: 'Double-Struck Outline',
    category: 'script',
    transform: (t) =>
      mapAlphabet(
        t,
        ['𝔸', '𝔹', 'ℂ', '𝔻', '𝔼', '𝔽', '𝔾', 'ℍ', '𝕀', '𝕁', '𝕂', '𝕃', '𝕄', 'ℕ', '𝕆', 'ℙ', 'ℚ', 'ℝ', '𝕊', '𝕋', '𝕌', '𝕍', '𝕎', '𝕏', '𝕐', 'ℤ'],
        '𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫',
        '𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡'
      ),
  },
  {
    id: 'bold-fraktur',
    label: 'Bold Gothic Fraktur',
    category: 'script',
    transform: (t) =>
      mapAlphabet(
        t,
        '𝕬𝕭𝕮𝕯𝕰𝕱𝕲𝕳𝕴𝕵𝕶𝕷𝕸𝕹𝕺𝕻𝕼𝕽𝕾𝕿𝖀𝖁𝖂𝖃𝖄𝖅',
        '𝖆𝖇𝖈𝖉𝖊𝖋𝖌𝖍𝖎𝖏𝖐𝖑𝖒𝖓𝖔𝖕𝖖𝖗𝖘𝖙𝖚𝖛𝖜𝖝𝖞𝖟'
      ),
  },
  {
    id: 'circled',
    label: 'Circled Bubbles',
    category: 'fancy',
    transform: (t) =>
      mapAlphabet(
        t,
        'ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏ',
        'ⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ',
        '⓪①②③④⑤⑥⑦⑧⑨'
      ),
  },
  {
    id: 'filled-bubbles',
    label: 'Dark Filled Circles',
    category: 'fancy',
    transform: (t) =>
      mapAlphabet(
        t,
        '🅐🅑🅒🅓🅔🅕🅖🅗🅘🅙🅚🅛🅜🅝🅞🅟🅠🅡🅢🅣🅤🅥🅦🅧🅨🅩',
        '🅐🅑🅒🅓🅔🅕🅖🅗🅘🅙🅚🅛🅜🅝🅞🅟🅠🅡🅢🅣🅤🅥🅦🅧🅨🅩'
      ),
  },
  {
    id: 'squared',
    label: 'Square Boxes',
    category: 'fancy',
    transform: (t) =>
      mapAlphabet(
        t,
        '🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉',
        '🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉'
      ),
  },
  {
    id: 'fullwidth',
    label: 'Vaporwave Fullwidth',
    category: 'fancy',
    transform: (t) =>
      mapAlphabet(
        t,
        'ＡＢＣＤＥＦＧＨＩＪＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺ',
        'ａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ',
        '０１２３４５６７８９'
      ),
  },
  {
    id: 'underline',
    label: 'Underlined Accent',
    category: 'fancy',
    transform: (t) => combineMarks(t, '\u0332'),
  },
  {
    id: 'strikethrough',
    label: 'Strikethrough',
    category: 'fancy',
    transform: (t) => combineMarks(t, '\u0336'),
  },
];

export function IgFontGenerator() {
  const [input, setInput] = useState('Creator • Storyteller • 2026');
  const [bioInput, setBioInput] = useState('Travel & Visuals\nNew Reel Every Friday\nDM for Collabs');
  const [filter, setFilter] = useState<'all' | 'clean' | 'script' | 'fancy'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleStyles = useMemo(() => {
    const sample = input.trim() || 'InstaView Fonts';
    return FONT_STYLES.filter((s) => filter === 'all' || s.category === filter).map((s) => ({
      ...s,
      output: s.transform(sample),
    }));
  }, [input, filter]);

  const spacedBio = useMemo(() => {
    // Replace empty lines with invisible Braille Pattern Blank (U+2800) so IG preserves line breaks
    return bioInput
      .split('\n')
      .map((line) => (line.trim() === '' ? '\u2800' : line.trimEnd()))
      .join('\n\u2800\n');
  }, [bioInput]);

  const copyText = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="text-center max-w-3xl mx-auto space-y-2.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-pink-600 dark:text-pink-400 font-semibold shadow-2xs">
          <Type className="w-3.5 h-3.5" />
          <span>100% Free Unicode Generator — Works in Bio, Captions &amp; Comments</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white">
          Instagram{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500">
            Font &amp; Bio Generator
          </span>
        </h1>
        <p className="text-sm text-slate-600 dark:text-zinc-400">
          Convert plain text into stylish Unicode fonts that copy cleanly into Instagram bios, Story overlays, Reel captions, and highlight names.
        </p>
      </div>

      {/* Input Card */}
      <div className="bg-white dark:bg-zinc-900/70 border border-slate-200 dark:border-zinc-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="font-input" className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            Enter Text for Bio, Name or Caption
          </label>
          <div className="flex items-center gap-3 text-xs">
            <span
              className={`font-mono font-semibold ${
                input.length > 150 ? 'text-amber-500' : 'text-slate-500 dark:text-zinc-400'
              }`}
            >
              {input.length} / 150 IG Bio Limit
            </span>
            {input && (
              <button
                type="button"
                onClick={() => setInput('')}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 dark:hover:text-zinc-100 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        <input
          id="font-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your name, Instagram bio, or highlight title..."
          className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-base text-slate-900 dark:text-white focus:outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20"
        />

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'All Fonts' },
              { id: 'clean', label: 'Serif, Sans & Caps' },
              { id: 'script', label: 'Cursive & Gothic' },
              { id: 'fancy', label: 'Bubbles & Accents' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                filter === tab.id
                  ? 'bg-gradient-to-r from-pink-600 to-rose-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Font Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {visibleStyles.map((item) => {
          const isCopied = copiedId === item.id;
          return (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 hover:border-pink-500/40 transition-colors"
            >
              <div className="min-w-0 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                  {item.label}
                </p>
                <p className="text-base sm:text-lg text-slate-900 dark:text-zinc-100 break-words select-all">
                  {item.output}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyText(item.id, item.output)}
                className={`shrink-0 px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  isCopied
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                    : 'bg-slate-100 hover:bg-pink-500 hover:text-white dark:bg-zinc-800 dark:hover:bg-pink-600 text-slate-700 dark:text-zinc-200'
                }`}
              >
                {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{isCopied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Bio Invisible Line-Break Formatter */}
      <div className="bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-pink-500" />
              <span>Clean Bio &amp; Caption Line-Break Maker</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              Instagram strips normal empty lines in captions and bios. This automatically inserts clean invisible spacers between lines.
            </p>
          </div>
          <button
            type="button"
            onClick={() => copyText('bio-spacer', spacedBio)}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-95"
          >
            {copiedId === 'bio-spacer' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedId === 'bio-spacer' ? 'Copied Formatted Bio!' : 'Copy With Clean Breaks'}</span>
          </button>
        </div>

        <textarea
          rows={4}
          value={bioInput}
          onChange={(e) => setBioInput(e.target.value)}
          placeholder="Type each line on a new row..."
          className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-pink-500"
        />
      </div>
    </div>
  );
}
