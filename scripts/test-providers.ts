import { InstagramService } from '../lib/instagram/services/instagram.service';
import { DirectCrawlerProvider } from '../lib/instagram/providers/direct-crawler.provider';
import { DemoProvider } from '../lib/instagram/providers/demo.provider';
import { validateMediaUrl } from '../lib/utils/url';
import { pickSmallThumbnail } from '../lib/instagram/utils/media-candidates';
import { pickNextSlideKeys, SlideQueueEntry } from '../lib/instagram/utils/highlight-queue';
import { SUPPORTED_LANGS, LANGUAGES, getTranslations } from '../lib/i18n/translations';
import { NATIVE_BLOCKS } from '../lib/i18n/native-blocks';
import {
  getDirectImageUrl,
  getDirectMediaUrl,
  getProxyMediaUrl,
  getProxyDownloadUrl,
  isDirectMetaCdnUrl,
  inferDownloadMediaLabel,
} from '../lib/utils/media-url';
import {
  readStoredVideoMutedPreference,
  writeStoredVideoMutedPreference,
  playVideoWithAudioPreference,
} from '../lib/hooks/useVideoAudioPreference';
import {
  buildInstagramPostUrl,
  buildInstagramStoryUrl,
} from '../lib/utils/instagram-url';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildHowToJsonLd,
} from '../lib/seo/structured-data';

