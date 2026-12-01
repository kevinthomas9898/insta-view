import type { Metadata } from 'next';
import { InstaViewer } from '@/components/InstaViewer';
import { buildFeatureAlternates } from '@/lib/seo/alternates';

export const metadata: Metadata = {
  title: {
    absolute: 'InstaView — Free Anonymous IG Story & Highlights Viewer',
  },
  description:
    'Watch Instagram stories, highlights, reels & profiles 100% anonymously with InstaView. No account or login needed—download full HD photos & MP4 videos with zero trace.',
  alternates: buildFeatureAlternates(''),
  openGraph: {
    title: 'InstaView — Free Anonymous IG Story & Highlights Viewer',
    description:
      'Watch Instagram stories, highlights, reels & profiles 100% anonymously with InstaView. No account or login needed.',
    url: 'https://ig-storyviewer.vercel.app',
  },
};

export default function Home() {
  return (
    <InstaViewer
      initialTab="stories"
      heroBadge="100% Anonymous & Free — No Login Required"
      heroTitle="InstaView: Watch IG Stories "
      heroHighlight="Anonymously"
      heroDescription="View public Instagram stories, highlights, reels, and profiles without an account or login. Save HD photos and MP4 videos safely with zero digital footprint."
      searchPlaceholder="Enter username or instagram.com/profile..."
    />
  );
}
