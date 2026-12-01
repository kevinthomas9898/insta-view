import type { Metadata } from 'next';
import { InstaViewer } from '@/components/InstaViewer';
import { getSiteUrl } from '@/lib/utils/site';

const baseUrl = getSiteUrl();

export const metadata: Metadata = {
  title: 'InstaView vs Mollygram Alternative — Clean Anonymous Viewer',
  description:
    'Looking for a clean Mollygram alternative? Browse Instagram stories, highlights, reels & DPs in HD without popunder redirects or login.',
  keywords: [
    'mollygram',
    'mollygram alternative',
    'mollygram not working',
    'mollygram story viewer',
    'instaview vs mollygram',
  ],
  alternates: { canonical: '/instaview-vs-mollygram' },
  openGraph: {
    title: 'InstaView vs Mollygram Alternative | InstaView',
    description:
      'Clean Mollygram alternative for anonymous stories, highlight grids, reels audio, and 1080p DP downloads.',
    url: `${baseUrl}/instaview-vs-mollygram`,
  },
};

export default function MollygramComparisonPage() {
  return (
    <InstaViewer
      initialTab="stories"
      guideKey="vsMollygram"
      heroBadge="Verified Clean Mollygram Alternative"
      heroTitle="InstaView vs Mollygram — "
      heroHighlight="Zero Popups & Instant Playback"
      heroDescription="Tired of Mollygram redirects or slow highlight buffering? View public stories, highlights, reels, and HD profile pictures cleanly in your browser."
      searchPlaceholder="Enter username to browse like Mollygram..."
    />
  );
}
