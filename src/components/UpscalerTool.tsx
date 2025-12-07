import { type FC, useState, useCallback, useEffect, useRef } from 'react';
import { UploadZone, ProcessingIndicator, DownloadIcon, RefreshIcon, CancelIcon, CheckIcon, ClipboardIcon } from '.';
import { upscaleImage, preloadUpscaler } from '../utils/upscaleImage';
import type { ProcessingState } from '../types';
import { revokeImageUrl } from '../utils/removeBackground';

interface CompleteImageData {
    file: File;
    originalUrl: string;
    resultUrl: string;
}

interface ProcessingImageData {
    file: File;
    originalUrl: string;
    resultUrl: string | null;
}

type ScaleFactor = 2 | 4;

type ToolState =
    | { status: 'idle' }
    | { status: 'processing'; imageData: ProcessingImageData; processing: ProcessingState }
    | { status: 'complete'; imageData: CompleteImageData }
    | { status: 'error'; message: string };

export const UpscalerTool: FC = () => {
    const [state, setState] = useState<ToolState>({ status: 'idle' });
    const [scaleFactor, setScaleFactor] = useState<ScaleFactor>(4);
    const [copied, setCopied] = useState(false);
    const abortControllerRef = useRef<AbortController | null>(null);

    // Preload model
    useEffect(() => {
        preloadUpscaler().catch(console.error);
    }, []);

    // Cleanup
    useEffect(() => {
        return () => {
            if (state.status === 'processing' || state.status === 'complete') {
                revokeImageUrl(state.imageData.originalUrl);
                if (state.imageData.resultUrl) {
                    revokeImageUrl(state.imageData.resultUrl);
                }
            }
        };
    }, []);

    const handleFileSelect = useCallback(async (file: File) => {
        const originalUrl = URL.createObjectURL(file);
        abortControllerRef.current = new AbortController();

        setState({
            status: 'processing',
            imageData: { file, originalUrl, resultUrl: null },
            processing: { isProcessing: true, progress: 0, message: 'Initializing...' },
        });

        try {
            const resultUrl = await upscaleImage(originalUrl, {
                scale: scaleFactor,
                signal: abortControllerRef.current.signal,
                onProgress: (progress, message) => {
                    setState(prev => {
                        if (prev.status !== 'processing') return prev;
                        return {
                            ...prev,
                            processing: { isProcessing: true, progress, message },
                        };
                    });
                },
            });

            setState(prev => {
                if (prev.status !== 'processing') return prev;
                return {
                    status: 'complete',
                    imageData: { ...prev.imageData, resultUrl },
                };
            });
        } catch (error) {
            if (abortControllerRef.current?.signal.aborted) return;
            revokeImageUrl(originalUrl);
            setState({
                status: 'error',
                message: error instanceof Error ? error.message : 'An unexpected error occurred',
            });
        }
    }, [scaleFactor]);

    const handleCancel = useCallback(() => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        if (state.status === 'processing') {
            revokeImageUrl(state.imageData.originalUrl);
        }
        setState({ status: 'idle' });
    }, [state]);

    const handleReset = useCallback(() => {
        if (state.status === 'processing' || state.status === 'complete') {
            revokeImageUrl(state.imageData.originalUrl);
            if (state.imageData.resultUrl) {
                revokeImageUrl(state.imageData.resultUrl);
            }
        }
        setState({ status: 'idle' });
    }, [state]);

    const handleDownload = useCallback(() => {
        if (state.status !== 'complete') return;

        const link = document.createElement('a');
        link.href = state.imageData.resultUrl;

        const originalName = state.imageData.file.name;
        const baseName = originalName.replace(/\.[^/.]+$/, '') || 'image';
        link.download = `${baseName}-${scaleFactor}x.png`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, [state, scaleFactor]);

    const handleCopyToClipboard = useCallback(async () => {
        if (state.status !== 'complete') return;

        try {
            const response = await fetch(state.imageData.resultUrl);
            const blob = await response.blob();

            // Use PNG for clipboard as it's most compatible
            await navigator.clipboard.write([
                new ClipboardItem({
                    'image/png': blob,
                }),
            ]);

            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (error) {
            console.error('Copy failed:', error);
            alert('Failed to copy to clipboard. Your browser may not support this feature.');
        }
    }, [state]);

    return (
        <div className="tool-container container">
            {state.status === 'idle' ? (
                <div className="tool-layout-split">
                    <div className="tool-layout-split__info">
                        <h1 className="tool-layout-split__title">
                            Image Upscaler
                        </h1>
                        <p className="tool-layout-split__description">
                            Enhance resolution up to 4x. AI-powered super-resolution that adds detail while upscaling.
                        </p>
                    </div>

                    <div className="tool-layout-split__upload">
                        <div className="tool-card-premium" style={{ padding: '2rem', background: 'white', borderRadius: '24px', boxShadow: 'var(--shadow-xl)', border: '1px solid var(--color-border)' }}>
                            {/* Scale Selector */}
                            <div className="segmented-control" style={{ marginBottom: '2rem' }}>
                                <button
                                    className={`segmented-control__btn ${scaleFactor === 2 ? 'segmented-control__btn--active' : ''}`}
                                    onClick={() => setScaleFactor(2)}
                                >
                                    2x Upscale
                                </button>
                                <button
                                    className={`segmented-control__btn ${scaleFactor === 4 ? 'segmented-control__btn--active' : ''}`}
                                    onClick={() => setScaleFactor(4)}
                                >
                                    4x Upscale
                                </button>
                            </div>
                            <UploadZone onFileSelect={handleFileSelect} />
                        </div>
                    </div>
                </div>
            ) : (
                <div className="tool-page-full">
                    {/* Header for processing/complete states */}
                    {state.status === 'processing' || state.status === 'complete' ? (
                        <div className="tool-page-header--compact">
                            <h1>Image Upscaler</h1>
                            <p>Enhance resolution up to 4x.</p>
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '3.5rem', marginBottom: '1rem', color: 'var(--color-text-primary)' }}>
                                Image Upscaler
                            </h1>
                            <p style={{ fontSize: '1.25rem', color: 'var(--color-text-secondary)', fontWeight: 400 }}>
                                Enhance resolution up to 4x.
                            </p>
                        </div>
                    )}

                    <div className="tool-result-card">
                        {state.status === 'processing' && (
                            <div className="processing-wrapper" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <ProcessingIndicator
                                    progress={state.processing.progress}
                                    message={state.processing.message}
                                    title="Upscaling image..."
                                />
                                <button className="btn btn--secondary" onClick={handleCancel} style={{ marginTop: '2rem' }}>
                                    <CancelIcon size={16} />
                                    Cancel
                                </button>
                            </div>
                        )}

                        {state.status === 'complete' && (
                            <div className="result" style={{ width: '100%', display: 'flex', flexDirection: 'column', flex: 1 }}>
                                <div className="result__container" style={{ aspectRatio: '16/9', maxHeight: '60vh', marginBottom: '1.5rem', flex: 1 }}>
                                    <img
                                        src={state.imageData.resultUrl}
                                        alt="Upscaled result"
                                        className="result__image"
                                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                    />
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                                    <div className="badge badge--success" style={{ fontSize: '1rem', padding: '0.5rem 1rem', background: 'var(--color-success)', color: 'white', borderRadius: 'var(--radius-full)' }}>
                                        Enhanced {scaleFactor}x
                                    </div>

                                    <button className="btn btn--primary" onClick={handleDownload} style={{ minWidth: '160px' }}>
                                        <DownloadIcon size={18} />
                                        Download
                                    </button>

                                    <button
                                        className={`btn btn--secondary ${copied ? 'btn--success' : ''}`}
                                        onClick={handleCopyToClipboard}
                                        title="Copy to clipboard"
                                    >
                                        {copied ? <CheckIcon size={18} /> : <ClipboardIcon size={18} />}
                                    </button>

                                    <button className="btn btn--secondary" onClick={handleReset}>
                                        <RefreshIcon size={18} />
                                        New Image
                                    </button>
                                </div>
                            </div>
                        )}

                        {state.status === 'error' && (
                            <div className="error" style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                                <p className="error__message">{state.message}</p>
                                <button className="btn btn--secondary" onClick={handleReset} style={{ marginTop: '1rem' }}>
                                    Try Again
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
