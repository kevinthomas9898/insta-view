import type { Metadata } from 'next';
import { InstaViewer } from '@/components/InstaViewer';
import { getSiteUrl } from '@/lib/utils/site';

const baseUrl = getSiteUrl();

export const metadata: Metadata = {
  title: 'InstaView vs FastDL Alternative — Username Search + URL Downloader',
  description:
    'Want more than a FastDL link box? Paste direct Reel/Post URLs OR search any @username to browse Stories, Highlights & Reels anonymously.',
  keywords: [
    'fastdl',
    'fastdl alternative',
    'fastdl instagram',
    'fastdl not working',
    'instaview vs fastdl',
  ],
  alternates: { canonical: '/instaview-vs-fastdl' },
  openGraph: {
    title: 'InstaView vs FastDL Alternative | InstaView',
    description:
      'Full FastDL alternative supporting both direct /reel/ URL downloads and complete anonymous @username browsing.',
    url: `${baseUrl}/instaview-vs-fastdl`,
  },
};

export default function FastDLComparisonPage() {
  return (
    <InstaViewer
      initialTab="reels"
      guideKey="vsFastdl"
      heroBadge="Verified FastDL Alternative"
      heroTitle="InstaView vs FastDL — "
      heroHighlight="Link Downloader + Full Profile Viewer"
      heroDescription="Paste any Instagram link just like FastDL—or simply type an @username to watch Stories, Highlights, and Reels without copying URLs first."
      searchPlaceholder="Paste Reel link or enter any @username..."
    />
  );
}
