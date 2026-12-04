import type { Metadata } from 'next';
import { InstaViewer } from '@/components/InstaViewer';
import { buildFeatureAlternates } from '@/lib/seo/alternates';

export const metadata: Metadata = {
  title: 'IG Posts & Carousel Viewer — Save HD JPG',
  description:
    'Browse public Instagram feed posts & carousels anonymously with zero login. Save full-resolution 1080p JPG photos & MP4 videos free.',
  alternates: buildFeatureAlternates('/posts'),
  openGraph: {
    title: 'IG Posts & Carousel Viewer — Save HD JPG | InstaView',
    description:
      'Browse public Instagram feed posts & carousels anonymously with zero login. Save original HD JPG & MP4 free.',
    url: 'https://ig-storyviewer.vercel.app/posts',
  },
};

export default function PostsPage() {
  return (
    <InstaViewer
      initialTab="posts"
      guideKey="posts"
      heroBadge="Timeline Posts & Carousel Gallery"
      heroTitle="Explore Instagram Posts "
      heroHighlight="& High-Res Photos"
      heroDescription="View public Instagram timeline posts with full captions, like counts, and carousel slide navigation. Save original quality full-resolution JPGs and videos cleanly."
      searchPlaceholder="Enter username to browse feed posts..."
    />
  );
}
