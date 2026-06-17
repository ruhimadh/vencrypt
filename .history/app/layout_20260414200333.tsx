import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SecureStorageProvider } from "./lib/SecureStorageContext";
import { Toaster } from './components/Toaster';
import { AnimatedLayout } from "./components/AnimatedLayout";
import { Geist } from "next/font/google";

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: "Vencrypt",
  description: "Your encrypted, secure secret storage",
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
