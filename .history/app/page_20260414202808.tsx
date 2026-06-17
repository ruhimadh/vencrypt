'use client';
import type { Metadata } from 'next';
import { useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Accordion } from './lib/ui/accordion';

export const metadata: Metadata = {
    title: "Vencrypt - Free Online Encryption & Secure Storage",
    description: "Encrypt your data with military-grade encryption. Free online vault for secure storage of passwords, files, and secrets. Zero-knowledge encryption.",
    keywords: "encryption tool, secure storage, online vault, password manager, file encryption",
    openGraph: {
        title: "Vencrypt - Free Online Encryption",
        description: "Encrypt your data securely with military-grade encryption",
    },
};

const PadlockAnimation = dynamic(() => import('./components/PadlockAnimation'), { ssr: false });

/* ── Static data hoisted outside component to avoid re-creation on every render ── */

const FAQ_ITEMS = [
    {
        id: 'q1',
        title: 'What is VenCrypt?',
        content: 'VenCrypt is a zero-knowledge, end-to-end encrypted  cloud storage platform. It lets you securely store and manage sensitive data—files, notes,  that runs entirely in your browser. Your password never leaves your device, so not even we can access your data. VenCrypt is built for people who believe privacy is a right, not a feature.',
    },
    {
        id: 'q2',
        title: 'Can anyone see my files?',
        content: 'No, absolutely not. Your files are locked on your own computer or phone before they are ever sent to us. Because we never ask for or store your password, we don\'t have the key to open them. We cannot read your documents, see your photos, or hand your data over to anyone else. It is mathematically impossible.',
    },
    {
        id: 'q3',
        title: 'What happens if I forget my password? Can you reset it?',
        content: 'Because we never store your password, we cannot reset it for you. Your password is the one and only key that can unlock your files. If you lose it, your files will remain locked forever. We designed it this way on purpose so that nobody\u2014not even our own engineers\u2014can bypass your security. However, we do provide a feature to help you: you can download a backup of your password as a file and store it somewhere safe. That is the only recovery method available. If you lose both your password and the backup, your data is gone permanently. Please keep your password safe!',
    },
    {
        id: 'q4',
        title: 'Why do I have to type my password again if I refresh the page?',
        content: 'This is one of our strongest security features. Most websites save your password in your browser\'s background memory, which makes it an easy target for hackers. We refuse to do that. The moment you refresh the page or close the tab, your device instantly \u201Cforgets\u201D your password. It might take an extra second to type it again, but it guarantees your key is never left lying around.',
    },
    {
        id: 'q5',
        title: 'How do I know my files haven\'t been secretly altered or corrupted?',
        content: 'Every time you lock a file, our system places a unique, invisible \u201Cdigital seal\u201D on it. When you go to download and open your file later, the app automatically checks that seal. If even a tiny drop of your data was changed by a glitch or a bad actor, the seal will break and the app will instantly warn you. You will always know your data is exactly how you left it.',
    },
    {
        id: 'q6',
        title: 'How does Vault protect my data?',
        content: 'Vault uses AES-256-GCM encryption entirely in your browser. Your data is encrypted before it ever leaves your device, and your encryption key is never sent to our servers. Only the encrypted ciphertext is stored.',
    },
    {
        id: 'q7',
        title: 'Can Vault access my data?',
        content: 'No. We employ a zero-knowledge architecture, meaning we can only store and return your encrypted data. Without your password, the data is mathematically unreadable. We have no access to your plaintext information.',
    },
    {
        id: 'q8',
        title: 'Is my data synced across devices?',
        content: 'Yes, your encrypted data is stored securely on our servers and can be accessed from any device. Only you can decrypt it with your password. Each device must use the same password to access and decrypt your vault.',
    },
];

