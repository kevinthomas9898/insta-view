import type { Metadata } from 'next';
import { InstaViewer } from '@/components/InstaViewer';
import { getSiteUrl } from '@/lib/utils/site';

const baseUrl = getSiteUrl();

export const metadata: Metadata = {
  title: 'InstaView vs Inflact Free Alternative — No Signup or Limits',
  description:
    'Need a free Inflact story viewer alternative? Watch Instagram stories, highlights & reels anonymously with zero signup, billing, or search caps.',
  keywords: [
    'inflact alternative',
    'inflact free alternative',
    'inflact story viewer',
    'instaview vs inflact',
    'free instagram story viewer without limits',
  ],
  alternates: { canonical: '/instaview-vs-inflact' },
  openGraph: {
    title: 'InstaView vs Inflact Free Alternative | InstaView',
    description:
      '100% free Inflact alternative for anonymous Instagram stories, highlights grids, 1080p Reels, and private browser Watchlist.',
    url: `${baseUrl}/instaview-vs-inflact`,
  },
};

export default function InflactComparisonPage() {
  return (
    <InstaViewer
      initialTab="stories"
      guideKey="vsInflact"
      heroBadge="100% Free Inflact Alternative"
      heroTitle="InstaView vs Inflact — "
      heroHighlight="Free Forever, Zero Signup Wall"
      heroDescription="Skip subscription limits and logins. Watch public stories, highlights, posts, and reels anonymously alongside AI subtitles and local vault storage."
      searchPlaceholder="Enter username to view freely without limits..."
    />
  );
}
