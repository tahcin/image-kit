import { type FC, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SunIcon, MoonIcon, GithubIcon } from './Icons';

export const Header: FC = () => {
    const [isDark, setIsDark] = useState(() => {
        const saved = localStorage.getItem('theme');
        if (saved) return saved === 'dark';
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    });

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    }, [isDark]);

    const toggleTheme = () => setIsDark(!isDark);

    return (
        <header className="header" style={{ borderBottom: 'none', padding: '1rem 0' }}>
            <div className="header__content container" style={{ justifyContent: 'space-between' }}>
                <Link to="/" className="header__brand" style={{ gap: '0.5rem', textDecoration: 'none' }}>
                    <span style={{
                        fontFamily: 'var(--font-serif)',
                        fontWeight: 700,
                        fontSize: '1.5rem',
                        color: 'var(--color-text-primary)'
                    }}>
                        Image<span style={{
                            fontStyle: 'italic',
                            color: 'var(--color-text-primary)'
                        }}>Kit</span>
                    </span>
                </Link>

                <div className="header__actions" style={{ gap: '1rem', display: 'flex', alignItems: 'center' }}>
                    <button
                        onClick={toggleTheme}
                        style={{ color: 'var(--color-text-primary)', opacity: 0.8, display: 'flex', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                        aria-label="Toggle theme"
                    >
                        {isDark ? <SunIcon size={20} /> : <MoonIcon size={20} />}
                    </button>
                    <a
                        href="https://github.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: 'var(--color-text-primary)', opacity: 0.8, display: 'flex', alignItems: 'center' }}
                        aria-label="View on GitHub"
                    >
                        <GithubIcon size={20} />
                    </a>
                </div>
            </div>
        </header>
    );
};
