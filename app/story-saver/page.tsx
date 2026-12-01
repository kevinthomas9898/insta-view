import type { Metadata } from 'next';
import { InstaViewer } from '@/components/InstaViewer';
import { buildFeatureAlternates } from '@/lib/seo/alternates';

export const metadata: Metadata = {
  title: 'Free Instagram Story Saver — Download 24h Stories & Highlights',
  description:
    'Save and download Instagram stories anonymously with Story Saver by InstaView. Keep active 24-hour stories and highlights in original HD with no login.',
  keywords: [
    'story saver',
    'instagram story saver',
    'story saver online',
    'save ig stories',
    'story downloader',
    'story saver for instagram',
    'download instagram stories',
    'ig story saver',
  ],
  alternates: buildFeatureAlternates('/story-saver'),
  openGraph: {
    title: 'Free Instagram Story Saver — Download 24h Stories & Highlights | InstaView',
    description:
      'Save and download Instagram stories anonymously. Watch active 24-hour stories and highlights without an account.',
    url: 'https://ig-storyviewer.vercel.app/story-saver',
  },
};

export default function StorySaverPage() {
  return (
    <InstaViewer
      initialTab="stories"
      guideKey="storySaver"
      heroBadge="Free Anonymous Instagram Story Saver"
      heroTitle="Story Saver — Save Instagram Stories "
      heroHighlight="100% Anonymously"
      heroDescription="Save active 24-hour stories, photo updates, and permanent highlight reels in full original resolution without leaving a trace. No account, login, or software required."
      searchPlaceholder="Enter username to view and save stories anonymously..."
    />
  );
}
