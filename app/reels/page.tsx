import type { Metadata } from 'next';
import { InstaViewer } from '@/components/InstaViewer';
import { buildFeatureAlternates } from '@/lib/seo/alternates';

export const metadata: Metadata = {
  title: 'Anonymous Instagram Reels Viewer & Downloader in HD',
  description:
    'Watch and download Instagram reels in full audio and 1080p MP4 quality anonymously without watermarks. No login or app installation required.',
  alternates: buildFeatureAlternates('/reels'),
  openGraph: {
    title: 'Anonymous Instagram Reels Viewer & Downloader in HD | InstaView',
    description:
      'Watch and download Instagram reels in full audio and 1080p MP4 quality anonymously without watermarks.',
    url: 'https://ig-storyviewer.vercel.app/reels',
  },
};

export default function ReelsPage() {
  return (
    <InstaViewer
      initialTab="reels"
      guideKey="reels"
      heroBadge="High-Bitrate MP4 Video Downloader"
      heroTitle="Watch & Download "
      heroHighlight="Instagram Reels Anonymously"
      heroDescription="Stream public Instagram reels in crisp HD with full audio track playback. Save original high-bitrate MP4 videos without watermarks to your phone or PC."
      searchPlaceholder="Enter username or reel link to view and download..."
    />
  );
}
