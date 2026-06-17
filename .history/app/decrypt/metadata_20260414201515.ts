import { Metadata } from 'next';
import { generatePageMetadata } from '../lib/seo';

export const metadata: Metadata = generatePageMetadata(
  'Decrypt Files',
  'Decrypt your encrypted files with your password. Safe, secure, and instant decryption powered by AES-256-GCM encryption.',
  '/decrypt'
);