async function runTestSuite() {
  console.log('====================================================');
  console.log('   INSTA-VIEW BACKEND TEST SUITE & VERIFICATION   ');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, extra?: unknown) {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName}`, extra ?? '');
      failed++;
    }
  }

  // 1. Direct Live Crawler Provider (Live Public Instagram Profile)
  console.log('--- TEST GROUP 1: Direct Crawler Provider (Live Public SSR) ---');
  try {
    const crawler = new DirectCrawlerProvider();
    const liveProfile = await crawler.getProfile('instagram');
    
    assert(liveProfile.data.username === 'instagram', 'Live profile username matches');
    assert(Boolean(liveProfile.data.followers && liveProfile.data.followers > 100000000), `Live follower count retrieved (>100M): ${liveProfile.data.followers?.toLocaleString()}`);
    assert(Boolean(liveProfile.data.avatarUrl && liveProfile.data.avatarUrl.includes('cdninstagram.com')), `Live profile photo URL from Meta CDN: ${liveProfile.data.avatarUrl?.substring(0, 70)}...`);
    assert(Boolean(liveProfile.data.biography), `Live bio retrieved: "${liveProfile.data.biography}"`);
  } catch (err: unknown) {
    assert(false, 'Live crawler profile failed', err);
  }

  // 2. Demo Provider (Full Media Verification)
  console.log('\n--- TEST GROUP 2: Demo Provider (Media Verification) ---');
  try {
    const demo = new DemoProvider();

    // 2.1 Profile
    const demoProfile = await demo.getProfile('photography_daily');
    assert(demoProfile.data.username === 'photography_daily', 'Demo profile returns requested username');
    assert(demo.isDemo === true, 'Provider is flagged as demo');
    assert(demoProfile.notice?.includes('DEMO DATA') === true, 'Notice explicitly labels DEMO DATA');

    // 2.2 Stories
    const demoStories = await demo.getStories('photography_daily');
    assert(demoStories.data.length >= 3, `Demo stories returned: ${demoStories.data.length} items`);
    assert(demoStories.data.some((s) => s.type === 'video'), 'Stories include video media item');
    assert(demoStories.data.some((s) => s.type === 'image'), 'Stories include image media item');
    assert(Boolean(demoStories.data[0].url.startsWith('http')), 'Story URLs are valid HTTP(S) links');

    // 2.3 Highlights
    const demoHighlights = await demo.getHighlights('photography_daily');
    assert(demoHighlights.length >= 2, `Demo highlights returned: ${demoHighlights.length} albums`);
    assert(demoHighlights[0].items.length > 0, `Highlight album contains ${demoHighlights[0].items.length} items`);

    // 2.4 Posts (including Carousel & Video)
    const demoPosts = await demo.getPosts('photography_daily');
    assert(demoPosts.data.length >= 3, `Demo posts returned: ${demoPosts.data.length} posts`);
    const carouselPost = demoPosts.data.find((p) => p.type === 'carousel');
    assert(Boolean(carouselPost && carouselPost.carouselMedia && carouselPost.carouselMedia.length >= 3), 'Carousel post has multiple child media slides');
    const videoPost = demoPosts.data.find((p) => p.type === 'video');
    assert(Boolean(videoPost && videoPost.url.endsWith('.mp4')), 'Video post contains playable MP4 URL');

    // 2.5 Reels
    const demoReels = await demo.getReels('photography_daily');
    assert(demoReels.data.length >= 2, `Demo reels returned: ${demoReels.data.length} reels`);
    assert(Boolean(demoReels.data[0].audioTitle), `Reel contains audio title: "${demoReels.data[0].audioTitle}"`);
    assert(Boolean(demoReels.data[0].duration && demoReels.data[0].duration > 0), `Reel has valid duration: ${demoReels.data[0].duration}s`);
  } catch (err: unknown) {
    assert(false, 'Demo provider execution failed', err);
  }

  // 3. InstagramService (Cache, Proxy URL Generation & Metadata)
  console.log('\n--- TEST GROUP 3: Service Layer & Caching ---');
  try {
    const res1 = await InstagramService.getProfile('testuser', true);
    assert(res1.success === true, 'Service getProfile succeeded');
    assert(Boolean(res1.metadata?.isDemo), 'Service metadata correctly marks demo status');

    // Second call should hit in-memory cache
    const res2 = await InstagramService.getProfile('testuser', true);
    assert(res2.metadata?.executionTimeMs === 0, 'Cached request returned in 0ms');

    // Posts should have download URLs generated
    const postsRes = await InstagramService.getPosts('testuser', true);
    assert(Boolean(postsRes.data?.[0]?.downloadUrl?.includes('/api/media')), 'Post contains formatted /api/media download URL');
  } catch (err: unknown) {
    assert(false, 'Service layer test failed', err);
  }

  // 4. Security & SSRF Protection
  console.log('\n--- TEST GROUP 4: Security & SSRF Defense ---');
  const allowedTestUrl = 'https://scontent.cdninstagram.com/v/t51.2885-15/photo.jpg';
  try {
    const validated = validateMediaUrl(allowedTestUrl);
    assert(validated.hostname === 'scontent.cdninstagram.com', 'Valid Instagram CDN domain accepted');
  } catch {
    assert(false, 'Valid CDN domain was incorrectly blocked');
  }

  const blockedUrls = [
    'http://127.0.0.1:8080/admin',
    'http://localhost/secret',
    'http://169.254.169.254/latest/meta-data/',
    'http://192.168.1.1/router',
    'ftp://evil.com/file',
    'https://unauthorized-domain.evil.com/payload',
  ];

  for (const badUrl of blockedUrls) {
    try {
      validateMediaUrl(badUrl);
      assert(false, `SSRF check failed to block dangerous URL: ${badUrl}`);
    } catch {
      assert(true, `Dangerous URL properly blocked: ${badUrl}`);
    }
  }

  // 5. Thumbnail Candidate Selection (Highlights Grid Performance)
  console.log('\n--- TEST GROUP 5: Highlight Thumbnail Candidate Picker ---');
  const mixedVersions = [
    { url: 'https://cdn.example.com/1290.jpg', width: 1290, height: 2293 },
    { url: 'https://cdn.example.com/480.jpg', width: 480, height: 853 },
    { url: 'https://cdn.example.com/320.jpg', width: 320, height: 568 },
    { url: 'https://cdn.example.com/320sq.jpg', width: 320, height: 320 },
    { url: 'https://cdn.example.com/150sq.jpg', width: 150, height: 150 },
  ];
  assert(
    pickSmallThumbnail(mixedVersions, 'https://cdn.example.com/1290.jpg') === 'https://cdn.example.com/320.jpg',
    'Selects portrait 320px thumbnail over full 1290px and square crops'
  );
  assert(
    pickSmallThumbnail(
      [{ url: 'https://cdn.example.com/video.mp4' }],
      'https://cdn.example.com/video-cover-640.jpg'
    ) === 'https://cdn.example.com/video-cover-640.jpg',
    'Ignores .mp4 stream candidates and preserves JPEG video cover fallback'
  );
  assert(
    pickSmallThumbnail(
      [
        { url: 'https://cdn.example.com/1080.jpg', width: 1080, height: 1920 },
        { url: 'https://cdn.example.com/720.jpg', width: 720, height: 1280 },
      ],
      'https://cdn.example.com/1080.jpg'
    ) === 'https://cdn.example.com/720.jpg',
    'Falls back to smallest available image >= 150px when none in 240-480px range'
  );

  // 6. Visible-First Highlight Thumbnail Queue
  console.log('\n--- TEST GROUP 6: Visible-First Thumbnail Queue ---');
  const queueSample: SlideQueueEntry[] = [
    { key: 's0', index: 0, hasThumb: true, visible: true, near: true, status: 'pending' },
    { key: 's1', index: 1, hasThumb: true, visible: true, near: true, status: 'pending' },
    { key: 's2', index: 2, hasThumb: true, visible: false, near: true, status: 'pending' },
    { key: 's3', index: 3, hasThumb: true, visible: false, near: false, status: 'pending' },
  ];
  const pass1 = pickNextSlideKeys(queueSample, 4, 3);
  assert(
    pass1.length === 2 && pass1[0] === 's0' && pass1[1] === 's1',
    'Loads only on-screen visible slides first without touching below-fold lookahead'
  );

  queueSample[0].status = 'loading';
  queueSample[1].status = 'done';
  assert(
    pickNextSlideKeys(queueSample, 4, 3).length === 0,
    'Waits until every visible slide settles before preloading lookahead slides'
  );

  queueSample[0].status = 'done';
  const pass3 = pickNextSlideKeys(queueSample, 4, 3);
  assert(
    pass3.length === 1 && pass3[0] === 's2',
    'Starts loading just-below lookahead slide once all visible slides finish, leaving off-screen s3 untouched'
  );

  // 7. i18n Completeness Across All Supported Languages
  console.log('\n--- TEST GROUP 7: 25-Language i18n Coverage ---');
  assert(SUPPORTED_LANGS.length === 25, `Supports 25 languages (${SUPPORTED_LANGS.length})`);
  const missingTrans = SUPPORTED_LANGS.filter(
    (l) => !LANGUAGES[l] || !getTranslations(l)?.home?.metaTitle
  );
  assert(missingTrans.length === 0, 'Every supported language has metadata & translations');

  const missingNative = SUPPORTED_LANGS.filter(
    (l) =>
      l !== 'en' &&
      (!NATIVE_BLOCKS[l] ||
        !NATIVE_BLOCKS[l]?.labels?.top50Title ||
        (NATIVE_BLOCKS[l]?.featuresList?.length || 0) < 6)
  );
  assert(missingNative.length === 0, 'Every non-English language has full native UI blocks & FAQs');

  // 8. Direct Meta CDN Image Helper & Proxy Fallback
  console.log('\n--- TEST GROUP 8: Direct Meta CDN URL Helper ---');
  const igCdnUrl = 'https://scontent-iad3-1.cdninstagram.com/v/t51.2885-15/sample.jpg';
  const fbCdnUrl = 'https://instagram.fdel11-2.fna.fbcdn.net/v/t51.2885-15/sample.jpg';
  const externalImgUrl = 'https://images.unsplash.com/photo-12345';
  assert(
    getDirectImageUrl(igCdnUrl) === igCdnUrl,
    'Returns cdninstagram.com HTTPS URLs directly without proxying'
  );
  assert(
    getDirectImageUrl(fbCdnUrl) === fbCdnUrl,
    'Returns fbcdn.net HTTPS URLs directly without proxying'
  );
  assert(
    getDirectImageUrl(externalImgUrl) === `/api/media?url=${encodeURIComponent(externalImgUrl)}`,
    'Proxies non-Meta HTTPS URLs via /api/media'
  );
  assert(
    getProxyMediaUrl(igCdnUrl) === `/api/media?url=${encodeURIComponent(igCdnUrl)}`,
    'getProxyMediaUrl wraps raw CDN URL in /api/media'
  );
  const igVideoUrl = 'https://instagram.fmex15-1.fna.fbcdn.net/v/t50.2886-16/reel.mp4';
  assert(
    isDirectMetaCdnUrl(igVideoUrl) && getDirectMediaUrl(igVideoUrl) === igVideoUrl,
    'Streams Meta CDN MP4 video URLs directly without proxying'
  );
  assert(
    !isDirectMetaCdnUrl(externalImgUrl),
    'Rejects non-Meta CDN host from direct client download shortcut'
  );
  assert(
    getProxyDownloadUrl(igVideoUrl, 'reel.mp4', true).includes('&audioOnly=true&filename=reel.mp4'),
    'getProxyDownloadUrl includes download, audioOnly, and encoded filename params'
  );
  assert(
    inferDownloadMediaLabel('clip.mp4') === 'video' &&
      inferDownloadMediaLabel('track.m4a') === 'audio' &&
      inferDownloadMediaLabel('photo.jpg') === 'image',
    'inferDownloadMediaLabel identifies video, audio, and image filenames for download toast feedback'
  );

  // 9. Persistent Global Video Audio Preference (Unmuted by Default)
  console.log('\n--- TEST GROUP 9: Persistent Video Audio Preference ---');
  assert(
    readStoredVideoMutedPreference() === false,
    'Defaults video playback audio to unmuted (false)'
  );
  writeStoredVideoMutedPreference(true);
  assert(
    readStoredVideoMutedPreference() === true,
    'Persists muted=true preference across modules and views'
  );
  writeStoredVideoMutedPreference(false);
  assert(
    readStoredVideoMutedPreference() === false,
    'Restores unmuted=false preference when user re-enables sound'
  );

  // Mock AbortError vs NotAllowedError on playVideoWithAudioPreference
  let syncedAbortMuted = false;
  const abortVideoObj = {
    muted: false,
    play: async () => {
      const err = new Error('The play() request was interrupted');
      err.name = 'AbortError';
      throw err;
    },
  };
  await playVideoWithAudioPreference(abortVideoObj as unknown as HTMLVideoElement, false, (m) => {
    syncedAbortMuted = m;
  });
  assert(
    abortVideoObj.muted === false && syncedAbortMuted === false,
    'AbortError preserves unmuted state and keeps icon synced with unmuted audio'
  );

  let syncedBlockedMuted = false;
  let blockedCalls = 0;
  const blockedVideoObj: { muted: boolean; play: () => Promise<void> } = {
    muted: false,
    play: async () => {
      blockedCalls++;
      if (blockedCalls === 1) {
        const err = new Error('Autoplay with sound blocked');
        err.name = 'NotAllowedError';
        throw err;
      }
    },
  };
  const blockedOk = await playVideoWithAudioPreference(
    blockedVideoObj as unknown as HTMLVideoElement,
    false,
    (m) => {
      syncedBlockedMuted = m;
    }
  );
  assert(
    blockedOk && blockedVideoObj.muted && syncedBlockedMuted,
    'NotAllowedError falls back to muted playback and updates icon to match'
  );

  // 10. Instagram Permalink & Story/Highlight Source Link Builders
  console.log('\n--- TEST GROUP 10: Instagram Open-In-App URL Builders ---');
  assert(
    buildInstagramPostUrl({ shortcode: 'DgdB5BjNPp0' }) === 'https://www.instagram.com/p/DgdB5BjNPp0/',
    'Builds direct Instagram post URL from shortcode'
  );
  assert(
    buildInstagramPostUrl({ shortcode: 'DgdXP7MBPFz', isReel: true }) ===
      'https://www.instagram.com/reel/DgdXP7MBPFz/',
    'Builds direct Instagram reel URL from shortcode'
  );
  assert(
    buildInstagramPostUrl({
      permalink: 'https://evil.example.com/phish',
      shortcode: 'DgdB5BjNPp0',
    }) === 'https://www.instagram.com/p/DgdB5BjNPp0/',
    'Ignores non-instagram.com permalinks and falls back cleanly to safe shortcode URL'
  );
  assert(
    buildInstagramStoryUrl({ username: 'instagram', storyId: '4043403661298647110' }) ===
      'https://www.instagram.com/stories/instagram/4043403661298647110/',
    'Builds direct Instagram story URL from username and numeric story ID'
  );
  assert(
    buildInstagramStoryUrl({ highlightId: 'highlight:18124071304697478' }) ===
      'https://www.instagram.com/stories/highlights/18124071304697478/',
    'Builds Instagram highlight URL stripping highlight: prefix'
  );
  assert(
    buildInstagramStoryUrl({ username: 'k_evin_thomas', storyId: 'story_0' }) ===
      'https://www.instagram.com/k_evin_thomas/',
    'Falls back to profile URL for synthetic story IDs'
  );

  // 11. SEO Structured Data & SERP Title/Description Length Budgets
  console.log('\n--- TEST GROUP 11: SEO Schemas & SERP Snippets ---');
  const bc = buildBreadcrumbJsonLd([
    { name: 'InstaView', path: '/' },
    { name: 'Deutsch', path: '/de' },
    { name: 'Highlights', path: '/de/highlights' },
  ]);
  assert(
    bc['@type'] === 'BreadcrumbList' && bc.itemListElement.length === 3,
    'buildBreadcrumbJsonLd generates 3-level BreadcrumbList schema'
  );
  const faqSchema = buildFaqJsonLd([{ question: 'Q?', answer: 'A.' }], 'de');
  assert(
    faqSchema['@type'] === 'FAQPage' && faqSchema.inLanguage === 'de',
    'buildFaqJsonLd preserves inLanguage for localized rich schema'
  );
  const howToSchema = buildHowToJsonLd({
    name: 'HowTo',
    description: 'Desc',
    steps: [{ name: 'Step 1', text: 'Do' }],
    inLanguage: 'pt',
  });
  assert(
    howToSchema['@type'] === 'HowTo' && howToSchema.inLanguage === 'pt',
    'buildHowToJsonLd preserves inLanguage and steps'
  );

  const gscPriorityLangs = ['en', 'pt', 'de', 'es', 'fr', 'tr', 'ru', 'id'] as const;
  const sectionKeys = [
    'home',
    'stories',
    'highlights',
    'reels',
    'posts',
    'profileViewer',
    'storySaver',
    'instagramToMp4',
  ] as const;
  const oversizedSnippets: string[] = [];
  for (const l of gscPriorityLangs) {
    const tr = getTranslations(l);
    for (const sk of sectionKeys) {
      const tLen = tr[sk].metaTitle.length;
      const dLen = tr[sk].metaDescription.length;
      if (tLen > 60 || dLen > 155) {
        oversizedSnippets.push(`${l}.${sk} (title:${tLen}, desc:${dLen})`);
      }
    }
  }
  assert(
    oversizedSnippets.length === 0,
    `All priority GSC locales fit <=60c title & <=155c description (${oversizedSnippets.join(', ') || 'all within budget'})`
  );

  // Summary
  console.log('\n====================================================');
  console.log(`TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('====================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runTestSuite();
