import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SecureStorageProvider } from "./lib/SecureStorageContext";
import { Toaster } from './components/Toaster';
import { AnimatedLayout } from "./components/AnimatedLayout";
import { Geist } from "next/font/google";

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

const siteUrl = "https://vencrypt.in";

export const metadata: Metadata = {
  title: "Vencrypt",
  description: "Vencrypt - Secure encrypted storage for your secrets. Encrypt, decrypt, and manage sensitive data with military-grade encryption. Free online vault.",
  keywords: "encrypted storage, secure vault, encryption tool, secret storage, military-grade encryption",
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: siteUrl,
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Vencrypt - Secure Encrypted Cloud Storage",
    description: "Secure encrypted storage for your secrets with military-grade encryption",
    url: siteUrl,
    siteName: "Vencrypt",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Vencrypt - Secure Encryption",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vencrypt - Secure Encrypted Storage",
    description: "Secure encrypted storage for your secrets with military-grade encryption",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Organization Schema
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Vencrypt',
    url: 'https://vencrypt.in',
    logo: 'https://vencrypt.in/logo.png',
    description: 'Secure encrypted storage and vault for your sensitive data',
  };

  // Website Schema
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Vencrypt',
    url: 'https://vencrypt.in',
  };

  return (
    <html lang="en" >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href="https://vencrypt.in" />
      </head>
      <body suppressHydrationWarning>
        <SecureStorageProvider>
          <AnimatedLayout>
            {children}
          </AnimatedLayout>
          <Toaster />
        </SecureStorageProvider>
      </body>
    </html>
  );
}
