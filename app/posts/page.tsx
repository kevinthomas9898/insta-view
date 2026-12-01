import type { Metadata } from 'next';
import { InstaViewer } from '@/components/InstaViewer';
import { buildFeatureAlternates } from '@/lib/seo/alternates';

export const metadata: Metadata = {
  title: 'Instagram Posts & Carousel Viewer — Save Photos HD',
  description:
    'Browse public Instagram feed posts, multi-slide carousels, and high-resolution photos without an account. Download original quality images freely.',
  alternates: buildFeatureAlternates('/posts'),
  openGraph: {
    title: 'Instagram Posts & Carousel Viewer — Save Photos HD | InstaView',
    description:
      'Browse public Instagram feed posts, multi-slide carousels, and high-resolution photos without an account.',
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
