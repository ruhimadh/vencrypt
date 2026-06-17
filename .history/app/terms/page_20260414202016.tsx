import { Metadata } from 'next';
import { generatePageMetadata } from '../lib/seo';

export const metadata: Metadata = generatePageMetadata(
  'Terms of Service',
  'Read the terms of service for Vencrypt encrypted storage. Understand your rights and responsibilities.',
  '/terms'
);

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 py-20">
        <h1 className="text-4xl font-bold mb-8">Terms of Service</h1>
        <div className="prose prose-lg max-w-none">
          <h2 className="text-2xl font-semibold mt-8 mb-4">1. Acceptance of Terms</h2>
          <p>
            By accessing and using Vencrypt.in, you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">2. Use License</h2>
          <p>
            Permission is granted to temporarily download one copy of the materials (information or software) on Vencrypt.in for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:
          </p>
          <ul className="list-disc pl-6">
            <li>Modify or copy the materials</li>
            <li>Use the materials for any commercial purpose or for any public display</li>
            <li>Attempt to decompile or reverse engineer any software</li>
            <li>Remove any copyright or other proprietary notations</li>
            <li>Transmit the materials to any other person or "mirror" the materials on any other server</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-8 mb-4">3. Disclaimer</h2>
          <p>
            The materials on Vencrypt.in are provided on an 'as is' basis. We make no warranties, expressed or implied, and hereby disclaim and negate all other warranties including, without limitation, implied warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of intellectual property or other violation of rights.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">4. Limitations</h2>
          <p>
            In no event shall Vencrypt.in or its suppliers be liable for any damages (including, without limitation, damages for loss of data or profit, or due to business interruption) arising out of the use or inability to use the materials on Vencrypt.in.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">5. Accuracy of Materials</h2>
          <p>
            The materials appearing on Vencrypt.in could include technical, typographical, or photographic errors. We do not warrant that any of the materials on Vencrypt.in are accurate, complete, or current.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">6. Limitations on Use</h2>
          <p>You agree not to:</p>
          <ul className="list-disc pl-6">
            <li>Harass or cause distress or inconvenience to any person</li>
            <li>Transmit obscene or offensive content</li>
            <li>Disrupt normal flow of dialogue within Vencrypt.in</li>
            <li>Attempt unauthorized access to our systems</li>
            <li>Use the service for illegal activities</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-8 mb-4">7. Modifications</h2>
          <p>
            We may revise these terms of service at any time without notice. By using this website, you are agreeing to be bound by the then current version of these terms of service.
          </p>

          <h2 className="text-2xl font-semibold mt-8 mb-4">8. Governing Law</h2>
          <p>
            These terms and conditions are governed by and construed in accordance with the laws of India, and you irrevocably submit to the exclusive jurisdiction of the courts in that location.
          </p>

          <p className="text-sm text-gray-600 mt-8">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
}
