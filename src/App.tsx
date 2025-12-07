import { type FC, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { Header } from './components/Header';
import { ToolSelector } from './components/ToolSelector';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GithubIcon, LinkedinIcon } from './components/Icons';
import './index.css';

// Lazy load tool components
const BgRemoverTool = lazy(() => import('./components/BgRemoverTool').then(module => ({ default: module.BgRemoverTool })));
const UpscalerTool = lazy(() => import('./components/UpscalerTool').then(module => ({ default: module.UpscalerTool })));
const ConverterTool = lazy(() => import('./components/ConverterTool').then(module => ({ default: module.ConverterTool })));
const ToolsPage = lazy(() => import('./components/ToolsPage').then(module => ({ default: module.ToolsPage })));



import { ScrollToTop } from './components/ScrollToTop';

const App: FC = () => {
    return (
        <BrowserRouter>
            <ScrollToTop />
            <div className="app">
                <Header />
                <main className="main container">
                    {/* BackButton removed as requested */}
                    <ErrorBoundary>
                        <Suspense fallback={<div className="loading-spinner">Loading tool...</div>}>
                            <Routes>
                                <Route path="/" element={<ToolSelector />} />
                                <Route path="/tools" element={<ToolsPage />} />
                                <Route path="/remove" element={<BgRemoverTool />} />
                                <Route path="/upscale" element={<UpscalerTool />} />
                                <Route path="/convert" element={<ConverterTool />} />
                            </Routes>
                        </Suspense>
                    </ErrorBoundary>
                </main>
                <footer className="footer" style={{ borderTop: '1px solid var(--color-border)', marginTop: 'auto', padding: '5rem 0 2rem' }}>
                    <div className="container" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '4rem', marginBottom: '4rem' }}>
                        <div>
                            <h3 className="footer__brand" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', marginBottom: '1rem' }}>Image<span style={{ fontStyle: 'italic' }}>Kit</span></h3>
                            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', lineHeight: 1.7, maxWidth: '280px' }}>
                                Professional image tools running 100% locally in your browser. No uploads, complete privacy.
                            </p>
                        </div>
                        <div>
                            <h4 style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '1.5rem', letterSpacing: '0.1em', color: 'var(--color-text-muted)' }}>Tools</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                                <Link to="/remove" style={{ color: 'var(--color-text-primary)', textDecoration: 'none', fontSize: '0.95rem' }}>Background Remover</Link>
                                <Link to="/upscale" style={{ color: 'var(--color-text-primary)', textDecoration: 'none', fontSize: '0.95rem' }}>Image Upscaler</Link>
                                <Link to="/convert" style={{ color: 'var(--color-text-primary)', textDecoration: 'none', fontSize: '0.95rem' }}>Format Converter</Link>
                            </div>
                        </div>
                        <div>
                            <h4 style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '1.5rem', letterSpacing: '0.1em', color: 'var(--color-text-muted)' }}>Legal</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                                <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', cursor: 'pointer' }}>Privacy Policy</span>
                                <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', cursor: 'pointer' }}>Terms of Service</span>
                            </div>
                        </div>
                        <div>
                            <h4 style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '1.5rem', letterSpacing: '0.1em', color: 'var(--color-text-muted)' }}>Connect</h4>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <a href="https://github.com" target="_blank" rel="noopener noreferrer" style={{ width: '44px', height: '44px', borderRadius: '50%', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-primary)', transition: 'all 0.2s ease' }} aria-label="GitHub">
                                    <GithubIcon size={20} />
                                </a>
                                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" style={{ width: '44px', height: '44px', borderRadius: '50%', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-primary)', transition: 'all 0.2s ease' }} aria-label="LinkedIn">
                                    <LinkedinIcon size={20} />
                                </a>
                            </div>
                        </div>
                    </div>
                    <div className="container" style={{ borderTop: '1px solid var(--color-border)', paddingTop: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                        <p>© 2025 ImageKit. All rights reserved.</p>
                        <div style={{ display: 'flex', gap: '2rem' }}>
                            <span>100% Local Processing</span>
                            <span>Zero Cloud Uploads</span>
                        </div>
                    </div>
                </footer>
            </div>
        </BrowserRouter>
    );
};

export default App;
