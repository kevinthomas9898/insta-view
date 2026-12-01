import type { Metadata } from 'next';
import { InstaViewer } from '@/components/InstaViewer';
import { buildFeatureAlternates } from '@/lib/seo/alternates';

export const metadata: Metadata = {
  title: 'Anonymous IG Story Viewer — Watch Free Without Login',
  description:
    'Watch active 24-hour Instagram stories anonymously without appearing in the seen list. Free IG story viewer & downloader for iPhone, Android, and PC—no login.',
  alternates: buildFeatureAlternates('/stories'),
  openGraph: {
    title: 'Anonymous IG Story Viewer — Watch Free Without Login | InstaView',
    description:
      'Watch active 24-hour Instagram stories anonymously without appearing in the seen list. Free IG story viewer & downloader—no login.',
    url: 'https://ig-storyviewer.vercel.app/stories',
  },
};

export default function StoriesPage() {
  return (
    <InstaViewer
      initialTab="stories"
      guideKey="stories"
      heroBadge="Stealth IG Story Viewer & Archiver"
      heroTitle="Anonymous IG Story Viewer — "
      heroHighlight="Without Leaving a Trace"
      heroDescription="Stream public 24-hour Instagram stories in crisp HD without appearing on their viewer list. Save story photos and MP4 videos before they expire."
      searchPlaceholder="Enter username to view active stories..."
    />
  );
}
