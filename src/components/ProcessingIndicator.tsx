import type { FC } from 'react';

interface ProcessingIndicatorProps {
    progress: number;
    message: string;
    title?: string;
}

export const ProcessingIndicator: FC<ProcessingIndicatorProps> = ({ progress, message, title = 'Processing...' }) => {
    return (
        <div className="processing">
            <div className="processing__spinner" role="status" aria-label="Processing" />

            <div className="processing__text">
                <p className="processing__title">{title}</p>
                <p className="processing__subtitle">{message}</p>
            </div>

            <div className="processing__progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                <div
                    className="processing__progress-bar"
                    style={{ width: `${progress}%` }}
                />
            </div>
        </div>
    );
};
