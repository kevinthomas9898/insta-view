import type { Metadata } from 'next';
import { InstaViewer } from '@/components/InstaViewer';
import { buildFeatureAlternates } from '@/lib/seo/alternates';

export const metadata: Metadata = {
  title: 'Instagram to MP4 Converter — Free 1080p HD',
  description:
    'Convert Instagram Reels, Stories & videos to 1080p HD MP4 with full audio. Fast, free, anonymous browser downloader—no watermark or login.',
  keywords: [
    'instagram to mp4',
    'convert instagram to mp4',
    'instagram to mp4 converter',
    'download instagram reels mp4',
    'instagram video to mp4',
    'ig to mp4',
    'save instagram video mp4 1080p',
    'instagram story to mp4',
  ],
  alternates: buildFeatureAlternates('/instagram-to-mp4'),
  openGraph: {
    title: 'Instagram to MP4 Converter — Free 1080p HD | InstaView',
    description:
      'Convert Instagram Reels, Stories & videos to 1080p HD MP4 with full audio—free and anonymous.',
    url: 'https://ig-storyviewer.vercel.app/instagram-to-mp4',
  },
};

export default function InstagramToMp4Page() {
  return (
    <InstaViewer
      initialTab="reels"
      guideKey="instagramToMp4"
      heroBadge="Direct 1080p / 4K MP4 Video Converter"
      heroTitle="Convert Instagram to "
      heroHighlight="MP4 in Original HD"
      heroDescription="Extract and download Instagram Reels, Stories, and video posts directly to original high-bitrate MP4 files with clear audio. Free and completely anonymous."
      searchPlaceholder="Enter username or paste Instagram link to convert to MP4..."
    />
  );
}
