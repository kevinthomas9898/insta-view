import type { Metadata } from 'next';
import { ToolPageShell } from '@/components/ToolPageShell';
import { IgFontGenerator } from '@/components/IgFontGenerator';
import { getSiteUrl } from '@/lib/utils/site';

const baseUrl = getSiteUrl();
const pageUrl = `${baseUrl}/ig-font-generator`;

export const metadata: Metadata = {
  title: 'Instagram Font & Bio Generator — Copy & Paste Stylish Text',
  description:
    'Free Instagram Font Generator with 16+ stylish bold, cursive, italic, small caps & bubble Unicode fonts plus an invisible IG bio line-break formatter.',
  keywords: [
    'instagram font generator',
    'ig fonts',
    'fancy text for instagram bio',
    'instagram bio line break generator',
    'bold italic text for instagram',
  ],
  alternates: { canonical: '/ig-font-generator' },
  openGraph: {
    title: 'Instagram Font & Bio Generator | InstaView',
    description:
      'Generate copy-ready Instagram fonts and invisible caption line breaks instantly in your browser.',
    url: pageUrl,
  },
};

export default function IgFontGeneratorPage() {
  return (
    <ToolPageShell
      title="Instagram Font Generator"
      description="Convert normal text into bold, cursive, aesthetic Unicode fonts and clean line-break bios ready to paste into Instagram."
      url={pageUrl}
      howToSteps={[
        {
          name: 'Type your text',
          text: 'Enter your Instagram bio, highlight title, or Reel caption in the input box.',
        },
        {
          name: 'Pick a Unicode font',
          text: 'Preview bold serif, cursive script, small caps, or bubble fonts updated live.',
        },
        {
          name: 'Copy & paste anywhere',
          text: 'Click Copy and paste straight into your Instagram bio, caption, or highlight album title.',
        },
      ]}
      faqs={[
        {
          question: 'Do these fonts actually work inside Instagram bios and captions?',
          answer:
            'Yes. They use standard Unicode characters rather than CSS styling, so they render natively inside Instagram profiles, captions, highlight names, and comments across iOS, Android, and web.',
        },
        {
          question: 'Why does Instagram delete my blank lines and how does the spacer fix it?',
          answer:
            'Instagram collapses ordinary empty spaces. Our line-break maker inserts standard invisible spacing characters (U+2800) so your paragraph spacing stays clean.',
        },
      ]}
    >
      <IgFontGenerator />
    </ToolPageShell>
  );
}
