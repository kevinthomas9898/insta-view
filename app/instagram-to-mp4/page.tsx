import type { Metadata } from 'next';
import { InstaViewer } from '@/components/InstaViewer';
import { buildFeatureAlternates } from '@/lib/seo/alternates';

export const metadata: Metadata = {
  title: 'Instagram to MP4 Converter (1080p HD, Free)',
  description:
    'Convert and download Instagram Reels, Stories, and Videos to original high-bitrate MP4 with clear audio. 100% free, fast, anonymous, and no login required.',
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
    title: 'Instagram to MP4 Converter (1080p HD, Free) | InstaView',
    description:
      'Convert and download Instagram Reels, Stories, and Videos to high-bitrate MP4 with audio. 100% free and anonymous.',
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
