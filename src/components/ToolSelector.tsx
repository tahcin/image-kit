import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRightIcon, ShieldIcon, ZapIcon } from './Icons';
import { ToolCard } from './ToolCard';

export const ToolSelector: FC = () => {
    return (
        <div className="tool-selector">
            <section className="hero-narrative container" style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 1.2fr', gap: '4rem', alignItems: 'center', minHeight: '80vh' }}>
                <div style={{ order: 1 }}>
                    <h1 style={{ fontSize: 'clamp(3rem, 5vw, 4.5rem)', fontFamily: 'var(--font-serif)', lineHeight: 1.1, marginBottom: '2rem', letterSpacing: '-0.03em' }}>
                        Unleash your <br />
                        <span style={{ fontStyle: 'italic', fontWeight: 400 }}>creative potential.</span>
                    </h1>
                    <p style={{ fontSize: '1.25rem', color: 'var(--color-text-secondary)', marginBottom: '3rem', maxWidth: '400px' }}>
                        Professional grade image tools, processed 100% locally for unmatched privacy and speed.
                    </p>
                    <Link to="/tools" className="btn btn--primary" style={{ padding: '1rem 2.5rem', borderRadius: '50px', fontSize: '1.125rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
                        Explore Tools <ArrowRightIcon size={20} />
                    </Link>
                </div>
                <div style={{ position: 'relative', order: 2 }}>
                    <div style={{ position: 'relative', borderRadius: '24px', overflow: 'hidden', boxShadow: 'var(--shadow-xl)' }}>
                        <img src="/narrative/hero.png" alt="Abstract creative composition" style={{ width: '100%', height: 'auto', display: 'block' }} />
                    </div>
                </div>
            </section>

            <section className="container" style={{ margin: '10rem auto 8rem' }}>
                <div style={{
                    marginBottom: '4rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    flexWrap: 'wrap',
                    gap: '2rem'
                }}>
                    <div>
                        <h2 style={{ fontSize: '3.5rem', fontFamily: 'var(--font-serif)', lineHeight: 1, margin: 0 }}>The Collection</h2>
                    </div>
                    <p style={{ maxWidth: '300px', fontSize: '1.125rem', color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '0.5rem' }}>
                        Curated tools for the modern creator. <br />
                        <span style={{ opacity: 0.6, fontSize: '0.9rem' }}>Privacy-first. Browser-based.</span>
                    </p>
                </div>
                <div className="tool-selector__grid">
                    <ToolCard
                        to="/remove"
                        title="Background Remover"
                        desc="Instantly remove backgrounds with AI precision. Perfect for e-commerce and portraits."
                        image="/narrative/remover.png"
                    />
                    <ToolCard
                        to="/upscale"
                        title="Image Upscaler"
                        desc="Enhance resolution up to 4x without losing quality. Recover details like magic."
                        image="/narrative/upscaler.png"
                    />
                    <ToolCard
                        to="/convert"
                        title="Format Converter"
                        desc="Convert between JPEG, PNG, and WebP instantly. Optimized compression built-in."
                        image="/narrative/converter.png"
                    />
                </div>
            </section>

            {/* Feature Section - Horizontal Layout */}
            <section className="feature-section container" style={{ margin: '8rem auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
                <div>
                    <img src="https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?w=800&auto=format&fit=crop&q=80" alt="Privacy Abstract" style={{ borderRadius: '24px', width: '100%', display: 'block' }} />
                </div>
                <div>
                    <h2 style={{ fontSize: '3rem', fontFamily: 'var(--font-serif)', marginBottom: '1.5rem', lineHeight: 1.1 }}>
                        Where tradition <br /> meets <span style={{ fontStyle: 'italic' }}>privacy.</span>
                    </h2>
                    <p style={{ fontSize: '1.125rem', color: 'var(--color-text-secondary)', marginBottom: '2rem' }}>
                        We believe in the craftsmanship of code. Unlike other tools, we don't upload your images to cloud servers. What was typically reserved for expensive desktop software is now available in your browser.
                    </p>
                    <div className="feature-cards-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', marginTop: '1.5rem' }}>
                        <div className="feature-card">
                            <div className="feature-card__icon">
                                <ShieldIcon size={20} strokeWidth={1.5} />
                            </div>
                            <h3>100% Private</h3>
                        </div>
                        <div className="feature-card">
                            <div className="feature-card__icon">
                                <ZapIcon size={20} strokeWidth={1.5} />
                            </div>
                            <h3>Instant Speed</h3>
                        </div>
                    </div>
                </div>
            </section>

            {/* Dark Section - Compact & Contained */}
            <section className="container feature-promo-container" style={{ margin: '3rem auto 4rem' }}>
                <div className="feature-promo">
                    <h2>
                        Local processing power.
                    </h2>
                    <p>
                        By leveraging your device's GPU, we deliver professional results without the privacy risks of cloud processing. It's not just faster; it's better engineering.
                    </p>
                    <Link to="/tools" className="btn">
                        Try it out
                    </Link>
                </div>
            </section>
        </div>
    );
};
