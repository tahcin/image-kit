import { type FC, useState, useCallback, useEffect, useRef } from 'react';
import { UploadZone, ProcessingIndicator, ImageComparison, DownloadIcon, RefreshIcon, ClipboardIcon, CancelIcon, CompareIcon, CheckIcon, ImageIcon } from '.';
import { removeBackground, revokeImageUrl, preloadModel } from '../utils/removeBackground';
import type { ProcessingState } from '../types';

/** Image data for complete state */
interface CompleteImageData {
    file: File;
    originalUrl: string;
    resultUrl: string;
}

/** Image data for processing state */
interface ProcessingImageData {
    file: File;
    originalUrl: string;
    resultUrl: string | null;
}

type ExportFormat = 'png' | 'jpeg' | 'webp';
type ViewMode = 'result' | 'compare';

type ToolState =
    | { status: 'idle' }
    | { status: 'processing'; imageData: ProcessingImageData; processing: ProcessingState }
    | { status: 'complete'; imageData: CompleteImageData }
    | { status: 'error'; message: string };

export const BgRemoverTool: FC = () => {
    const [state, setState] = useState<ToolState>({ status: 'idle' });
    const [viewMode, setViewMode] = useState<ViewMode>('result');
    const [exportFormat, setExportFormat] = useState<ExportFormat>('png');
    const [copied, setCopied] = useState(false);
    const abortControllerRef = useRef<AbortController | null>(null);

    // Preload model on mount
    useEffect(() => {
        preloadModel().catch(console.error);
    }, []);

    // Cleanup blob URLs only on unmount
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

        // Create new abort controller for this processing
        abortControllerRef.current = new AbortController();

        setState({
            status: 'processing',
            imageData: { file, originalUrl, resultUrl: null },
            processing: { isProcessing: true, progress: 0, message: 'Initializing...' },
        });

        try {
            const resultUrl = await removeBackground(file, {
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
            // Don't show error if cancelled
            if (abortControllerRef.current?.signal.aborted) {
                return;
            }
            revokeImageUrl(originalUrl);
            setState({
                status: 'error',
                message: error instanceof Error ? error.message : 'An unexpected error occurred',
            });
        }
    }, []);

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
        setViewMode('result');
        setState({ status: 'idle' });
    }, [state]);

    const getExportBlob = useCallback(async (): Promise<Blob | null> => {
        if (state.status !== 'complete') return null;

        const response = await fetch(state.imageData.resultUrl);
        const originalBlob = await response.blob();

        if (exportFormat === 'png') {
            return originalBlob;
        }

        // Convert to other formats using canvas
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    resolve(null);
                    return;
                }

                // For JPEG, add white background since it doesn't support transparency
                if (exportFormat === 'jpeg') {
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                }

                ctx.drawImage(img, 0, 0);
                canvas.toBlob((blob) => {
                    resolve(blob);
                }, `image/${exportFormat}`, 0.92);
            };
            img.src = state.imageData.resultUrl;
        });
    }, [state, exportFormat]);

    const handleDownload = useCallback(async () => {
        if (state.status !== 'complete') return;

        try {
            const blob = await getExportBlob();
            if (!blob) {
                throw new Error('Failed to create image');
            }

            // Convert blob to data URL
            const reader = new FileReader();
            reader.onloadend = () => {
                const dataUrl = reader.result as string;
                const link = document.createElement('a');
                link.href = dataUrl;

                const originalName = state.imageData.file.name;
                const baseName = originalName.replace(/\.[^/.]+$/, '') || 'image';
                link.download = `${baseName}-no-bg.${exportFormat}`;

                link.style.display = 'none';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            };

            reader.readAsDataURL(blob);
        } catch (error) {
            console.error('Download failed:', error);
            alert('Download failed. Please try again.');
        }
    }, [state, exportFormat, getExportBlob]);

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
                            Background Remover
                        </h1>
                        <p className="tool-layout-split__description">
                            Isolate subjects instantly. Our AI automatically detects and removes backgrounds with pixel-perfect precision.
                        </p>
                    </div>

                    <div className="tool-layout-split__upload">
                        <div className="tool-card-premium" style={{ padding: '2rem', background: 'white', borderRadius: '24px', boxShadow: 'var(--shadow-xl)', border: '1px solid var(--color-border)' }}>
                            <UploadZone
                                onFileSelect={handleFileSelect}
                            />
                        </div>
                    </div>
                </div>
            ) : (
                <div className="tool-page-full">
                    {state.status === 'processing' || state.status === 'complete' ? (
                        <div className="tool-page-header--compact">
                            <h1>Background Remover</h1>
                            <p>Isolate subjects instantly.</p>
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '3.5rem', marginBottom: '1rem', color: 'var(--color-text-primary)' }}>
                                Background Remover
                            </h1>
                            <p style={{ fontSize: '1.25rem', color: 'var(--color-text-secondary)', fontWeight: 400 }}>
                                Isolate subjects instantly.
                            </p>
                        </div>
                    )}

                    <div className="tool-result-card">
                        {state.status === 'processing' && (
                            <div className="processing-wrapper" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <ProcessingIndicator
                                    progress={state.processing.progress}
                                    message={state.processing.message}
                                    title="Removing background..."
                                />
                                <button className="btn btn--secondary" onClick={handleCancel} style={{ marginTop: '2rem' }}>
                                    <CancelIcon size={16} />
                                    Cancel
                                </button>
                            </div>
                        )}

                        {state.status === 'complete' && (
                            <div className="result" style={{ width: '100%', display: 'flex', flexDirection: 'column', flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                                    <div className="segmented-control">
                                        <button
                                            className={`segmented-control__btn ${viewMode === 'result' ? 'segmented-control__btn--active' : ''}`}
                                            onClick={() => setViewMode('result')}
                                        >
                                            <ImageIcon size={18} />
                                            Result
                                        </button>
                                        <button
                                            className={`segmented-control__btn ${viewMode === 'compare' ? 'segmented-control__btn--active' : ''}`}
                                            onClick={() => setViewMode('compare')}
                                        >
                                            <CompareIcon size={18} />
                                            Compare
                                        </button>
                                    </div>
                                </div>

                                <div className="result__container" style={{ aspectRatio: '16/9', maxHeight: '60vh', marginBottom: '1.5rem', flex: 1 }}>
                                    {viewMode === 'result' ? (
                                        <img
                                            src={state.imageData.resultUrl}
                                            alt="Background removed"
                                            className="result__image"
                                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                        />
                                    ) : (
                                        <ImageComparison
                                            originalUrl={state.imageData.originalUrl}
                                            resultUrl={state.imageData.resultUrl}
                                        />
                                    )}
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                                    <div className="format-selector" style={{ marginBottom: 0 }}>
                                        <span className="format-selector__label">Format:</span>
                                        <select
                                            className="format-selector__select"
                                            value={exportFormat}
                                            onChange={(e) => setExportFormat(e.target.value as ExportFormat)}
                                        >
                                            <option value="png">PNG (Trans)</option>
                                            <option value="webp">WebP</option>
                                            <option value="jpeg">JPEG (White)</option>
                                        </select>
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
                                        New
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
