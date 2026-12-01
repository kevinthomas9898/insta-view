import type { Metadata } from 'next';
import { InstaViewer } from '@/components/InstaViewer';
import { getSiteUrl } from '@/lib/utils/site';

const baseUrl = getSiteUrl();

export const metadata: Metadata = {
  title: 'InstaView vs StoriesDown Alternative — Stories, Highlights & Reels',
  description:
    'Looking for StoriesDown? InstaView works for active stories, archived Highlight albums, 1080p Reels, and bulk carousel downloads with zero login.',
  keywords: [
    'storiesdown',
    'storiesdown alternative',
    'storiesdown not working',
    'stories down viewer',
    'instaview vs storiesdown',
  ],
  alternates: { canonical: '/instaview-vs-storiesdown' },
  openGraph: {
    title: 'InstaView vs StoriesDown Alternative | InstaView',
    description:
      'Modern StoriesDown replacement supporting 24h stories, Highlights grids, 1080p Reels MP4, and carousel ZIP exports.',
    url: `${baseUrl}/instaview-vs-storiesdown`,
  },
};

export default function StoriesDownComparisonPage() {
  return (
    <InstaViewer
      initialTab="stories"
      guideKey="vsStoriesdown"
      heroBadge="Verified StoriesDown Alternative"
      heroTitle="InstaView vs StoriesDown — "
      heroHighlight="Stories + Highlights + Reels HD"
      heroDescription="Go beyond basic 24-hour clips. Browse archived Highlights in a fast thumbnail grid, save bulk carousel ZIPs, and export Reels in original MP4."
      searchPlaceholder="Enter username to watch stories like StoriesDown..."
    />
  );
}