export default function Home() {
    const progressRef = useRef<HTMLDivElement>(null);
    const hintRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let animH = 4 * window.innerHeight;

        const onScroll = () => {
            const pastAnim = window.scrollY > animH;

            // Hide hint + progress bar when past the animation section
            if (hintRef.current) {
                hintRef.current.style.opacity = pastAnim ? '0' : '';
                hintRef.current.style.visibility = pastAnim ? 'hidden' : '';
            }
            if (progressRef.current) {
                progressRef.current.style.opacity = pastAnim ? '0' : '1';
                progressRef.current.style.visibility = pastAnim ? 'hidden' : 'visible';
            }
        };

        const onResize = () => { animH = 4 * window.innerHeight; };

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onResize, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onResize);
        };
    }, []);

    return (
        <>
            {/* Scrollable height for the 3D stage */}
            <div style={{ height: '500vh', background: '#ffffff' }} />

            {/* ── Content section — sits below animation, no 3D interference ── */}
            <div style={{ position: 'relative', zIndex: 5, background: '#fff' }}>

                {/* Full-width top rule */}
                <div style={{ height: '1px', background: '#e8e8e8' }} />

                {/* Intro block */}
                <div className="vault-intro">
                    <p style={{
                        fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.28em',
                        textTransform: 'uppercase', color: 'rgba(0,0,0,0.30)',
                        marginBottom: '1.8rem', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', gap: '0.75rem',
                    }}>
                        <span style={{ display: 'inline-block', width: '24px', height: '1px', background: 'rgba(0,0,0,0.20)' }} />
                        How it works
                        <span style={{ display: 'inline-block', width: '24px', height: '1px', background: 'rgba(0,0,0,0.20)' }} />
                    </p>
                    <h2 style={{
                        fontSize: 'clamp(1.9rem, 3.8vw, 3rem)', fontWeight: 300,
                        letterSpacing: '-0.01em', color: '#000', lineHeight: 1.18,
                        marginBottom: '1.6rem',
                    }}>
                        Encrypted before it<br />ever leaves your device.
                    </h2>
                    <p style={{
                        fontSize: '0.975rem', color: 'rgba(0,0,0,0.45)', lineHeight: 1.85,
                        marginBottom: '2.8rem',
                    }}>
                        The Vault uses AES-256-GCM encryption entirely in your browser.
                        Your master key is derived from your password and
                        is never transmitted &mdash; not even to us.
                    </p>
                    <Link href="/login">
                        <button className="vault-btn">
                            Open the Vault
                        </button>
                    </Link>
                </div>

                {/* FAQ Section */}
                <div style={{ maxWidth: '1040px', margin: '0 auto', padding: '4rem 2rem' }}>
                    <p style={{
                        fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.28em',
                        textTransform: 'uppercase', color: 'rgba(0,0,0,0.30)',
                        marginBottom: '1.8rem', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', gap: '0.75rem',
                    }}>
                        <span style={{ display: 'inline-block', width: '24px', height: '1px', background: 'rgba(0,0,0,0.20)' }} />
                        FAQ
                        <span style={{ display: 'inline-block', width: '24px', height: '1px', background: 'rgba(0,0,0,0.20)' }} />
                    </p>
                    <h2 style={{
                        fontSize: 'clamp(1.5rem, 2.5vw, 2.2rem)', fontWeight: 300,
                        letterSpacing: '-0.01em', color: '#000', lineHeight: 1.18,
                        marginBottom: '3rem', textAlign: 'center',
                    }}>
                        Frequently Asked Questions
                    </h2>
                    <Accordion items={FAQ_ITEMS} />
                </div>

                {/* Full-width rule */}
                <div style={{ height: '1px', background: '#f0f0f0' }} />

                <footer style={{ padding: '2.8rem 2rem', textAlign: 'center' }}>
                    <p style={{
                        fontSize: '0.6rem', fontWeight: 800, letterSpacing: '0.36em',
                        textTransform: 'uppercase', color: 'black',
                    }}>
                        The Vault &mdash; Built with absolute security
                    </p>
                </footer>
            </div>

            {/* Progress bar */}
            <div
                ref={progressRef}
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    height: '1.5px',
                    background: '#000',
                    zIndex: 50,
                    width: '0%',
                    transition: 'width 0.1s linear',
                }}
            />

            {/* 3D Canvas */}
            <PadlockAnimation
                progressRef={progressRef}
                hintRef={hintRef}
            />



            {/* Top navigation */}
            <nav className="vault-nav">
                <span
                    style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        letterSpacing: '0.52em',
                        textTransform: 'uppercase',
                        color: '#000',
                    }}
                >
                    vencrypt
                </span>

                <Link href="/login">
                    <button className="vault-btn vault-btn--nav">
                        GET STARTED
                    </button>
                </Link>
            </nav>

            {/* Scroll hint */}
            <div
                ref={hintRef}
                className='text-color-black'
                style={{
                    position: 'fixed',
                    bottom: '5%',
                    width: '100%',
                    textAlign: 'center',
                    zIndex: 10,
                    fontSize: '0.62rem',
                    fontWeight: 700,
                    letterSpacing: '0.44em',
                    color: '#000',
                    pointerEvents: 'none',

                }}
            >
                SCROLL TO UNLOCK
            </div>

            <style>{`
                /* ── Nav ── */
                .vault-nav {
                    position: fixed;
                    top: 0; left: 0; right: 0;
                    z-index: 40;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 1.4rem 2.5rem;
                }

                /* ── Intro section ── */
                .vault-intro {
                    max-width: 640px;
                    margin: 0 auto;
                    padding: 7rem 2rem 5rem;
                    text-align: center;
                }

                /* ── Feature grid ── */
                .vault-feature-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    border-left: 1px solid #f0f0f0;
                }
                .vault-card {
                    border-right: 1px solid #f0f0f0;
                    border-bottom: 1px solid #f0f0f0;
                    border-top: 1px solid #f0f0f0;
                    padding: 3rem 2.5rem;
                }

                /* ── Buttons (CSS hover instead of JS handlers) ── */
                .vault-btn {
                    font-size: 0.65rem; font-weight: 700; letter-spacing: 0.22em;
                    text-transform: uppercase; color: #fff; background: #000;
                    border: 1px solid #000; border-radius: 2px;
                    padding: 0.8rem 2.4rem; cursor: pointer;
                    transition: background 0.18s, color 0.18s;
                }
                .vault-btn:hover {
                    background: #fff; color: #000;
                }
                .vault-btn--nav {
                    font-size: 0.66rem; letter-spacing: 0.24em;
                    padding: 0.55rem 1.7rem;
                    transition: background 0.2s, color 0.2s;
                }

                /* ── Animations ── */
                @keyframes vaultPulse {
                    0%, 100% { opacity: 0.1; transform: translateY(0px); }
                    50%       { opacity: 0.5; transform: translateY(-4px); }
                }

                /* ── Tablet ≤ 900px ── */
                @media (max-width: 900px) {
                    .vault-nav {
                        padding: 1.1rem 1.8rem;
                    }
                    .vault-intro {
                        padding: 5rem 2rem 4rem;
                    }
                    .vault-feature-grid {
                        grid-template-columns: repeat(2, 1fr);
                    }
                    .vault-card {
                        padding: 2.4rem 2rem;
                    }
                }

                /* ── Mobile ≤ 600px ── */
                @media (max-width: 600px) {
                    .vault-nav {
                        padding: 1rem 1.2rem;
                        background: rgba(255,255,255,0.97);
                    }
                    .vault-intro {
                        padding: 4rem 1.4rem 3rem;
                    }
                    .vault-feature-grid {
                        grid-template-columns: 1fr;
                        border-left: none;
                    }
                    .vault-card {
                        padding: 2rem 1.4rem;
                        border-left: 1px solid #f0f0f0;
                    }
                }
            `}</style>
        </>
    );
}
