'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  Profile,
  StoryResult,
  HighlightResult,
  PostResult,
  ReelResult,
  ProviderMetadata,
} from '@/lib/instagram/types';
import { ProfileHeader } from '@/components/ProfileHeader';
import { TabsNav, TabKey } from '@/components/TabsNav';
import { StoriesList } from '@/components/StoriesList';
import { HighlightsViewer } from '@/components/HighlightsViewer';
import { PostsGrid } from '@/components/PostsGrid';
import { ReelsGrid } from '@/components/ReelsGrid';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LanguageSelector } from '@/components/LanguageSelector';
import { LANGUAGES, LOCALIZED_FEATURE_SLUGS, SUPPORTED_LANGS, getTranslations, type SupportedLang } from '@/lib/i18n/translations';
import { NATIVE_BLOCKS } from '@/lib/i18n/native-blocks';
import { AdSlot } from '@/components/AdSlot';
import { StoryVaultModal } from '@/components/StoryVaultModal';
import { WatchlistModal } from '@/components/WatchlistModal';
import { ResolvedMediaModal, ResolvedOverlayMedia } from '@/components/ResolvedMediaModal';
import { TopAccountsDirectory } from '@/components/TopAccountsDirectory';
import { PageSeoGuide } from '@/components/PageSeoGuide';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildHowToJsonLd,
} from '@/lib/seo/structured-data';
import { parseInstagramInput } from '@/lib/utils/instagram-url';
import { getProxyDownloadUrl, triggerDirectDownload } from '@/lib/utils/media-url';
import {
  Search,
  Loader2,
  AlertCircle,
  EyeOff,
  Eye,
  Download,
  Smartphone,
  Lock,
  ChevronDown,
  Sparkles,
  PlaySquare,
  Bookmark,
  Grid,
  Film,
  HelpCircle,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Clock,
  X,
  Trash2,
  Menu,
  HardDrive,
  Clipboard,
  ClipboardCheck,
  FileText,
  Type,
  Hash,
} from 'lucide-react';

import { FAQ_ITEMS, type FaqItem } from '@/lib/data/faq';

const VALID_TABS: TabKey[] = ['stories', 'highlights', 'posts', 'reels'];

function syncUrlParams(username: string, tab: TabKey, mode: 'push' | 'replace' | 'none' = 'replace') {
  if (mode === 'none' || typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (username) {
      url.searchParams.set('u', username);
      url.searchParams.set('tab', tab);
    } else {
      url.searchParams.delete('u');
      url.searchParams.delete('tab');
    }
    if (url.toString() === window.location.href) return;
    if (mode === 'push') {
      window.history.pushState(window.history.state, '', url.toString());
    } else {
      window.history.replaceState(window.history.state, '', url.toString());
    }
  } catch {
    // Ignore history API restrictions
  }
}

export interface InstaViewerProps {
  initialTab?: TabKey;
  lang?: string;
  heroBadge?: string;
  heroTitle?: string;
  heroHighlight?: string;
  heroDescription?: string;
  searchPlaceholder?: string;
  autoTranscribe?: boolean;
  guideKey?: string;
}

