import type { Metadata } from 'next';
import { ToolPageShell } from '@/components/ToolPageShell';
import { IgHashtagGenerator } from '@/components/IgHashtagGenerator';
import { getSiteUrl } from '@/lib/utils/site';

const baseUrl = getSiteUrl();
const pageUrl = `${baseUrl}/ig-hashtag-generator`;

export const metadata: Metadata = {
  title: 'Instagram Hashtag Generator — Niche & Viral Tag Mixer',
  description:
    'Free Instagram Hashtag Generator for Reels, Carousels & Stories. Combine custom topic tags with curated niche hashtags up to the 30-tag limit and copy in 1 click.',
  keywords: [
    'instagram hashtag generator',
    'reels hashtags',
    'trending instagram hashtags',
    'ig hashtag builder',
    'best hashtags for instagram reels',
  ],
  alternates: { canonical: '/ig-hashtag-generator' },
  openGraph: {
    title: 'Instagram Hashtag Generator | InstaView',
    description:
      'Build clean, topic-matched Instagram hashtag sets for Reels, Photos, and Carousels with a 30-tag counter.',
    url: pageUrl,
  },
};

export default function IgHashtagGeneratorPage() {
  return (
    <ToolPageShell
      title="Instagram Hashtag Generator"
      description="Mix topic-specific keywords with curated Instagram Reels, Photography, Travel, Fitness, and Creator hashtags."
      url={pageUrl}
      howToSteps={[
        {
          name: 'Enter a topic keyword',
          text: 'Type your post niche or subject (or pick a category button) to generate relevant tags.',
        },
        {
          name: 'Select up to 30 tags',
          text: 'Tap chips to add or remove individual hashtags while staying inside Instagram’s 30-tag limit.',
        },
        {
          name: 'Copy in one click',
          text: 'Hit Copy Hashtags and paste them neatly at the bottom of your Instagram Reel or post caption.',
        },
      ]}
      faqs={[
        {
          question: 'How many hashtags should I use on Instagram Reels and Posts?',
          answer:
            'Instagram allows up to 30 hashtags per post, though most creators get the cleanest reach by pairing 5 to 15 tightly relevant niche tags with a clear topic keyword.',
        },
        {
          question: 'Can I extract hashtags from existing viral Reels too?',
          answer:
            'Yes! Open any public creator in our Reels or Posts viewer to inspect their full captions and copy hashtags directly in one tap.',
        },
      ]}
    >
      <IgHashtagGenerator />
    </ToolPageShell>
  );
}
