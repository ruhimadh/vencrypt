import { Metadata } from 'next';
import { generatePageMetadata } from '../lib/seo';

export const metadata: Metadata = generatePageMetadata(
  'Privacy Policy',
  'Read our privacy policy to understand how Vencrypt protects your data and respects your privacy.',
  '/privacy'
);

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 py-20">
        <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
        <div className="prose prose-lg max-w-none">
          <h2 className="text-2xl font-semibold mt-8 mb-4">1. Introduction</h2>
          <p>
            Vencrypt.in ("we", "our", or "us") operates the Vencrypt encrypted storage service. This Privacy Policy explains our practices with respect to the collection, use, and disclosure of information.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">2. Zero-Knowledge Architecture</h2>
          <p>
            We employ a zero-knowledge architecture where your data is encrypted locally in your browser before being sent to our servers. We never have access to your unencrypted data or passwords. Your encryption keys remain on your device.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">3. Information We Collect</h2>
          <ul className="list-disc pl-6">
            <li>Email address (for account creation and recovery)</li>
            <li>Encrypted file metadata</li>
            <li>Usage analytics and performance metrics</li>
            <li>Device and browser information</li>
            <li>IP address and access logs (for security)</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-8 mb-4">4. How We Use Your Information</h2>
          <p>We use collected information to:</p>
          <ul className="list-disc pl-6">
            <li>Provide and maintain the service</li>
            <li>Improve performance and security</li>
            <li>Prevent fraud and abuse</li>
            <li>Comply with legal obligations</li>
            <li>Send service announcements</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-8 mb-4">5. Data Security</h2>
          <p>
            All data is encrypted using AES-256-GCM encryption. Data in transit is protected by HTTPS/TLS. We maintain regular security audits and follow industry best practices for data protection.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">6. Your Rights</h2>
          <p>You have the right to:</p>
          <ul className="list-disc pl-6">
            <li>Access your personal data</li>
            <li>Correct inaccurate data</li>
            <li>Request deletion of your account and data</li>
            <li>Opt-out of analytics</li>
            <li>Data portability</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-8 mb-4">7. Contact Us</h2>
          <p>
            For privacy-related questions, contact us at privacy@vencrypt.in
          </p>

          <p className="text-sm text-gray-600 mt-8">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
}
