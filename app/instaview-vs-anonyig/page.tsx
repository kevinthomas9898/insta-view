import type { Metadata } from 'next';
import { InstaViewer } from '@/components/InstaViewer';
import { getSiteUrl } from '@/lib/utils/site';

const baseUrl = getSiteUrl();

export const metadata: Metadata = {
  title: 'InstaView vs AnonyIG Alternative — Fast Story & Highlight Grid',
  description:
    'Looking for an AnonyIG alternative? Watch Instagram stories, preview full Highlight slides in a fast grid, and download 1080p Reels anonymously with InstaView.',
  keywords: [
    'anonyig',
    'anonyig alternative',
    'anonyig not working',
    'anony ig viewer',
    'instaview vs anonyig',
    'anonyig down',
  ],
  alternates: { canonical: '/instaview-vs-anonyig' },
  openGraph: {
    title: 'InstaView vs AnonyIG Alternative | InstaView',
    description:
      'Reliable AnonyIG alternative with full Highlight thumbnail grids, 1080p Reels, and AI transcripts—no login required.',
    url: `${baseUrl}/instaview-vs-anonyig`,
  },
};

export default function AnonyIGComparisonPage() {
  return (
    <InstaViewer
      initialTab="highlights"
      guideKey="vsAnonyig"
      heroBadge="The #1 Verified AnonyIG Alternative"
      heroTitle="InstaView vs AnonyIG — "
      heroHighlight="Faster Highlights Grid & Backup Nodes"
      heroDescription="AnonyIG hitting rate limits or making you click 50 slides one by one? InstaView loads Highlight albums in a fast grid with zero login or viewer trace."
      searchPlaceholder="Enter username to watch anonymously like AnonyIG..."
    />
  );
}
