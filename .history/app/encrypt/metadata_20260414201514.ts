import { Metadata } from 'next';
import { generatePageMetadata } from '../lib/seo';

export const metadata: Metadata = generatePageMetadata(
  'Encrypt Files Online',
  'Securely encrypt your files using military-grade AES-256 encryption. Fast, secure, and completely private encryption right in your browser.',
  '/encrypt'
);
