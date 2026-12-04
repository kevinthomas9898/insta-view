import type { Metadata } from 'next';
import { InstaViewer } from '@/components/InstaViewer';
import { buildFeatureAlternates } from '@/lib/seo/alternates';

export const metadata: Metadata = {
  title: 'IG Profile & Private HD DP Viewer (No Login)',
  description:
    'View public IG profiles, bios & stories anonymously—plus zoom & download 1080p HD profile pictures (DP) for public and private accounts for free.',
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
    title: 'IG Profile & Private HD DP Viewer (No Login) | InstaView',
    description:
      'View public IG profiles, bios & stories anonymously—plus download 1080p HD profile pictures (DP) for public & private accounts.',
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
