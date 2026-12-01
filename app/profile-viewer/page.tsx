import type { Metadata } from 'next';
import { InstaViewer } from '@/components/InstaViewer';
import { buildFeatureAlternates } from '@/lib/seo/alternates';

export const metadata: Metadata = {
  title: 'Anonymous IG Profile & Private DP Viewer (1080p HD)',
  description:
    'Inspect any public Instagram profile bio & follower stats anonymously—or view and download full-size 1080p HD profile pictures (DP) even for private accounts.',
  keywords: [
    'anonymous instagram profile viewer',
    'ig story viewer private account',
    'instagram profile viewer',
    'private account dp viewer',
    'view instagram profile without account',
    'download full size ig profile picture',
  ],
  alternates: buildFeatureAlternates('/profile-viewer'),
  openGraph: {
    title: 'Anonymous IG Profile & Private DP Viewer (1080p HD) | InstaView',
    description:
      'Inspect any public Instagram profile bio & stats anonymously—or view & download full-size 1080p HD profile pictures (DP) even for private accounts.',
    url: 'https://ig-storyviewer.vercel.app/profile-viewer',
  },
};

export default function ProfileViewerPage() {
  return (
    <InstaViewer
      initialTab="stories"
      guideKey="profileViewer"
      heroBadge="Stealth Profile & Full-Size DP Inspector"
      heroTitle="Anonymous Instagram "
      heroHighlight="Profile & DP Viewer"
      heroDescription="Check public bios, follower metrics, stories, and highlights privately—plus view and download uncompressed 1080p profile pictures (DP) for both public and private accounts."
      searchPlaceholder="Enter username or instagram.com/profile link..."
    />
  );
}
