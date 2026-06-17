import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SecureStorageProvider } from "./lib/SecureStorageContext";
import { Toaster } from './components/Toaster';
import { AnimatedLayout } from "./components/AnimatedLayout";
import { Geist } from "next/font/google";

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

const siteUrl = "https://vencrypt.in";

export const metadata: Metadata = {
  title: "Vencrypt - Secure Encrypted Storage & Secret Vault",
  description: "Vencrypt - Secure encrypted storage for your secrets. Encrypt, decrypt, and manage sensitive data with military-grade encryption. Free online vault.",
  keywords: "encrypted storage, secure vault, encryption tool, secret storage, military-grade encryption",
  metadataBase: new URL(siteUrl),
  canonical: siteUrl,
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    title: "Vencrypt - Secure Encrypted Storage",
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
  return (
    <html lang="en" >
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
