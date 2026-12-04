import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { PWAInstallPrompt } from "@/components/PWAInstallPrompt";
import { DownloadToast } from "@/components/DownloadToast";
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
  const jsonLdOrganization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "InstaView",
    "alternateName": ["InstaView IG", "IG Story Viewer"],
    "url": "https://ig-storyviewer.vercel.app",
    "logo": "https://ig-storyviewer.vercel.app/icon",
  };

  const jsonLdWebSite = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "InstaView",
    "alternateName": ["InstaView IG", "InstaView Story Viewer"],
    "url": "https://ig-storyviewer.vercel.app",
    "publisher": {
      "@type": "Organization",
      "name": "InstaView",
      "url": "https://ig-storyviewer.vercel.app",
    },
  };

  const jsonLdWebApp = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "InstaView — Anonymous IG Story & Highlights Viewer",
    "url": "https://ig-storyviewer.vercel.app",
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "Web, iOS, Android, Windows, macOS",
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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrganization) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebSite) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebApp) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-zinc-100 transition-colors duration-200">
        {children}
        <DownloadToast />
        <PWAInstallPrompt />
        <Analytics />
      </body>
    </html>
  );
}
