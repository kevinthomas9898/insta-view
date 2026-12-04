import type { Metadata } from 'next';
import { InstaViewer } from '@/components/InstaViewer';
import { buildFeatureAlternates } from '@/lib/seo/alternates';

export const metadata: Metadata = {
  title: 'IG Reels Viewer & Downloader — 1080p MP4',
  description:
    'Watch & download Instagram Reels anonymously in 1080p MP4 with full audio and zero watermarks. Free browser Reels saver—no account or login.',
  alternates: buildFeatureAlternates('/reels'),
  openGraph: {
    title: 'IG Reels Viewer & Downloader — 1080p MP4 | InstaView',
    description:
      'Watch & download Instagram Reels anonymously in 1080p MP4 with full audio and zero watermarks.',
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