export function InstaViewer({
  initialTab = 'stories',
  lang = 'en',
  heroBadge = 'Next-Gen Stealth Instagram Media Viewer & Downloader',
  heroTitle = 'Watch Instagram Stories ',
  heroHighlight = 'Anonymously',
  heroDescription = 'View public Instagram stories, highlights, reels, and posts without an account or login. Save high-definition photos and MP4 videos with 100% privacy and zero digital footprint.',
  searchPlaceholder = 'Enter username or instagram.com/profile...',
  autoTranscribe = false,
  guideKey = 'home',
}: InstaViewerProps) {
  const [usernameInput, setUsernameInput] = useState('');
  const [searchedUsername, setSearchedUsername] = useState('');
  const [isDirectMedia, setIsDirectMedia] = useState(false);
  const [directMediaItem, setDirectMediaItem] = useState<{
    item: ReelResult | PostResult;
    type: 'reel' | 'post';
    username: string;
  } | null>(null);

  const router = useRouter();
  const pathname = usePathname() || '/';

  // Language preference detection, URL query bootstrap (?u=...&tab=...), and browser Back/Forward sync
  const bootstrappedUrlRef = useRef(false);
  const searchedUsernameRef = useRef('');
  const activeTabRef = useRef<TabKey>(initialTab);
  const handleSearchRef = useRef<
    (targetUsername?: string, overrideTab?: TabKey, historyMode?: 'push' | 'replace' | 'none') => void
  >(() => {});
  const handleTabChangeRef = useRef<(newTab: TabKey, historyMode?: 'replace' | 'none') => void>(() => {});

  useEffect(() => {
    if (typeof window === 'undefined') return;

    document.documentElement.lang = lang || 'en';

    try {
      if (lang && lang !== 'en') {
        localStorage.setItem('preferred_lang', lang);
        document.cookie = `preferred_lang=${lang}; path=/; max-age=31536000; SameSite=Lax`;
      } else if (pathname === '/') {
        const savedLang = localStorage.getItem('preferred_lang');
        if (savedLang && savedLang !== 'en' && (SUPPORTED_LANGS as readonly string[]).includes(savedLang)) {
          router.replace(`/${savedLang}${window.location.search}`);
          return;
        }
      }

      if (!bootstrappedUrlRef.current) {
        bootstrappedUrlRef.current = true;
        const params = new URLSearchParams(window.location.search);
        const urlUser = params.get('u')?.trim() || params.get('q')?.trim() || '';
        const rawTab = params.get('tab') as TabKey | null;
        const urlTab = rawTab && VALID_TABS.includes(rawTab) ? rawTab : undefined;
        if (urlUser) {
          setUsernameInput(urlUser);
          handleSearchRef.current(urlUser, urlTab, 'replace');
        }
      }
    } catch {
      // Storage restricted
    }
  }, [lang, pathname, router]);

  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [isLoadingTab, setIsLoadingTab] = useState(false);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileMetadata, setProfileMetadata] = useState<ProviderMetadata | undefined>(undefined);
  const [profileError, setProfileError] = useState<string | null>(null);

  const tAll = getTranslations(lang);
  const tNav = tAll.nav;
  const tUi = tAll.ui;
  const nativeBlock = NATIVE_BLOCKS[lang as SupportedLang];
  const langPrefix = lang && lang !== 'en' ? `/${lang}` : '';

  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);

  const [stories, setStories] = useState<StoryResult[]>([]);
  const [highlights, setHighlights] = useState<HighlightResult[]>([]);
  const [posts, setPosts] = useState<PostResult[]>([]);
  const [reels, setReels] = useState<ReelResult[]>([]);

  const [tabError, setTabError] = useState<{ code?: string; message: string } | null>(null);

  const [postsNextMaxId, setPostsNextMaxId] = useState<string | null>(null);
  const [isLoadingMorePosts, setIsLoadingMorePosts] = useState(false);

  const [reelsNextMaxId, setReelsNextMaxId] = useState<string | null>(null);
  const [isLoadingMoreReels, setIsLoadingMoreReels] = useState(false);

  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [watchlist, setWatchlist] = useState<Profile[]>([]);
  const [showWatchlist, setShowWatchlist] = useState(false);
  const [showStoryVault, setShowStoryVault] = useState(false);
  const [overlayPostState, setOverlayPostState] = useState<{
    isOpen: boolean;
    isLoading: boolean;
    error: string | null;
    shortcode?: string;
    media: ResolvedOverlayMedia | null;
  }>({
    isOpen: false,
    isLoading: false,
    error: null,
    media: null,
  });

  const handleOpenPostOverlay = async (shortcode: string) => {
    setOverlayPostState({
      isOpen: true,
      isLoading: true,
      error: null,
      shortcode,
      media: null,
    });
    try {
      const res = await fetch(`/api/resolve?shortcode=${encodeURIComponent(shortcode)}&type=post`);
      const json = await res.json();
      if (!res.ok || !json.success || !json.data) {
        setOverlayPostState({
          isOpen: true,
          isLoading: false,
          error: json.error?.message || 'Could not load this reposted post.',
          shortcode,
          media: null,
        });
        return;
      }
      setOverlayPostState({
        isOpen: true,
        isLoading: false,
        error: null,
        shortcode,
        media: json.data as ResolvedOverlayMedia,
      });
    } catch {
      setOverlayPostState({
        isOpen: true,
        isLoading: false,
        error: 'Network error while loading this reposted post.',
        shortcode,
        media: null,
      });
    }
  };
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isToolsMenuOpen, setIsToolsMenuOpen] = useState(false);
  const [hasPasted, setHasPasted] = useState(false);

  const handlePasteClipboard = async () => {
    try {
      if (!navigator.clipboard?.readText) return;
      const text = await navigator.clipboard.readText();
      if (!text || !text.trim()) return;
      const clean = text.trim();
      setUsernameInput(clean);
      setHasPasted(true);
      setTimeout(() => setHasPasted(false), 2000);

      // Auto-trigger search if it's an Instagram link
      if (clean.includes('instagram.com') || clean.includes('instagr.am')) {
        handleSearch(clean);
      }
    } catch {
      // Permission denied or not supported by browser
    }
  };

  // Load Recent Searches & Watchlist on mount
  useEffect(() => {
    try {
      const savedSearches = localStorage.getItem('instaview_recent_searches');
      if (savedSearches) setRecentSearches(JSON.parse(savedSearches));

      const savedWatchlist = localStorage.getItem('instaview_watchlist');
      if (savedWatchlist) setWatchlist(JSON.parse(savedWatchlist));
    } catch {}
  }, []);

  const removeRecentSearch = (user: string) => {
    setRecentSearches((prev) => {
      const updated = prev.filter((u) => u.toLowerCase() !== user.toLowerCase());
      try {
        localStorage.setItem('instaview_recent_searches', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem('instaview_recent_searches');
    } catch {}
  };

  const toggleWatchlist = (targetProfile?: Profile | null) => {
    const target = targetProfile || profile;
    if (!target) return;

    setWatchlist((prev) => {
      const exists = prev.some((p) => p.username.toLowerCase() === target.username.toLowerCase());
      let updated: Profile[];
      if (exists) {
        updated = prev.filter((p) => p.username.toLowerCase() !== target.username.toLowerCase());
      } else {
        updated = [target, ...prev];
      }
      try {
        localStorage.setItem('instaview_watchlist', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const cleanUsername = (input: string) => {
    const parsed = parseInstagramInput(input);
    return parsed.username || '';
  };

  const handleSearch = async (
    targetUsername?: string,
    overrideTab?: TabKey,
    historyMode: 'push' | 'replace' | 'none' = 'push'
  ) => {
    const raw = targetUsername || usernameInput;
    const parsed = parseInstagramInput(raw);
    const userToFetch = parsed.username;

    // Direct Link Fast Resolver (FastDl Killer: handle standalone /reel/CODE or /p/CODE links)
    if (!userToFetch && parsed.shortcode) {
      const code = parsed.shortcode;
      const targetType = parsed.type === 'reel' ? 'reel' : 'post';
      const targetTabKey = parsed.targetTab || (targetType === 'reel' ? 'reels' : 'posts');

      setActiveTab(targetTabKey);
      setSearchedUsername(`link_${code}`);
      setIsDirectMedia(false);
      setDirectMediaItem(null);
      setIsLoadingProfile(true);
      setProfileError(null);
      setProfile(null);
      setProfileMetadata(undefined);
      setStories([]);
      setHighlights([]);
      setPosts([]);
      setPostsNextMaxId(null);
      setReels([]);
      setReelsNextMaxId(null);
      setTabError(null);
      if (typeof window !== 'undefined' && historyMode !== 'none') {
        const cleanUrl = `${pathname}?q=${encodeURIComponent(raw)}`;
        try {
          if (historyMode === 'push') {
            window.history.pushState({}, '', cleanUrl);
          } else {
            window.history.replaceState({}, '', cleanUrl);
          }
        } catch {}
      }

      try {
        const res = await fetch(`/api/resolve?shortcode=${encodeURIComponent(code)}&type=${targetType}`);
        const json = await res.json();

        if (!res.ok || !json.success || !json.data) {
          setProfileError(json.error?.message || 'Could not resolve Instagram direct link. Please check the URL.');
          setIsLoadingProfile(false);
          return;
        }

        const resolvedItem = json.data.item;
        const resolvedUser = json.data.username || 'instagram_creator';
        const resolvedType = json.data.type || targetType;

        setSearchedUsername(resolvedUser);
        setIsDirectMedia(true);
        setDirectMediaItem({
          item: resolvedItem,
          type: resolvedType,
          username: resolvedUser,
        });
        setProfile(null);

        if (resolvedType === 'reel') {
          setActiveTab('reels');
          setReels([resolvedItem as ReelResult]);
        } else {
          setActiveTab('posts');
          setPosts([resolvedItem as PostResult]);
        }
      } catch {
        setProfileError('Network error resolving Instagram direct link. Please try again.');
      } finally {
        setIsLoadingProfile(false);
        setIsLoadingTab(false);
      }
      return;
    }

    if (!userToFetch) return;

    setIsDirectMedia(false);
    setDirectMediaItem(null);

    // Switch tab if URL param or direct link pointed to reels/posts/stories/highlights
    const nextTab = overrideTab || parsed.targetTab || activeTab;
    if (nextTab !== activeTab) {
      setActiveTab(nextTab);
    }

    syncUrlParams(userToFetch, nextTab, historyMode);

    // Save to Recent Searches (deduped, max 8)
    setRecentSearches((prev) => {
      const filtered = prev.filter((u) => u.toLowerCase() !== userToFetch.toLowerCase());
      const updated = [userToFetch, ...filtered].slice(0, 8);
      try {
        localStorage.setItem('instaview_recent_searches', JSON.stringify(updated));
      } catch {}
      return updated;
    });

    setSearchedUsername(userToFetch);
    setIsLoadingProfile(true);
    setProfileError(null);
    setProfile(null);
    setStories([]);
    setHighlights([]);
    setPosts([]);
    setPostsNextMaxId(null);
    setReels([]);
    setReelsNextMaxId(null);
    setTabError(null);

    try {
      const res = await fetch(`/api/profile?username=${encodeURIComponent(userToFetch)}`);
      const json = await res.json();

      if (!res.ok || !json.success) {
        setProfileError(json.error?.message || 'Target profile or content not found');
        setIsLoadingProfile(false);
        return;
      }

      setProfile(json.data);
      setProfileMetadata(json.metadata);

      // If the account is private, do not make failing media requests
      if (json.data?.isPrivate) {
        setIsLoadingTab(false);
        setTabError({
          code: 'PRIVATE_ACCOUNT',
          message: 'This account is private. Follow this account on Instagram to see their photos and videos.',
        });
      } else {
        // Once public profile loads, automatically fetch active tab data
        fetchTabData(userToFetch, nextTab);
      }
    } catch {
      setProfileError('Network error connecting to Instagram service. Please try again.');
    } finally {
      setIsLoadingProfile(false);
    }
  };

  const fetchTabData = async (username: string, tab: TabKey) => {
    setIsLoadingTab(true);
    setTabError(null);

    try {
      const res = await fetch(`/api/${tab}?username=${encodeURIComponent(username)}`);
      const json = await res.json();

      if (!res.ok || !json.success) {
        const errCode = json.error?.code;
        const errMsg = json.error?.message || `Failed to retrieve ${tab}`;
        const isPrivate =
          errCode === 'PRIVATE_ACCOUNT' ||
          errMsg.toLowerCase().includes('private') ||
          errMsg.includes('403');

        if (isPrivate) {
          setProfile((prev) => (prev ? { ...prev, isPrivate: true } : prev));
          setTabError({
            code: 'PRIVATE_ACCOUNT',
            message: 'This account is private. Follow this account on Instagram to see their photos and videos.',
          });
        } else {
          // Never display raw JSON error or unorganized error string
          const cleanMessage =
            errMsg.startsWith('{') || errMsg.includes('ScraperAPI error') || errMsg.includes('RapidAPI error')
              ? `Unable to retrieve ${tab} for this profile at this time. Please try again.`
              : errMsg;
          setTabError({
            code: errCode,
            message: cleanMessage,
          });
        }
        return;
      }

      if (tab === 'stories') setStories(json.data || []);
      if (tab === 'highlights') setHighlights(json.data || []);
      if (tab === 'posts') {
        setPosts(json.data || []);
        setPostsNextMaxId(json.metadata?.nextMaxId || null);
      }
      if (tab === 'reels') {
        setReels(json.data || []);
        setReelsNextMaxId(json.metadata?.nextMaxId || null);
      }
    } catch {
      setTabError({ message: `Network error retrieving ${tab}` });
    } finally {
      setIsLoadingTab(false);
    }
  };

  const handleLoadMorePosts = async () => {
    if (!searchedUsername || !postsNextMaxId || isLoadingMorePosts) return;
    setIsLoadingMorePosts(true);

    try {
      const res = await fetch(
        `/api/posts?username=${encodeURIComponent(searchedUsername)}&maxId=${encodeURIComponent(postsNextMaxId)}`
      );
      const json = await res.json();

      if (json.success && Array.isArray(json.data)) {
        setPosts((prev) => [...prev, ...json.data]);
        setPostsNextMaxId(json.metadata?.nextMaxId || null);
      }
    } catch {
      console.error('Failed to load more posts');
    } finally {
      setIsLoadingMorePosts(false);
    }
  };

  const handleLoadMoreReels = async () => {
    if (!searchedUsername || !reelsNextMaxId || isLoadingMoreReels) return;
    setIsLoadingMoreReels(true);

    try {
      const res = await fetch(
        `/api/reels?username=${encodeURIComponent(searchedUsername)}&maxId=${encodeURIComponent(reelsNextMaxId)}`
      );
      const json = await res.json();

      if (json.success && Array.isArray(json.data)) {
        setReels((prev) => [...prev, ...json.data]);
        setReelsNextMaxId(json.metadata?.nextMaxId || null);
      }
    } catch {
      console.error('Failed to load more reels');
    } finally {
      setIsLoadingMoreReels(false);
    }
  };

  const handleTabChange = (newTab: TabKey, historyMode: 'replace' | 'none' = 'replace') => {
    setActiveTab(newTab);
    if (searchedUsername && !isDirectMedia) {
      syncUrlParams(searchedUsername, newTab, historyMode);
    }
    if (!searchedUsername || profile?.isPrivate) return;

    const hasData =
      (newTab === 'stories' && stories.length > 0) ||
      (newTab === 'highlights' && highlights.length > 0) ||
      (newTab === 'posts' && posts.length > 0) ||
      (newTab === 'reels' && reels.length > 0);

    if (!hasData) {
      fetchTabData(searchedUsername, newTab);
    }

    const anchorEl = document.getElementById('viewer-tabs-anchor');
    if (anchorEl) {
      const rect = anchorEl.getBoundingClientRect();
      if (rect.top < 56) {
        window.scrollTo({
          top: Math.max(0, window.scrollY + rect.top - 58),
          behavior: 'smooth',
        });
      }
    }
  };

  const toggleFaq = (index: number) => {
    setOpenFaqIndex((prev) => (prev === index ? null : index));
  };

  searchedUsernameRef.current = searchedUsername;
  activeTabRef.current = activeTab;
  handleSearchRef.current = handleSearch;
  handleTabChangeRef.current = handleTabChange;

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const urlUser = params.get('u')?.trim() || '';
      const rawTab = params.get('tab') as TabKey | null;
      const urlTab = rawTab && VALID_TABS.includes(rawTab) ? rawTab : undefined;

      if (urlUser.toLowerCase() !== searchedUsernameRef.current.toLowerCase()) {
        if (!urlUser) {
          setProfile(null);
          setSearchedUsername('');
          setUsernameInput('');
          setProfileError(null);
          setTabError(null);
          setStories([]);
          setHighlights([]);
          setPosts([]);
          setReels([]);
          setActiveTab(initialTab);
        } else {
          setUsernameInput(urlUser);
          handleSearchRef.current(urlUser, urlTab || initialTab, 'none');
        }
      } else if (urlUser && urlTab && urlTab !== activeTabRef.current) {
        handleTabChangeRef.current(urlTab, 'none');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [initialTab]);

  type NavItem = { href: string; label: string; icon: React.ReactNode; badge?: string };

  const viewerNavLinks: NavItem[] = [
    { href: `${langPrefix}/stories`, label: tNav.stories, icon: <PlaySquare className="w-3.5 h-3.5 text-pink-500 shrink-0" /> },
    { href: `${langPrefix}/highlights`, label: tNav.highlights, icon: <Bookmark className="w-3.5 h-3.5 text-amber-500 shrink-0" /> },
    { href: `${langPrefix}/reels`, label: tNav.reels, icon: <Film className="w-3.5 h-3.5 text-rose-500 shrink-0" /> },
    { href: `${langPrefix}/posts`, label: tNav.posts, icon: <Grid className="w-3.5 h-3.5 text-indigo-500 shrink-0" /> },
  ];

  const downloaderNavLinks: NavItem[] = [
    { href: `${langPrefix}/profile-viewer`, label: `${tNav.profile} & DP`, icon: <EyeOff className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> },
    { href: `${langPrefix}/story-saver`, label: 'Story Saver', icon: <Download className="w-3.5 h-3.5 text-pink-500 shrink-0" /> },
    { href: `${langPrefix}/instagram-to-mp4`, label: 'IG to MP4', icon: <Film className="w-3.5 h-3.5 text-rose-500 shrink-0" /> },
    { href: '/carousel-downloader', label: 'Carousel ZIP', icon: <Grid className="w-3.5 h-3.5 text-indigo-500 shrink-0" /> },
    { href: '/reels-audio-downloader', label: 'Reels Audio (M4A)', icon: <Download className="w-3.5 h-3.5 text-amber-500 shrink-0" /> },
  ];

  const utilityNavLinks: NavItem[] = [
    { href: '/reel-transcriber', label: 'Reel Transcriber', badge: 'AI', icon: <FileText className="w-3.5 h-3.5 text-pink-500 shrink-0" /> },
    { href: '/ig-font-generator', label: 'Bio Font Generator', icon: <Type className="w-3.5 h-3.5 text-fuchsia-500 shrink-0" /> },
    { href: '/ig-hashtag-generator', label: 'Hashtag Generator', icon: <Hash className="w-3.5 h-3.5 text-amber-500 shrink-0" /> },
    { href: '/dp-downloader', label: 'HD DP Downloader', icon: <Eye className="w-3.5 h-3.5 text-cyan-500 shrink-0" /> },
    { href: '/instaview-vs-anonyig', label: 'Compare Alternatives', icon: <Sparkles className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> },
  ];

  const guideNavLinks: NavItem[] = [
    { href: '/blog', label: tNav.blog, icon: <Sparkles className="w-3.5 h-3.5 text-fuchsia-500 shrink-0" /> },
    { href: '/faq', label: tNav.faq, icon: <HelpCircle className="w-3.5 h-3.5 text-cyan-500 shrink-0" /> },
  ];

  const shouldEmitViewerSchema = guideKey === 'home' || Boolean(lang && lang !== 'en');
  const viewerFaqs = nativeBlock?.faqsList || FAQ_ITEMS;
  const viewerSteps = [0, 1, 2].map((idx) => ({
    name:
      nativeBlock?.stepsList?.[idx]?.title ||
      (idx === 0
        ? 'Enter Instagram Handle'
        : idx === 1
        ? 'Instant Private Fetch'
        : 'View & Download in HD'),
    text:
      nativeBlock?.stepsList?.[idx]?.description ||
      (idx === 0
        ? 'Type the public Instagram username into the search box above.'
        : idx === 1
        ? 'InstaView retrieves available stories, highlights, reels, and posts anonymously with zero login.'
        : 'Watch videos or photos cleanly and download original resolution files in one click.'),
  }));
  const breadcrumbItems = (() => {
    const crumbs = [{ name: 'InstaView', path: '/' }];
    if (lang && lang !== 'en') {
      crumbs.push({ name: LANGUAGES[lang as SupportedLang]?.name || lang.toUpperCase(), path: `/${lang}` });
    }
    const cleanPath = pathname.split('?')[0] || '/';
    if (cleanPath !== '/' && cleanPath !== `/${lang}`) {
      const featureLabels: Record<TabKey, string> = {
        stories: tNav.stories,
        highlights: tNav.highlights,
        posts: tNav.posts,
        reels: tNav.reels,
      };
      crumbs.push({
        name: featureLabels[initialTab] || heroHighlight || tNav.stories,
        path: cleanPath,
      });
    }
    return crumbs;
  })();

  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="min-h-screen w-full max-w-full overflow-x-clip bg-slate-50 dark:bg-[#09090b] text-slate-900 dark:text-zinc-100 flex flex-col font-sans transition-colors duration-200"
    >
      {shouldEmitViewerSchema && (
        <>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(buildBreadcrumbJsonLd(breadcrumbItems)),
            }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(
                buildHowToJsonLd({
                  name: tUi.howToHeading,
                  description: tUi.howToSubheading,
                  steps: viewerSteps,
                  inLanguage: lang,
                })
              ),
            }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(buildFaqJsonLd(viewerFaqs, lang)),
            }}
          />
        </>
      )}
      {/* Header with Navigation and Dark / Light Switch */}
      <header className="fixed top-0 inset-x-0 z-30 transform-gpu bg-white/95 dark:bg-[#09090b]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-zinc-800/80 transition-colors">
        <div className="max-w-6xl mx-auto h-[55px] px-3 sm:px-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 sm:gap-6 min-w-0">
            <Link
              href={langPrefix || '/'}
              className="flex items-center gap-2 group cursor-pointer flex-shrink-0"
              onClick={() => {
                if (profile) {
                  setProfile(null);
                  setSearchedUsername('');
                  setUsernameInput('');
                  syncUrlParams('', initialTab, 'push');
                }
                setIsMobileNavOpen(false);
              }}
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 via-rose-500 to-fuchsia-600 flex items-center justify-center shadow-md shadow-rose-950/20 group-hover:scale-105 transition-transform flex-shrink-0">
                <EyeOff className="w-4 h-4 text-white" strokeWidth={1.75} />
              </div>
              <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white truncate">
                Insta<span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500">View</span>
              </span>
            </Link>

            {/* Desktop Nav Links (Clean primary tabs + Tools dropdown) */}
            <nav className="hidden lg:flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-zinc-400">
              {viewerNavLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-2.5 py-1.5 rounded-lg hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800/60 transition-colors"
                >
                  {item.label}
                </Link>
              ))}

              {/* Bifurcated Tools Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsToolsMenuOpen((prev) => !prev)}
                  aria-expanded={isToolsMenuOpen}
                  className={`px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 transition-colors cursor-pointer ${
                    isToolsMenuOpen
                      ? 'text-pink-600 dark:text-pink-400 bg-pink-500/10'
                      : 'hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800/60'
                  }`}
                >
                  <span>Tools</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      isToolsMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isToolsMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsToolsMenuOpen(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute left-0 mt-2 w-[380px] p-3 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-2xl z-50 grid grid-cols-2 gap-3 animate-fade-in">
                      <div className="space-y-1">
                        <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                          Downloaders &amp; Viewers
                        </div>
                        {downloaderNavLinks.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setIsToolsMenuOpen(false)}
                            className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                          >
                            {item.icon}
                            <span>{item.label}</span>
                          </Link>
                        ))}
                      </div>

                      <div className="space-y-1">
                        <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                          Creator Utilities
                        </div>
                        {utilityNavLinks.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setIsToolsMenuOpen(false)}
                            className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                          >
                            <span className="flex items-center gap-2">
                              {item.icon}
                              <span>{item.label}</span>
                            </span>
                            {item.badge && (
                              <span className="text-[9px] px-1.5 rounded-full bg-pink-500/10 text-pink-500 font-bold">
                                {item.badge}
                              </span>
                            )}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {guideNavLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-2.5 py-1.5 rounded-lg hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800/60 transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
            {/* Secret Watchlist Trigger */}
            <button
              type="button"
              onClick={() => setShowWatchlist((prev) => !prev)}
              className={`text-xs font-semibold px-2 sm:px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer border flex-shrink-0 ${
                showWatchlist
                  ? 'bg-amber-500/20 text-amber-500 border-amber-500/40'
                  : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-zinc-800/80 dark:text-zinc-300 dark:border-zinc-700/60 hover:bg-slate-200 dark:hover:bg-zinc-700'
              }`}
              title="View your secret private watchlist"
            >
              <Bookmark className={`w-3.5 h-3.5 ${watchlist.length > 0 ? 'fill-amber-500 text-amber-500' : 'text-slate-500 dark:text-zinc-400'}`} />
              <span className="hidden sm:inline">{nativeBlock?.labels.watchlist || 'Watchlist'}</span>
              {watchlist.length > 0 && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400">
                  {watchlist.length}
                </span>
              )}
            </button>

            {/* Offline Story Vault Trigger */}
            <button
              type="button"
              onClick={() => setShowStoryVault(true)}
              className="text-xs font-semibold px-2 sm:px-3 py-1.5 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer border flex-shrink-0 bg-slate-100 text-slate-700 border-slate-200 dark:bg-zinc-800/80 dark:text-zinc-300 dark:border-zinc-700/60 hover:bg-slate-200 dark:hover:bg-zinc-700"
              title="View your offline saved story vault"
            >
              <HardDrive className="w-3.5 h-3.5 text-pink-500" />
              <span className="hidden sm:inline">{nativeBlock?.labels.vault || 'Vault'}</span>
            </button>

            {/* Language Selector Dropdown (Hidden on mobile < sm, available in mobile drawer) */}
            <div className="hidden sm:block">
              <LanguageSelector currentLang={lang} />
            </div>

            {/* Dark / Light Mode Switch Option */}
            <ThemeToggle />

            {/* Mobile / Tablet Hamburger Toggle Button (Hidden on >= lg) */}
            <button
              type="button"
              onClick={() => setIsMobileNavOpen((prev) => !prev)}
              className="lg:hidden p-1.5 sm:p-2 rounded-xl text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800/80 dark:hover:bg-zinc-700 border border-slate-200 dark:border-zinc-700/60 transition-colors cursor-pointer flex-shrink-0"
              aria-label="Toggle navigation menu"
              title="Menu"
            >
              {isMobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown Drawer (mirrors all desktop links + Tools) */}
        {isMobileNavOpen && (
          <div className="lg:hidden px-3 sm:px-6 pb-3 pt-2 border-t border-slate-200 dark:border-zinc-800 animate-fade-in space-y-2 max-w-6xl mx-auto max-h-[75vh] overflow-y-auto">
            {/* Mobile Language Selector for screens < sm */}
            <div className="sm:hidden flex items-center justify-between px-2.5 py-1.5 bg-slate-100/70 dark:bg-zinc-900/70 rounded-xl border border-slate-200/60 dark:border-zinc-800">
              <span className="text-xs font-semibold text-slate-600 dark:text-zinc-400">Language</span>
              <LanguageSelector currentLang={lang} />
            </div>

            <div className="space-y-3 py-1">
              {[
                { title: 'Viewer', items: viewerNavLinks },
                { title: 'Downloaders & Viewers', items: downloaderNavLinks },
                { title: 'Creator Utilities', items: utilityNavLinks },
                { title: 'Guides', items: guideNavLinks },
              ].map((section, sectionIdx) => (
                <div
                  key={section.title}
                  className={sectionIdx > 0 ? 'pt-2 border-t border-slate-200/70 dark:border-zinc-800/70' : ''}
                >
                  <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                    {section.title}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {section.items.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsMobileNavOpen(false)}
                        className="flex items-center justify-between gap-2 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800/80 transition-colors"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          {item.icon}
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge && (
                          <span className="text-[9px] px-1.5 rounded-full bg-pink-500/10 text-pink-500 font-bold shrink-0">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Mobile Story Vault Action Button */}
            <button
              type="button"
              onClick={() => {
                setIsMobileNavOpen(false);
                setShowStoryVault(true);
              }}
              className="w-full flex items-center justify-between px-3 py-2 bg-gradient-to-r from-pink-500/10 via-rose-500/10 to-amber-500/10 text-pink-600 dark:text-pink-400 rounded-xl text-xs font-semibold border border-pink-500/20 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <HardDrive className="w-3.5 h-3.5" />
                <span>Offline Story Vault (Saved Stories)</span>
              </span>
              <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400">Open ↗</span>
            </button>
          </div>
        )}
      </header>
      <div className="h-14 shrink-0" aria-hidden="true" />

      {/* Main Content Area */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-2 sm:pt-4 pb-12 flex-1 flex flex-col min-w-0 overflow-x-clip">
        {/* Hero & Search Section */}
        <section className={`transition-all duration-300 ${profile ? 'mb-4' : 'my-2 sm:my-4 text-center'}`}>
          {!profile && (
            <div className="max-w-3xl mx-auto mb-2 sm:mb-5">
              <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-slate-700 dark:text-zinc-300 font-medium mb-2.5 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-pink-500" />
                <span>{heroBadge}</span>
              </div>
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight mb-1.5 sm:mb-2.5">
                {heroTitle}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500">
                  {heroHighlight}
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 max-w-xl mx-auto leading-relaxed px-1 sm:px-0">
                {heroDescription}
              </p>
            </div>
          )}

          {/* Search Box */}
          <div className="max-w-2xl mx-auto">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearch();
              }}
              className="relative flex flex-col sm:flex-row gap-2 p-1.5 sm:p-2 bg-white dark:bg-zinc-900/90 border border-slate-200 dark:border-zinc-800 focus-within:border-pink-500/80 focus-within:ring-2 focus-within:ring-pink-500/20 rounded-2xl shadow-lg dark:shadow-2xl backdrop-blur-md transition-all"
            >
              <div className="relative flex-1 flex items-center">
                <span className="absolute left-4 text-slate-400 dark:text-zinc-500 font-bold text-base">@</span>
                <input
                  type="text"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder={searchPlaceholder}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck="false"
                  className="w-full pl-9 pr-20 py-2.5 sm:py-3 bg-transparent text-sm sm:text-base text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none"
                />

                {/* Paste / Clear Actions */}
                <div className="absolute right-2.5 flex items-center gap-1">
                  {usernameInput ? (
                    <button
                      type="button"
                      onClick={() => setUsernameInput('')}
                      className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                      title="Clear input"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handlePasteClipboard}
                      className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer"
                      title="Paste link or username from clipboard"
                    >
                      {hasPasted ? (
                        <>
                          <ClipboardCheck className="w-3.5 h-3.5 text-emerald-500" />
                          <span className="text-emerald-500 font-bold text-[11px]">Pasted!</span>
                        </>
                      ) : (
                        <>
                          <Clipboard className="w-3.5 h-3.5 text-pink-500" />
                          <span className="text-[11px]">{nativeBlock?.labels.paste || 'Paste'}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoadingProfile}
                className="px-6 py-2.5 sm:py-3 bg-gradient-to-r from-pink-600 via-rose-600 to-amber-600 hover:opacity-95 text-white text-sm font-bold rounded-xl shadow-lg shadow-rose-950/20 dark:shadow-rose-950/40 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isLoadingProfile ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>{tUi.searching}</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>{tUi.searchCta}</span>
                  </>
                )}
              </button>
            </form>

            {/* Quick Mobile Paste Action */}
            {!usernameInput && (
              <div className="mt-2 text-center sm:hidden animate-fade-in">
                <button
                  type="button"
                  onClick={handlePasteClipboard}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium bg-white/80 dark:bg-zinc-900/80 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-800 hover:border-pink-500/40 active:scale-95 transition-all shadow-2xs cursor-pointer"
                >
                  <Clipboard className="w-3 h-3 text-pink-500" />
                  <span>Paste Instagram link from clipboard</span>
                </button>
              </div>
            )}

            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <div className="mt-2.5 flex items-center justify-center gap-1.5 sm:gap-2 text-xs text-slate-500 dark:text-zinc-400 flex-wrap animate-fade-in">
                <span className="font-semibold text-slate-700 dark:text-zinc-300 text-[11px] sm:text-xs flex items-center gap-1">
                  <Clock className="w-3 h-3 text-pink-500" />
                  {nativeBlock?.labels.recent || 'Recent:'}
                </span>
                {recentSearches.map((user) => (
                  <span
                    key={user}
                    className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-lg bg-white dark:bg-zinc-900/90 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-800 hover:border-pink-500/40 transition-colors text-[11px] sm:text-xs font-medium shadow-2xs group"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setUsernameInput(user);
                        handleSearch(user);
                      }}
                      className="hover:underline cursor-pointer"
                    >
                      @{user}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeRecentSearch(user);
                      }}
                      className="p-0.5 text-slate-400 hover:text-rose-500 dark:text-zinc-500 dark:hover:text-rose-400 rounded transition-colors cursor-pointer"
                      title={`Remove @${user} from recent searches`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={clearRecentSearches}
                  className="text-[10px] text-slate-400 hover:text-rose-500 dark:text-zinc-500 dark:hover:text-rose-400 underline ml-1 cursor-pointer"
                >
                  {nativeBlock?.labels.clearAll || 'Clear all'}
                </button>
              </div>
            )}
            {/* Trust Guarantee Badge */}
            <div className="mt-4 flex items-center justify-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-emerald-600 dark:text-emerald-400 font-medium bg-emerald-500/10 dark:bg-emerald-950/25 border border-emerald-500/20 px-3.5 py-1.5 rounded-full max-w-fit mx-auto shadow-2xs">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
              <span>{tUi.trustBadge}</span>
            </div>
          </div>
        </section>

        {/* Top 50 Most Viewed Accounts Directory (Rendered only on home page when no profile is active) */}
        {!profile && (
          <section className="w-full max-w-4xl mx-auto my-4 sm:my-6 animate-fade-in">
            <TopAccountsDirectory
              onSelectAccount={(user) => {
                setUsernameInput(user);
                handleSearch(user);
              }}
              labels={
                nativeBlock
                  ? {
                      title: nativeBlock.labels.top50Title,
                      sub: nativeBlock.labels.top50Sub,
                      badge: nativeBlock.labels.top50Badge,
                      explore: nativeBlock.labels.explore,
                      collapse: nativeBlock.labels.collapse,
                    }
                  : undefined
              }
            />
          </section>
        )}

        {/* Profile Error Banner */}
        {profileError && (
          <div className="max-w-2xl mx-auto w-full p-4 mb-8 bg-rose-50 border border-rose-200 dark:bg-rose-950/40 dark:border-rose-900/60 rounded-2xl text-rose-900 dark:text-rose-200 text-sm flex items-start gap-3 backdrop-blur-sm animate-fade-in shadow-xs overflow-hidden break-words">
            <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold text-rose-950 dark:text-rose-100">Unable to retrieve profile: </strong>
              <span>{profileError}</span>
              <p className="text-xs text-rose-700 dark:text-rose-300/80 mt-1.5 leading-relaxed">
                Please verify that the username is spelled correctly and the account is public. Private Instagram accounts cannot be accessed.
              </p>
            </div>
          </div>
        )}

        {/* Direct Link Media Result (Reels or Posts) */}
        {isDirectMedia && directMediaItem && (
          <div className="w-full animate-fade-in overflow-hidden max-w-4xl mx-auto my-6">
            {/* Direct Media Focused Header Card */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-lg mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-500 flex items-center justify-center text-white shrink-0 shadow-md">
                  {directMediaItem.type === 'reel' ? (
                    <Film className="w-6 h-6" />
                  ) : (
                    <Eye className="w-6 h-6" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                      @{directMediaItem.username}
                    </span>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      Direct {directMediaItem.type === 'reel' ? 'Reel' : 'Post'} Resolved
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 line-clamp-1 mt-0.5">
                    {directMediaItem.item.caption || `Instagram ${directMediaItem.type} #${searchedUsername}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-stretch sm:self-auto shrink-0 flex-wrap">
                {directMediaItem.username && directMediaItem.username !== 'instagram_creator' && (
                  <button
                    type="button"
                    onClick={() => handleSearch(directMediaItem.username)}
                    className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-800 dark:text-zinc-200 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-pink-500" />
                    <span>@{directMediaItem.username}</span>
                  </button>
                )}
                {directMediaItem.item.downloadUrl && (
                  <a
                    href={directMediaItem.item.downloadUrl}
                    download
                    onClick={(e) => {
                      const ext = directMediaItem.item.type === 'video' && directMediaItem.item.url?.includes('.mp4') ? 'mp4' : 'jpg';
                      triggerDirectDownload(
                        e,
                        directMediaItem.item.url,
                        `instagram_${directMediaItem.username}_${directMediaItem.item.id}.${ext}`,
                        { fallbackHref: directMediaItem.item.downloadUrl }
                      );
                    }}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-800 dark:text-zinc-200 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download HD</span>
                  </a>
                )}
                {directMediaItem.type === 'reel' && (
                  <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-500 font-bold text-xs">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>AI Transcriber Ready</span>
                  </div>
                )}
              </div>
            </div>

            {/* Direct Media Grid */}
            {directMediaItem.type === 'reel' ? (
              <ReelsGrid
                reels={reels}
                username={directMediaItem.username}
                autoOpenFirst={true}
                autoStartTranscribe={autoTranscribe}
              />
            ) : (
              <PostsGrid
                posts={posts}
                username={directMediaItem.username}
                autoOpenFirst={true}
              />
            )}
          </div>
        )}

        {/* Active Profile Results */}
        {profile && (
          <div className="w-full animate-fade-in overflow-x-clip">
            <ProfileHeader
              profile={profile}
              metadata={profileMetadata}
              isWatchlisted={watchlist.some((w) => w.username.toLowerCase() === profile.username.toLowerCase())}
              onToggleWatchlist={() => toggleWatchlist(profile)}
            />

            {/* If profile is private, show dedicated private notice and skip tabs */}
            {profile.isPrivate || tabError?.code === 'PRIVATE_ACCOUNT' ? (
              <div className="bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 rounded-2xl p-8 sm:p-14 text-center backdrop-blur-sm shadow-xs max-w-xl mx-auto my-6 overflow-hidden">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-amber-500/10 border-2 border-amber-500/20 text-amber-500 flex items-center justify-center mx-auto mb-4 shadow-inner">
                  <Lock className="w-8 h-8 sm:w-10 sm:h-10 text-amber-500 stroke-[1.75]" />
                </div>
                <h3 className="font-extrabold text-slate-900 dark:text-zinc-100 text-lg sm:text-xl mb-2 tracking-tight">
                  This Account is Private
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 max-w-md mx-auto leading-relaxed mb-6 break-words">
                  Follow @{profile.username} on Instagram to see their photos and videos.
                </p>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200 dark:border-zinc-700/50 text-xs text-slate-500 dark:text-zinc-400 flex items-center justify-center gap-2 max-w-sm mx-auto">
                  <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>InstaView only displays content from public Instagram accounts.</span>
                </div>

                {profile.avatarUrl && (
                  <div className="mt-6 pt-5 border-t border-slate-100 dark:border-zinc-800/80 flex flex-col items-center">
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mb-3">
                      Even on private profiles, the full-size profile picture (DP) can be viewed and saved in HD.
                    </p>
                    <a
                      href={getProxyDownloadUrl(profile.avatarUrl, `${profile.username}_profile_picture_hd.jpg`)}
                      download={`${profile.username}_profile_picture_hd.jpg`}
                      onClick={(e) =>
                        triggerDirectDownload(
                          e,
                          profile.avatarUrl!,
                          `${profile.username}_profile_picture_hd.jpg`
                        )
                      }
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-500/15 via-rose-500/15 to-amber-500/15 text-pink-600 dark:text-pink-400 border border-pink-500/30 hover:bg-pink-500/25 text-xs font-semibold transition-all shadow-xs cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download @{profile.username}&apos;s HD DP</span>
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <>
                <div id="viewer-tabs-anchor" />
                <TabsNav
                  activeTab={activeTab}
                  onTabChange={handleTabChange}
                  counts={{
                    stories: stories.length || undefined,
                    highlights: highlights.length || undefined,
                    posts: posts.length || undefined,
                    reels: reels.length || undefined,
                  }}
                />

                {/* Tab Loading Spinner */}
                {isLoadingTab && (
                  <div className="bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 rounded-2xl p-16 text-center text-slate-500 dark:text-zinc-400 flex flex-col items-center justify-center gap-3 backdrop-blur-sm shadow-xs">
                    <Loader2 className="w-8 h-8 animate-spin text-pink-500" />
                    <p className="text-sm font-semibold text-slate-900 dark:text-zinc-200">
                      Retrieving {activeTab} media anonymously...
                    </p>
                    <p className="text-xs text-slate-500 dark:text-zinc-500">Connecting to secure proxy mirror</p>
                  </div>
                )}

                {/* Tab Specific Notice / Error */}
                {!isLoadingTab && tabError && (
                  <div className="bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-10 text-center backdrop-blur-sm shadow-xs max-w-xl mx-auto my-4 w-full overflow-hidden">
                    <AlertCircle className="w-10 h-10 mx-auto text-amber-500 mb-3" />
                    <h3 className="font-bold text-slate-900 dark:text-zinc-100 text-base mb-1">
                      Content Notice
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-zinc-400 max-w-md mx-auto leading-relaxed break-words whitespace-normal">
                      {tabError.message}
                    </p>
                  </div>
                )}

                {/* Tab Content Display */}
                {!isLoadingTab && !tabError && (
                  <div>
                    {activeTab === 'stories' && (
                      <StoriesList
                        stories={stories}
                        username={searchedUsername}
                        onOpenInSite={(target) => handleSearch(target)}
                        onOpenPostOverlay={handleOpenPostOverlay}
                      />
                    )}
                    {activeTab === 'highlights' && (
                      <HighlightsViewer
                        highlights={highlights}
                        username={searchedUsername}
                        onOpenInSite={(target) => handleSearch(target)}
                        onOpenPostOverlay={handleOpenPostOverlay}
                      />
                    )}
                    {activeTab === 'posts' && (
                      <PostsGrid
                        posts={posts}
                        username={searchedUsername}
                        hasMore={Boolean(postsNextMaxId)}
                        isLoadingMore={isLoadingMorePosts}
                        onLoadMore={handleLoadMorePosts}
                      />
                    )}
                    {activeTab === 'reels' && (
                      <ReelsGrid
                        reels={reels}
                        username={searchedUsername}
                        hasMore={Boolean(reelsNextMaxId)}
                        isLoadingMore={isLoadingMoreReels}
                        onLoadMore={handleLoadMoreReels}
                      />
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Informational SEO & AEO Content Sections (Visible on Home & for Crawlers) */}
        {!profile && !isDirectMedia && (
          <div className="mt-12 space-y-16">
            {/* Page-Specific Deep Guide / Comparison Matrix (Eliminates Duplicate Page Boilerplate) */}
            {(!lang || lang === 'en') && <PageSeoGuide guideKey={guideKey} />}

            {/* Features Grid */}
            <section id="features">
              <div className="text-center mb-8">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {tUi.featuresHeading}
                </h2>
                <p className="text-sm text-slate-600 dark:text-zinc-400 mt-2 max-w-xl mx-auto">
                  {tUi.featuresSubheading}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    icon: <EyeOff className="w-6 h-6" />,
                    iconClass: 'bg-pink-500/10 text-pink-500 dark:text-pink-400 border-pink-500/20',
                    title: '100% Anonymous',
                    desc: 'Watch stories in stealth mode. The creator will never see your username in their viewer list. No traces or digital footprints left behind.',
                  },
                  {
                    icon: <HardDrive className="w-6 h-6" />,
                    iconClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
                    title: 'Offline Story Vault',
                    desc: 'Save disappearing 24-hour stories permanently to your device\u2019s private Vault. Re-watch video & photo stories anytime, even after expiration. 100% on-device storage.',
                  },
                  {
                    icon: <Bookmark className="w-6 h-6" />,
                    iconClass: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
                    title: 'Secret Watchlist',
                    desc: 'Bookmark your favorite profiles for instant 1-click stealth access without retyping usernames. Stored privately on your device with zero server tracking.',
                  },
                  {
                    icon: <Lock className="w-6 h-6" />,
                    iconClass: 'bg-rose-500/10 text-rose-500 dark:text-rose-400 border-rose-500/20',
                    title: 'Zero Login Required',
                    desc: 'Never risk your account. No Instagram credentials, passwords, or app installations needed. Browse all public accounts freely.',
                  },
                  {
                    icon: <Download className="w-6 h-6" />,
                    iconClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
                    title: 'Original HD Downloads',
                    desc: 'Save photos, reels, and stories in full original resolution (1080p and 4K MP4) directly to your device without quality compression.',
                  },
                  {
                    icon: <Smartphone className="w-6 h-6" />,
                    iconClass: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
                    title: 'All Devices & OS',
                    desc: 'Optimized for lightning-fast playback on iOS (iPhone/iPad), Android, macOS, Windows, and Linux. No app downloads required.',
                  },
                ].map((feat, idx) => {
                  const localized = nativeBlock?.featuresList?.[idx];
                  return (
                    <div
                      key={idx}
                      className="bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 p-6 rounded-2xl backdrop-blur-sm hover:border-slate-300 dark:hover:border-zinc-700 transition-all shadow-xs"
                    >
                      <div className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-4 ${feat.iconClass}`}>
                        {feat.icon}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                        {localized?.title || feat.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                        {localized?.description || feat.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* How It Works (HowTo 3 Steps) */}
            <section id="how-it-works" className="bg-slate-100/80 dark:bg-zinc-900/40 border border-slate-200 dark:border-zinc-800/80 rounded-3xl p-6 sm:p-10 backdrop-blur-sm">
              <div className="text-center mb-10">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {tUi.howToHeading}
                </h2>
                <p className="text-sm text-slate-600 dark:text-zinc-400 mt-2">
                  {tUi.howToSubheading}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    gradient: 'from-pink-600 to-rose-600 shadow-rose-950/20',
                    title: 'Enter Username',
                    desc: 'Type any public Instagram username into the search bar (e.g. cristiano) or paste the complete profile link.',
                  },
                  {
                    gradient: 'from-rose-600 to-amber-600 shadow-amber-950/20',
                    title: 'Select Stories or Reels',
                    desc: 'Browse active 24-hour Stories, permanent Highlights, timeline Posts, and Reels with interactive fullscreen previews.',
                  },
                  {
                    gradient: 'from-amber-600 to-emerald-600 shadow-emerald-950/20',
                    title: 'View & Download in HD',
                    desc: 'Watch videos smoothly without buffering. Click the Download icon to save original resolution files directly to your gallery or files.',
                  },
                ].map((step, idx) => {
                  const localizedStep = nativeBlock?.stepsList?.[idx];
                  return (
                    <div
                      key={idx}
                      className="flex flex-col items-center text-center p-6 rounded-2xl bg-white dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 shadow-xs"
                    >
                      <div className={`w-10 h-10 rounded-full bg-gradient-to-r ${step.gradient} text-white font-bold flex items-center justify-center mb-4 text-sm shadow-md`}>
                        {idx + 1}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                        {localizedStep?.title || step.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                        {localizedStep?.description || step.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Media Types Breakdown */}
            <section>
              <div className="text-center mb-8">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {tUi.mediaHeading}
                </h2>
                <p className="text-sm text-slate-600 dark:text-zinc-400 mt-2 max-w-xl mx-auto">
                  {tUi.mediaSubheading}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <Link href={`${langPrefix}/stories`} className="p-5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 shadow-xs hover:border-pink-500/40 transition-colors block">
                  <div className="flex items-center gap-2 mb-2">
                    <PlaySquare className="w-5 h-5 text-pink-500" />
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">Instagram {tNav.stories}</h3>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {nativeBlock?.mediaDescs?.[0] || 'Watch disappearing 24-hour photos and video stories without appearing in the viewer list.'}
                  </p>
                </Link>

                <Link href={`${langPrefix}/highlights`} className="p-5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 shadow-xs hover:border-amber-500/40 transition-colors block">
                  <div className="flex items-center gap-2 mb-2">
                    <Bookmark className="w-5 h-5 text-amber-500" />
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">Instagram {tNav.highlights}</h3>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {nativeBlock?.mediaDescs?.[1] || 'Access permanent archived story highlights and download full albums in HD without login.'}
                  </p>
                </Link>

                <Link href={`${langPrefix}/reels`} className="p-5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 shadow-xs hover:border-fuchsia-500/40 transition-colors block">
                  <div className="flex items-center gap-2 mb-2">
                    <Film className="w-5 h-5 text-fuchsia-500" />
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">Instagram {tNav.reels}</h3>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {nativeBlock?.mediaDescs?.[2] || 'Watch short videos in full screen with audio and download high-bitrate MP4s instantly.'}
                  </p>
                </Link>

                <Link href={`${langPrefix}/posts`} className="p-5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 shadow-xs hover:border-rose-500/40 transition-colors block">
                  <div className="flex items-center gap-2 mb-2">
                    <Grid className="w-5 h-5 text-rose-500" />
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">{tNav.posts} &amp; Carousels</h3>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {nativeBlock?.mediaDescs?.[3] || 'Browse timeline posts with captions, like counts, and multi-slide carousel albums.'}
                  </p>
                </Link>

                <Link href="/reel-transcriber" className="p-5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 shadow-xs hover:border-pink-500/40 transition-colors block">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="w-5 h-5 text-pink-500" />
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>Reel Transcriber</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-pink-500/10 text-pink-500 font-bold">AI</span>
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {nativeBlock?.mediaDescs?.[4] || 'Transcribe spoken dialogue into text and export time-coded .SRT subtitles automatically.'}
                  </p>
                </Link>

                <Link href={`${langPrefix}/profile-viewer`} className="p-5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800 shadow-xs hover:border-cyan-500/40 transition-colors block">
                  <div className="flex items-center gap-2 mb-2">
                    <Eye className="w-5 h-5 text-cyan-500" />
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">{tNav.profile} &amp; Full HD DP</h3>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {nativeBlock?.mediaDescs?.[5] || 'View public profiles anonymously or zoom and download 1080p DP for public & private accounts.'}
                  </p>
                </Link>
              </div>
            </section>

            {/* Comprehensive FAQ & Recently Asked Questions Accordion */}
            <section id="faq" className="max-w-4xl mx-auto w-full">
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs text-pink-600 dark:text-pink-400 font-semibold mb-2 shadow-2xs">
                  <HelpCircle className="w-3.5 h-3.5" />
                  {tUi.faqBadge}
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {tUi.faqHeading}
                </h2>
                <p className="text-sm text-slate-600 dark:text-zinc-400 mt-2">
                  {tUi.faqSubheading}
                </p>
              </div>

              <div className="space-y-3">
                {(nativeBlock?.faqsList || FAQ_ITEMS).map((faq, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div
                      key={idx}
                      className="border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 rounded-2xl overflow-hidden transition-colors hover:border-slate-300 dark:hover:border-zinc-700 shadow-xs"
                    >
                      <button
                        onClick={() => toggleFaq(idx)}
                        className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                      >
                        <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                          <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400 font-mono font-normal hidden sm:inline">
                            Q{idx + 1}
                          </span>
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`w-5 h-5 text-slate-400 dark:text-zinc-400 flex-shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-pink-500' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed border-t border-slate-100 dark:border-zinc-800/60 animate-fade-in">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Comprehensive SEO Footer */}
      <footer className="mt-auto border-t border-slate-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-950 py-12 px-4 sm:px-8 text-xs text-slate-500 dark:text-zinc-400 transition-colors">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            {/* Col 1: Brand & Summary */}
            <div className="space-y-3">
              <Link href="/" className="inline-flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-amber-500 via-rose-500 to-fuchsia-600 flex items-center justify-center">
                  <EyeOff className="w-3.5 h-3.5 text-white" strokeWidth={1.75} />
                </div>
                <span className="font-bold text-base text-slate-900 dark:text-white">
                  Insta<span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500">View</span>
                </span>
              </Link>
              <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                The fastest, 100% anonymous public Instagram viewer. Browse and download stories, highlights, posts, and reels in original HD quality without logging in.
              </p>
              <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold text-xs">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Zero Logins · Zero Footprints</span>
              </div>
            </div>

            {/* Col 2: Free Tools */}
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-zinc-200 mb-3 tracking-tight">{tUi.toolsHeading}</h4>
              <ul className="space-y-2">
                <li>
                  <Link href={`${langPrefix}/stories`} className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    Instagram {tNav.stories} Viewer
                  </Link>
                </li>
                <li>
                  <Link href={`${langPrefix}/highlights`} className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    Instagram {tNav.highlights} Viewer
                  </Link>
                </li>
                <li>
                  <Link href={`${langPrefix}/reels`} className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    Instagram {tNav.reels} Downloader
                  </Link>
                </li>
                <li>
                  <Link href="/reel-transcriber" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors flex items-center gap-1.5 font-semibold text-pink-600 dark:text-pink-400">
                    <span>Reel Transcriber (AI)</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-pink-500/10 border border-pink-500/20">NEW</span>
                  </Link>
                </li>
                <li>
                  <Link href={`${langPrefix}/posts`} className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    Instagram {tNav.posts} Viewer
                  </Link>
                </li>
                <li>
                  <Link href={`${langPrefix}/profile-viewer`} className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    {tNav.profile} Viewer
                  </Link>
                </li>
                <li>
                  <Link href={`${langPrefix}/story-saver`} className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    Story Saver Online
                  </Link>
                </li>
                <li>
                  <Link href={`${langPrefix}/instagram-to-mp4`} className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    Instagram to MP4 Converter
                  </Link>
                </li>
                <li>
                  <Link href="/dp-downloader" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    Instagram DP Downloader (HD)
                  </Link>
                </li>
                <li>
                  <Link href="/carousel-downloader" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    Carousel &amp; Bulk ZIP Saver
                  </Link>
                </li>
                <li>
                  <Link href="/reels-audio-downloader" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    Reels Audio Downloader (M4A)
                  </Link>
                </li>
                <li>
                  <Link href="/iganony" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    IGAnony Alternative
                  </Link>
                </li>
                <li>
                  <Link href="/ig-font-generator" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    IG Bio Font Generator
                  </Link>
                </li>
                <li>
                  <Link href="/ig-hashtag-generator" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    IG Hashtag Generator
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 3: Resources & Guides */}
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-zinc-200 mb-3 tracking-tight">{tUi.guidesHeading}</h4>
              <ul className="space-y-2">
                <li>
                  <Link href="/blog" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    Editorial Blog &amp; Guides
                  </Link>
                </li>
                <li>
                  <Link href="/instaview-vs-anonyig" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    InstaView vs AnonyIG
                  </Link>
                </li>
                <li>
                  <Link href="/instaview-vs-mollygram" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    InstaView vs Mollygram
                  </Link>
                </li>
                <li>
                  <Link href="/instaview-vs-inflact" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    InstaView vs Inflact
                  </Link>
                </li>
                <li>
                  <Link href="/instaview-vs-storiesig" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    InstaView vs StoriesIG
                  </Link>
                </li>
                <li>
                  <Link href="/instaview-vs-snapinsta" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    InstaView vs Snapinsta
                  </Link>
                </li>
                <li>
                  <Link href="/instaview-vs-storiesdown" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    InstaView vs StoriesDown
                  </Link>
                </li>
                <li>
                  <Link href="/instaview-vs-fastdl" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    InstaView vs FastDL
                  </Link>
                </li>
                <li>
                  <Link href="/instaview-vs-indown" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    InstaView vs InDown
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    Frequently Asked Questions
                  </Link>
                </li>
                <li>
                  <Link href="/#how-it-works" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    How Anonymous Viewing Works
                  </Link>
                </li>
                <li>
                  <Link href="/#features" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    Stealth Architecture & Speed
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 4: Legal & Privacy */}
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-zinc-200 mb-3 tracking-tight">{tUi.legalHeading}</h4>
              <ul className="space-y-2">
                <li>
                  <Link href="/remove-profile" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors font-medium text-rose-600 dark:text-rose-400">
                    Opt-Out (Remove Profile)
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <span className="text-slate-400 dark:text-zinc-500">
                    GDPR & CCPA Compliant
                  </span>
                </li>
                <li>
                  <span className="text-slate-400 dark:text-zinc-500">
                    Public Content Only
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Regional Languages Footer Bar (Feature-Matched Crawlable Links) */}
          {(() => {
            const parts = pathname.split('/').filter(Boolean);
            const strippedPath =
              parts.length > 0 && (SUPPORTED_LANGS as readonly string[]).includes(parts[0])
                ? parts.slice(1).join('/')
                : parts.join('/');
            const langFeatureSuffix = LOCALIZED_FEATURE_SLUGS.has(strippedPath) && strippedPath ? `/${strippedPath}` : '';

            return (
              <div className="py-6 border-t border-slate-200/80 dark:border-zinc-800/80 flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 text-xs text-slate-500 dark:text-zinc-400">
                <span className="font-semibold text-slate-700 dark:text-zinc-300">Languages:</span>
                {SUPPORTED_LANGS.map((l) => (
                  <Link
                    key={l}
                    href={`/${l}${langFeatureSuffix}`}
                    prefetch={true}
                    onClick={() => {
                      try {
                        localStorage.setItem('preferred_lang', l);
                        document.cookie = `preferred_lang=${l}; path=/; max-age=31536000; SameSite=Lax`;
                      } catch {
                        // ignore
                      }
                    }}
                    className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md hover:bg-slate-100 dark:hover:bg-zinc-800/50"
                  >
                    <span>{LANGUAGES[l].flag}</span>
                    <span>{LANGUAGES[l].name}</span>
                  </Link>
                ))}
              </div>
            );
          })()}

          <div className="pt-8 border-t border-slate-200 dark:border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-slate-500 dark:text-zinc-500 text-[11px]">
              &copy; 2026 InstaView. All rights reserved.
            </p>
            <p className="max-w-2xl text-center md:text-right text-[11px] text-slate-400 dark:text-zinc-500 leading-relaxed">
              <strong>Disclaimer:</strong> InstaView is an independent web utility and is not affiliated with, authorized, or endorsed by Instagram, Meta Platforms, Inc. All Instagram logos, trademarks, and registered trademarks displayed on this site are property of Meta Platforms, Inc.
            </p>
          </div>
        </div>
      </footer>

      {/* Offline Story Vault Modal */}
      <StoryVaultModal
        isOpen={showStoryVault}
        onClose={() => setShowStoryVault(false)}
      />

      {/* Secret Watchlist Modal (Centered Viewport Dialog) */}
      <WatchlistModal
        isOpen={showWatchlist}
        onClose={() => setShowWatchlist(false)}
        watchlist={watchlist}
        onSelectProfile={(user) => {
          setUsernameInput(user);
          handleSearch(user);
        }}
        onRemoveProfile={(p) => toggleWatchlist(p)}
        onClearWatchlist={() => {
          setWatchlist([]);
          try {
            localStorage.removeItem('instaview_watchlist');
          } catch {
            // ignore
          }
        }}
      />

      {/* In-Place Reposted Post / Reel Overlay Dialog */}
      <ResolvedMediaModal
        isOpen={overlayPostState.isOpen}
        isLoading={overlayPostState.isLoading}
        error={overlayPostState.error}
        shortcode={overlayPostState.shortcode}
        media={overlayPostState.media}
        onClose={() => setOverlayPostState((s) => ({ ...s, isOpen: false }))}
        onOpenProfile={(u) => handleSearch(u)}
      />
    </div>
  );
}
