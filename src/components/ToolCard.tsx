import type { FC } from 'react';
import { Link } from 'react-router-dom';

interface ToolCardProps {
    to: string;
    title: string;
    desc: string;
    image: string;
}

export const ToolCard: FC<ToolCardProps> = ({ to, title, desc, image }) => (
    <Link to={to} className="tool-card-premium">
        <div className="tool-card-premium__image-container">
            <img src={image} alt={title} className="tool-card-premium__image" />
        </div>
        <div style={{ padding: '1rem 0 0 0' }}>
            <h3 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-serif)', marginBottom: '0.5rem', color: 'var(--color-text-primary)' }}>{title}</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{desc}</p>
        </div>
    </Link>
);
