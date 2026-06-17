import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Vencrypt.in - Encrypted Storage',
    short_name: 'Vencrypt',
    description: 'Secure end-to-end encrypted storage for your sensitive data. Zero-knowledge architecture ensures only you can access your files.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    theme_color: '#000000',
    background_color: '#ffffff',
    categories: ['productivity', 'security'],
    screenshots: [
      {
        src: '/screenshot-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        form_factor: 'narrow',
      },
      {
        src: '/screenshot-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        form_factor: 'wide',
      },
    ],
    icons: [
      {
        src: '/favicon-16x16.png',
        sizes: '16x16',
        type: 'image/png',
      },
      {
        src: '/favicon-32x32.png',
        sizes: '32x32',
        type: 'image/png',
      },
      {
        src: '/favicon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/favicon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/maskable-icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      {
        name: 'Encrypt a File',
        short_name: 'Encrypt',
        description: 'Quickly encrypt your files',
        url: '/encrypt',
        icons: [
          {
            src: '/shortcut-encrypt.png',
            sizes: '96x96',
            type: 'image/png',
          },
        ],
      },
      {
        name: 'Access Your Vault',
        short_name: 'Vault',
        description: 'Open your secure vault',
        url: '/dashboard',
        icons: [
          {
            src: '/shortcut-vault.png',
            sizes: '96x96',
            type: 'image/png',
          },
        ],
      },
    ],
  };
}
