import { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

const DISALLOWED_PATHS = [
  '/admin/',
  '/api/',
  '/mesajlar/',
  '/profil/',
  '/listelerim/',
  '/mekan-ekle/',
  '/mekan-duzenle/',
];

const BLOCKED_BOTS = [
  'Reflectionbot',
  'GPTBot',
  'ChatGPT-User',
  'ClaudeBot',
  'anthropic-ai',
  'CCBot',
  'Bytespider',
  'Google-Extended',
  'Amazonbot',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      ...BLOCKED_BOTS.map((userAgent) => ({
        userAgent,
        disallow: '/',
      })),
      {
        userAgent: '*',
        allow: '/',
        disallow: DISALLOWED_PATHS,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}