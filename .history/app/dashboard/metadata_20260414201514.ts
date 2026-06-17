import { Metadata } from 'next';
import { generatePageMetadata } from '../lib/seo';

export const metadata: Metadata = generatePageMetadata(
  'Dashboard',
  'Manage your encrypted files, upload new data, and control your secure vault. View storage usage and file permissions in one place.',
  '/dashboard'
);
