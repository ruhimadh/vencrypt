import { Metadata } from 'next';
import { siteConfig } from './lib/seo';

export const metadata: Metadata = {
  title: siteConfig.title,
  description: siteConfig.description,
  keywords: ['encrypted storage', 'zero-knowledge', 'secure vault', 'AES-256', 'end-to-end encryption', 'file encryption', 'privacy'],
  canonical: siteConfig.url,
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    url: siteConfig.url,
    type: 'website',
    images: [
      {
        url: `${siteConfig.url}/og-image.png`,
        width: 1200,
        height: 630,
        alt: 'Vencrypt - Encrypted Storage',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.title,
    description: siteConfig.description,
    images: [`${siteConfig.url}/og-image.png`],
  },
};
