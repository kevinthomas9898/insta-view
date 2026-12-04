import type { Metadata } from 'next';
import { InstaViewer } from '@/components/InstaViewer';
import { buildFeatureAlternates } from '@/lib/seo/alternates';

export const metadata: Metadata = {
  title: 'IG Story Viewer Highlights — Free 1080p HD',
  description:
    'Watch & download Instagram Story Highlights 100% anonymously in 1080p HD. Free highlight album & MP4 saver—no login, no watermark, instant playback.',
  keywords: [
    'ig story viewer highlights',
    'ig story highlight viewer',
    'instagram highlights viewer',
    'view instagram highlights anonymously',
    'instagram highlight downloader',
    'insta highlight viewer free',
  ],
  alternates: buildFeatureAlternates('/highlights'),
  openGraph: {
    title: 'IG Story Viewer Highlights — Free 1080p HD | InstaView',
    description:
      'Watch & download Instagram Story Highlights 100% anonymously in 1080p HD—no login, no watermark.',
    url: 'https://ig-storyviewer.vercel.app/highlights',
  },
};

export default function HighlightsPage() {
  return (
    <InstaViewer
      initialTab="highlights"
      guideKey="highlights"
      heroBadge="Anonymous IG Story Highlights Archive"
      heroTitle="IG Story Highlights Viewer "
      heroHighlight="& HD Downloader"
      heroDescription="Browse permanent Instagram highlight albums and download story slides in original resolution anonymously beyond the 24-hour limit—no account needed."
      searchPlaceholder="Enter username to view story highlights..."
    />
  );
}
