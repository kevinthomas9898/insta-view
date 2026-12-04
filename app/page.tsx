import type { Metadata } from 'next';
import { InstaViewer } from '@/components/InstaViewer';
import { buildFeatureAlternates } from '@/lib/seo/alternates';

export const metadata: Metadata = {
  title: {
    absolute: 'InstaView — Anonymous IG Story & Highlights Viewer Free',
  },
  description:
    'Watch Instagram stories, highlights, reels & profiles 100% anonymously—no account or login. Save 1080p HD photos & MP4 videos free with zero trace.',
  alternates: buildFeatureAlternates(''),
  openGraph: {
    title: 'InstaView — Anonymous IG Story & Highlights Viewer Free',
    description:
      'Watch Instagram stories, highlights, reels & profiles 100% anonymously—no account or login. Save 1080p HD photos & MP4 videos free.',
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
