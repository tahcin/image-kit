import type { FC } from 'react';
import { Link } from 'react-router-dom';

export const ToolsPage: FC = () => {
    return (
        <div className="tools-page">
            {/* Hero Section */}
            <section className="container" style={{ padding: '6rem 0 4rem', textAlign: 'center' }}>
                <h1 style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontFamily: 'var(--font-serif)', marginBottom: '1.5rem', lineHeight: 1.1 }}>
                    Crafted for <span style={{ fontStyle: 'italic' }}>Creators.</span>
                </h1>
                <p style={{ fontSize: '1.25rem', color: 'var(--color-text-secondary)', maxWidth: '600px', margin: '0 auto 4rem', lineHeight: 1.6, padding: '0 1rem' }}>
                    A suite of professional imaging tools designed for privacy, speed, and precision. No uploads, no waiting.
                </p>
            </section>

            {/* Tools List - Horizontal Alternating Layout */}
            <section className="container tools-list" style={{ marginBottom: '8rem', display: 'flex', flexDirection: 'column', gap: '5rem' }}>
                {/* Tool 1: Background Remover */}
                <div className="tools-list__item">
                    <div className="tools-list__image">
                        <img src="/narrative/remover.png" alt="Background Remover" />
                    </div>
                    <div className="tools-list__content">
                        <span className="tools-list__number">01</span>
                        <h2>Background Remover</h2>
                        <p>Instantly remove backgrounds with AI precision. Perfect for e-commerce product shots, portraits, and creative composites.</p>
                        <Link to="/remove" className="btn btn--primary">Try this tool →</Link>
                    </div>
                </div>

                {/* Tool 2: Image Upscaler (Reversed) */}
                <div className="tools-list__item tools-list__item--reverse">
                    <div className="tools-list__content">
                        <span className="tools-list__number">02</span>
                        <h2>Image Upscaler</h2>
                        <p>Enhance resolution up to 4x without losing quality. Recover fine details and sharpen edges like magic using advanced AI.</p>
                        <Link to="/upscale" className="btn btn--primary">Try this tool →</Link>
                    </div>
                    <div className="tools-list__image">
                        <img src="/narrative/upscaler.png" alt="Image Upscaler" />
                    </div>
                </div>

                {/* Tool 3: Format Converter */}
                <div className="tools-list__item">
                    <div className="tools-list__image">
                        <img src="/narrative/converter.png" alt="Format Converter" />
                    </div>
                    <div className="tools-list__content">
                        <span className="tools-list__number">03</span>
                        <h2>Format Converter</h2>
                        <p>Convert between JPEG, PNG, and WebP instantly. Smart compression keeps file sizes small while preserving visual quality.</p>
                        <Link to="/convert" className="btn btn--primary">Try this tool →</Link>
                    </div>
                </div>
            </section>

        </div>
    );
};
