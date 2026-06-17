import { Metadata } from 'next';
import { generatePageMetadata } from '../lib/seo';

export const metadata: Metadata = generatePageMetadata(
  'Login',
  'Sign in to your Vencrypt vault. Your password is never stored or transmitted - only you can access your encrypted data.',
  '/login',
  undefined
);
