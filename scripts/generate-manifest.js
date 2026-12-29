#!/usr/bin/env node
/* eslint-disable */
// 根據 SITE_NAME 動態產生完整 PWA manifest.json

const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const publicDir = path.join(projectRoot, 'public');
const manifestPath = path.join(publicDir, 'manifest.json');

const siteName = process.env.SITE_NAME || 'MoonTV';

const manifestTemplate = {
  id: '/',
  name: `${siteName} — 無廣告影音串流劇院`,
  short_name: siteName,
  description:
    '現代化、完全無廣告的動漫與戲劇串流播放平台，支援電腦、平板與手機 RWD 與 PWA 安裝。',
  lang: 'zh-Hant-TW',
  start_url: '/?source=pwa',
  scope: '/',
  display: 'standalone',
  display_override: ['window-controls-overlay', 'standalone'],
  orientation: 'any',
  theme_color: '#0b0d11',
  background_color: '#0b0d11',
  categories: ['entertainment', 'video'],
  shortcuts: [
    {
      name: '動漫列表',
      short_name: '動漫',
      description: '瀏覽最新與熱門動漫片庫',
      url: '/douban?type=anime',
      icons: [
        { src: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      ],
    },
    {
      name: '戲劇列表',
      short_name: '戲劇',
      description: '瀏覽韓劇、日劇、美劇與陸劇',
      url: '/douban?type=tv',
      icons: [
        { src: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      ],
    },
    {
      name: '電影列表',
      short_name: '電影',
      description: '瀏覽高分與最新電影',
      url: '/douban?type=movie',
      icons: [
        { src: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      ],
    },
    {
      name: '全站搜尋',
      short_name: '搜尋',
      description: '快速搜尋動漫、戲劇與電影',
      url: '/search',
      icons: [
        { src: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      ],
    },
  ],
  icons: [
    {
      src: '/icons/icon-192x192.png',
      sizes: '192x192',
      type: 'image/png',
      purpose: 'any',
    },
    {
      src: '/icons/icon-192x192.png',
      sizes: '192x192',
      type: 'image/png',
      purpose: 'maskable',
    },
    {
      src: '/icons/icon-256x256.png',
      sizes: '256x256',
      type: 'image/png',
      purpose: 'any',
    },
    {
      src: '/icons/icon-384x384.png',
      sizes: '384x384',
      type: 'image/png',
      purpose: 'any',
    },
    {
      src: '/icons/icon-512x512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'any',
    },
    {
      src: '/icons/icon-512x512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
  ],
};

try {
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifestTemplate, null, 2));
  console.log(`✅ Generated PWA manifest.json with site name: ${siteName}`);
} catch (error) {
  console.error('❌ Error generating manifest.json:', error);
  process.exit(1);
}
