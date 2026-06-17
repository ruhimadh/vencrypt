import { Metadata } from 'next';
import { generatePageMetadata, schemas, generateJsonLd } from '../lib/seo';

export const metadata: Metadata = generatePageMetadata(
  'FAQ - Frequently Asked Questions',
  'Get answers to common questions about Vencrypt encryption, security, privacy, and how our zero-knowledge vault works.',
  '/faq'
);

const faqData = [
  {
    question: 'What is Vencrypt?',
    answer: 'Vencrypt is a zero-knowledge, end-to-end encrypted cloud storage platform. It lets you securely store and manage sensitive data that runs entirely in your browser. Your password never leaves your device, so not even we can access your data.',
  },
  {
    question: 'Is my data really private?',
    answer: 'Yes, absolutely. Your files are encrypted on your device before they are sent to our servers. Since we never store your password, we cannot decrypt your data. It is mathematically impossible for us or anyone else to access your files without your password.',
  },
  {
    question: 'What encryption does Vencrypt use?',
    answer: 'Vencrypt uses industry-standard AES-256-GCM encryption. All encryption happens in your browser using the Web Crypto API. This is the same encryption standard used by governments and financial institutions.',
  },
  {
    question: 'What if I forget my password?',
    answer: 'Since we never store your password, we cannot reset it. However, you can download an encrypted backup of your password and store it safely. If you lose both your password and backup, your data is permanently inaccessible. This is intentional - it ensures maximum security.',
  },
  {
    question: 'Can you access my data?',
    answer: 'No. We use a zero-knowledge architecture where we only store your encrypted data. Without your password, the data is mathematically unreadable. We do not have access to your plaintext information.',
  },
  {
    question: 'Is my data synced across devices?',
    answer: 'Yes, your encrypted data is stored securely on our servers. You can access it from any device by using your password. Each device must use the same password to decrypt your vault.',
  },
  {
    question: 'What is Shamir Secret Sharing?',
    answer: 'Shamir Secret Sharing is a cryptographic technique that allows you to split your encryption key into multiple shares. You can set it so that a minimum number of shares can reconstruct your key. This is useful for backup and recovery scenarios.',
  },
  {
    question: 'How does the Emergency Kit work?',
    answer: 'The Emergency Kit generates a backup code that can help you recover access to your vault in case of emergency. Store this code securely in a safe place, such as a password manager or physical safe.',
  },
];

export default function FAQPage() {
  const faqSchema = schemas.faq(faqData);

  return (
    <div className="min-h-screen bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: generateJsonLd(faqSchema),
        }}
      />
      <div className="max-w-4xl mx-auto px-4 py-20">
        <h1 className="text-4xl font-bold mb-2">Frequently Asked Questions</h1>
        <p className="text-gray-600 mb-12">Get answers to common questions about Vencrypt security and privacy.</p>

        <div className="space-y-8">
          {faqData.map((faq, index) => (
            <div key={index} className="border-b pb-8">
              <h2 className="text-xl font-semibold mb-3 text-gray-900">{faq.question}</h2>
              <p className="text-gray-700 leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
