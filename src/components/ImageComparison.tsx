import { type FC, useState, useCallback, useRef, type PointerEvent } from 'react';

interface ImageComparisonProps {
    originalUrl: string;
    resultUrl: string;
}

export const ImageComparison: FC<ImageComparisonProps> = ({ originalUrl, resultUrl }) => {
    const [sliderPosition, setSliderPosition] = useState(50);
    const containerRef = useRef<HTMLDivElement>(null);

    const updatePosition = useCallback((clientX: number) => {
        if (!containerRef.current) return;

        const rect = containerRef.current.getBoundingClientRect();
        const x = clientX - rect.left;
        const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
        setSliderPosition(percentage);
    }, []);

    const handlePointerDown = useCallback((e: PointerEvent<HTMLDivElement>) => {
        e.preventDefault();
        const target = e.currentTarget;
        target.setPointerCapture(e.pointerId);
        updatePosition(e.clientX);
    }, [updatePosition]);

    const handlePointerMove = useCallback((e: PointerEvent<HTMLDivElement>) => {
        if (e.buttons !== 1) return;
        updatePosition(e.clientX);
    }, [updatePosition]);

    return (
        <div
            ref={containerRef}
            className="comparison"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
        >
            {/* Layer 1: Result image (background removed) - full width, always visible */}
            <img
                src={resultUrl}
                alt="Background removed"
                draggable={false}
                className="comparison__image"
                style={{ zIndex: 1, position: 'relative' }}
            />

            {/* Layer 2: Original image with clip-path - reveals based on slider */}
            <img
                src={originalUrl}
                alt="Original"
                draggable={false}
                className="comparison__image"
                style={{
                    zIndex: 2,
                    clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)`,
                }}
            />

            {/* Layer 3: Slider line and handle */}
            <div
                className="comparison__slider-line"
                style={{ left: `${sliderPosition}%` }}
            >
                <div className="comparison__slider-handle">
                    <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M18 8L22 12L18 16" />
                        <path d="M6 8L2 12L6 16" />
                    </svg>
                </div>
            </div>

            {/* Layer 4: Labels */}
            <div className="comparison__labels">
                <span className="comparison__label">Original</span>
                <span className="comparison__label">Removed</span>
            </div>
        </div>
    );
};
