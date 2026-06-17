import { Metadata } from 'next';
import { generatePageMetadata } from '../lib/seo';

export const metadata: Metadata = generatePageMetadata(
  'Emergency Kit',
  'Generate your emergency recovery kit. Save your backup code in a secure location for data recovery in case of emergencies.',
  '/emergency-kit'
);
