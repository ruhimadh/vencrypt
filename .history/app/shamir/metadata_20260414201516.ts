import { Metadata } from 'next';
import { generatePageMetadata } from '../lib/seo';

export const metadata: Metadata = generatePageMetadata(
  'Shamir Secret Sharing',
  'Split your encryption key into shares using Shamir Secret Sharing. Recover your key by combining the required shares. Perfect for backup and recovery.',
  '/shamir'
);
