import type { Metadata } from 'next';
import { InstaViewer } from '@/components/InstaViewer';
import { buildFeatureAlternates } from '@/lib/seo/alternates';

export const metadata: Metadata = {
  title: 'IG Story Saver — Download 24h Stories in HD',
  description:
    'Save 24-hour Instagram stories & highlight albums anonymously in 1080p HD MP4/JPG. Free online Story Saver—no login, no app, zero trace.',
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
    title: 'IG Story Saver — Download 24h Stories in HD | InstaView',
    description:
      'Save 24-hour Instagram stories & highlights anonymously in 1080p HD—no login, no app.',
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
