import type { Metadata, Viewport } from "next";
import { PWAInstallPrompt } from "@/components/PWAInstallPrompt";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: {
    default: "InstaView — Free Anonymous IG Story & Highlights Viewer",
    template: "%s | InstaView",
  },
  description:
    "Watch Instagram stories, highlights, reels & profiles 100% anonymously with InstaView. No account or login needed—download full HD photos & MP4 videos with zero trace.",
  keywords: [
    "instaview",
    "instagram story viewer",
    "ig story viewer highlights",
    "anonymous instagram viewer",
    "watch ig stories anonymously",
    "view instagram without account",
    "instagram highlight viewer",
    "download instagram reels",
    "insta story download",
    "instagram anon viewer",
    "view instagram stories",
    "instagram profile viewer",
  ],
  authors: [{ name: "InstaView Team" }],
  creator: "InstaView",
  publisher: "InstaView",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://ig-storyviewer.vercel.app"),
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/icon.svg",
  },
  openGraph: {
    title: "InstaView — Free Anonymous IG Story & Highlights Viewer",
    description:
      "Watch Instagram stories, highlights, reels & profiles 100% anonymously with InstaView. No account or login needed.",
    url: "https://ig-storyviewer.vercel.app",
    siteName: "InstaView",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "InstaView — Free Anonymous IG Story & Highlights Viewer",
    description:
      "Watch Instagram stories, highlights, reels & profiles 100% anonymously. No login needed. Download HD media freely.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "googlee32dff6fdd44e534",
    other: {
      "msvalidate.01": "DFD54AE6401F01267F1683C011122657",
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLdWebSite = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "InstaView",
    "alternateName": ["InstaView IG", "InstaView Story Viewer"],
    "url": "https://ig-storyviewer.vercel.app",
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": "https://ig-storyviewer.vercel.app/?q={search_term_string}",
      },
      "query-input": "required name=search_term_string",
    },
  };

  const jsonLdWebApp = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "InstaView — Anonymous IG Story & Highlights Viewer",
    "url": "https://ig-storyviewer.vercel.app",
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "All",
    "browserRequirements": "Requires JavaScript. Requires HTML5.",
    "description":
      "Free and anonymous Instagram viewer and downloader for stories, highlights, posts, reels, and HD profile pictures without account login.",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD",
    },
    "featureList": [
      "100% Anonymous Instagram story & highlights viewing",
      "No Instagram account or login required",
      "Download Instagram Stories, Highlights, Posts, Reels, and HD DP",
      "AI Reel Transcriber to text and .SRT subtitles",
      "Compatible with iPhone, Android, Mac, and Windows",
    ],
  };

  const jsonLdFaq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "Can someone see if I view their Instagram story using InstaView?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "No. When you use InstaView, our secure intermediary servers fetch the public media on your behalf. Your personal account, IP address, and identity are never exposed to Meta or the account owner. You will never appear in their 'Seen by' viewers list.",
        },
      },
      {
        "@type": "Question",
        "name": "Do I need an Instagram account or login to use this tool?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "No registration or login is required. You do not need an Instagram account, password, or third-party extension. Simply type the target username into the search bar to view public stories, highlights, and reels instantly.",
        },
      },
      {
        "@type": "Question",
        "name": "Can I view stories and posts from private Instagram accounts?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "No. InstaView strictly respects Meta privacy policies and security protocols. Only publicly available Instagram profiles can be accessed. Private profiles are protected by Meta's authentication boundaries.",
        },
      },
      {
        "@type": "Question",
        "name": "How do I download Instagram stories and reels in original quality?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Search for the desired public username, navigate to the Stories, Highlights, Posts, or Reels tab, and click the direct Download button on any media item. The file will save directly to your phone or computer in original high-resolution MP4 (video) or JPG (image) format without watermarks.",
        },
      },
      {
        "@type": "Question",
        "name": "Does InstaView work on iPhone, Android, and PC?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, InstaView is a universal web application optimized for all devices and modern web browsers including Safari on iOS, Chrome on Android, Windows, macOS, and Linux.",
        },
      },
      {
        "@type": "Question",
        "name": "Is viewing Instagram stories anonymously safe and legal?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, viewing publicly shared content on the internet without logging in is completely safe and legal. InstaView does not record user browsing history, store passwords, or violate Instagram's public content access boundaries.",
        },
      },
      {
        "@type": "Question",
        "name": "How do I transcribe an Instagram Reel to text for free?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Paste any public Instagram Reel URL into InstaView or click the 'Text' button on any Reel card. Our AI speech recognition engine automatically extracts spoken dialogue, voiceovers, and lyrics into written text and downloadable .SRT subtitles in seconds.",
        },
      },
      {
        "@type": "Question",
        "name": "Can I view and download full-size HD profile pictures (DP) anonymously?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes. InstaView retrieves uncropped, full-size 1080p profile pictures directly from Meta's CDN for both public and private accounts with zero account login.",
        },
      },
    ],
  };

  const jsonLdHowTo = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": "How to View and Download Instagram Stories Anonymously",
    "description": "Follow these simple steps to view and download Instagram stories, reels, and highlights without an account.",
    "step": [
      {
        "@type": "HowToStep",
        "name": "Step 1: Enter Username",
        "text": "Type any public Instagram username into the search bar and click 'View Anonymously'.",
        "url": "https://ig-storyviewer.vercel.app#search",
      },
      {
        "@type": "HowToStep",
        "name": "Step 2: Browse Stories & Media",
        "text": "Switch between active 24-Hour Stories, Highlights, Posts, and Reels to watch media in stealth mode.",
        "url": "https://ig-storyviewer.vercel.app#browse",
      },
      {
        "@type": "HowToStep",
        "name": "Step 3: Download in Full HD",
        "text": "Click the Download icon on any story, image, or reel to save the high-resolution file directly to your device.",
        "url": "https://ig-storyviewer.vercel.app#download",
      },
    ],
  };

  return (
    <html lang="en" className="dark h-full antialiased selection:bg-pink-500 selection:text-white" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='light'){document.documentElement.classList.remove('dark');document.documentElement.classList.add('light');}else{document.documentElement.classList.add('dark');document.documentElement.classList.remove('light');}}catch(e){document.documentElement.classList.add('dark');}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebSite) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebApp) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdHowTo) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-zinc-100 transition-colors duration-200">
        {children}
        <PWAInstallPrompt />
      </body>
    </html>
  );
}
