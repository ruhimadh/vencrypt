import { Metadata, Viewport } from 'next';

// Base SEO configuration
export const siteConfig = {
  name: 'Vencrypt.in',
  title: 'Vencrypt – Zero-Knowledge Encrypted Storage',
  description: 'Secure end-to-end encrypted storage for your sensitive data. Zero-knowledge architecture ensures only you can access your files. AES-256-GCM encryption, Shamir secret sharing, and military-grade security.',
  url: 'https://vencrypt.in',
  image: '/og-image.png',
  locales: 'en_US',
  type: 'website',
  twitterHandle: '@vencryptin',
  twitterCreator: '@vencryptin',
};

// Generate metadata for any page
export function generatePageMetadata(
  title: string,
  description: string,
  path: string = '/',
  image?: string
): Metadata {
  const fullUrl = `${siteConfig.url}${path}`;
  const ogImage = image || siteConfig.image;

  return {
    title: `${title} | ${siteConfig.name}`,
    description,
    canonical: fullUrl,
    metadataBase: new URL(siteConfig.url),
    alternates: {
      canonical: fullUrl,
    },
    openGraph: {
      title: `${title} | ${siteConfig.name}`,
      description,
      url: fullUrl,
      siteName: siteConfig.name,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
          type: 'image/png',
        },
      ],
      locale: siteConfig.locales,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${siteConfig.name}`,
      description,
      images: [ogImage],
      creator: siteConfig.twitterCreator,
      site: siteConfig.twitterHandle,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    verification: {
      google: 'YOUR_GOOGLE_VERIFICATION_CODE', // Replace with actual code
      yandex: 'YOUR_YANDEX_VERIFICATION_CODE', // Replace with actual code
    },
    icons: {
      icon: '/favicon.ico',
      shortcut: '/favicon-16x16.png',
      apple: '/apple-touch-icon.png',
    },
  };
}

// Structured Data Schemas
export const schemas = {
  organization: {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    url: siteConfig.url,
    logo: `${siteConfig.url}/logo.png`,
    description: siteConfig.description,
    sameAs: [
      'https://twitter.com/vencryptin',
      'https://github.com/vencryptin',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Support',
      email: 'support@vencrypt.in',
    },
  },

  website: {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteConfig.url}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  },

  breadcrumb: (items: { name: string; url: string }[]) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }),

  faq: (faqs: { question: string; answer: string }[]) => ({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }),

  softwareApplication: {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.url,
    applicationCategory: 'SecurityApplication',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      ratingCount: '156',
    },
  },
};

// JSON-LD Script Tag Generator
export function generateJsonLd(schema: object): string {
  return JSON.stringify(schema);
}

// Keywords for SEO
export const keywords = {
  home: [
    'encrypted storage',
    'zero-knowledge encryption',
    'secure file storage',
    'end-to-end encryption',
    'cloud storage',
    'privacy',
    'vencrypt',
  ],
  encrypt: [
    'encrypt files',
    'file encryption',
    'secure encryption',
    'AES-256 encryption',
    'online encryption tool',
    'encrypt data online',
  ],
  decrypt: [
    'decrypt files',
    'file decryption',
    'decrypt encrypted data',
    'online decryption tool',
  ],
  shamir: [
    'Shamir secret sharing',
    'secret sharing scheme',
    'key recovery',
    'cryptographic key sharing',
  ],
  dashboard: [
    'file management',
    'secure storage management',
    'encrypted file vault',
    'personal data vault',
  ],
};
