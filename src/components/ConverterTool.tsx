import { type FC, useState, useCallback, useEffect } from 'react';
import { UploadZone, ProcessingIndicator, DownloadIcon, RefreshIcon, CheckIcon, ClipboardIcon } from '.';
import { convertImage, formatBytes, type SupportedFormat, type ConversionResult } from '../utils/convertImage';
import type { ProcessingState } from '../types';
import { revokeImageUrl } from '../utils/removeBackground';

type ToolState =
    | { status: 'idle' }
    | { status: 'processing'; processing: ProcessingState }
    | { status: 'complete'; result: ConversionResult; originalFile: File }
    | { status: 'error'; message: string };

export const ConverterTool: FC = () => {
    const [state, setState] = useState<ToolState>({ status: 'idle' });
    const [targetFormat, setTargetFormat] = useState<SupportedFormat>('jpeg');
    const [quality, setQuality] = useState(0.9);
    const [copied, setCopied] = useState(false);

    // We keep track of the original file separately to re-convert if quality changes
    const [currentFile, setCurrentFile] = useState<File | null>(null);

    // Cleanup
    useEffect(() => {
        return () => {
            if (state.status === 'complete' && state.result?.url) {
                revokeImageUrl(state.result.url);
            }
        };
    }, []);

    // Re-convert when format or quality changes
    useEffect(() => {
        if (state.status === 'complete' && currentFile) {
            // Debounce re-conversion slightly for slider dragging
            const timer = setTimeout(() => {
                processFile(currentFile);
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [quality, targetFormat]);

    const processFile = async (file: File) => {
        try {
            const result = await convertImage(file, {
                format: targetFormat,
                quality: quality
            });

            setState(prev => {
                // Cleanup previous result URL if exists
                if (prev.status === 'complete') {
                    revokeImageUrl(prev.result.url);
                }
                return {
                    status: 'complete',
                    result,
                    originalFile: file
                };
            });
        } catch (error) {
            setState({
                status: 'error',
                message: error instanceof Error ? error.message : 'Conversion failed'
            });
        }
    };

    const handleFileSelect = useCallback(async (file: File) => {
        setCurrentFile(file);
        setState({
            status: 'processing',
            processing: { isProcessing: true, progress: 0, message: 'Converting...' }
        });
        await processFile(file);
    }, []);

    const handleReset = useCallback(() => {
        if (state.status === 'complete') {
            revokeImageUrl(state.result.url);
        }
        setState({ status: 'idle' });
        setCurrentFile(null);
    }, [state]);

    const handleDownload = useCallback(() => {
        if (state.status !== 'complete') return;

        const link = document.createElement('a');
        link.href = state.result.url;

        const originalName = state.originalFile.name;
        const baseName = originalName.replace(/\.[^/.]+$/, '') || 'image';
        link.download = `${baseName}.${targetFormat}`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, [state, targetFormat]);

    const handleCopyToClipboard = useCallback(async () => {
        if (state.status !== 'complete') return;

        try {
            await navigator.clipboard.write([
                new ClipboardItem({
                    [state.result.blob.type]: state.result.blob,
                }),
            ]);

            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (error) {
            console.error('Copy failed:', error);
            alert('Copy failed. Note: Clipboard only supports PNG in some browsers.');
        }
    }, [state]);

    return (
        <div className="tool-container container">
            {state.status === 'idle' ? (
                <div className="tool-layout-split">
                    <div className="tool-layout-split__info">
                        <h1 className="tool-layout-split__title">
                            Format Converter
                        </h1>
                        <p className="tool-layout-split__description">
                            Optimize and convert images instantly. Support for PNG, JPG, and WebP with advanced compression.
                        </p>
                    </div>

                    <div className="tool-layout-split__upload">
                        <div className="tool-card-premium" style={{ padding: '2rem', background: 'white', borderRadius: '24px', boxShadow: 'var(--shadow-xl)', border: '1px solid var(--color-border)' }}>
                            <UploadZone onFileSelect={handleFileSelect} />
                        </div>
                    </div>
                </div>
            ) : (
                <div className="tool-page-full">
                    <div className="tool-page-full">
                        <div className="tool-page-header--compact">
                            <h1>Format Converter</h1>
                            <p>Optimize and convert images instantly.</p>
                        </div>

                        <div className="tool-result-card">
                            {state.status === 'processing' && (
                                <div className="processing-wrapper" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <ProcessingIndicator
                                        progress={state.processing.progress || 100} // indeterminate or 100 for converter
                                        message={state.processing.message}
                                        title="Converting image..."
                                    />
                                </div>
                            )}

                            {state.status === 'complete' && (
                                <div className="result" style={{ width: '100%', display: 'flex', flexDirection: 'column', flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                                        <div className="format-selector" style={{ flexDirection: 'column', alignItems: 'center' }}>
                                            <span className="format-selector__label" style={{ marginBottom: '0.5rem' }}>Output Format</span>
                                            <div className="segmented-control">
                                                <button
                                                    className={`segmented-control__btn ${targetFormat === 'jpeg' ? 'segmented-control__btn--active' : ''}`}
                                                    onClick={() => setTargetFormat('jpeg')}
                                                >
                                                    JPEG
                                                </button>
                                                <button
                                                    className={`segmented-control__btn ${targetFormat === 'png' ? 'segmented-control__btn--active' : ''}`}
                                                    onClick={() => setTargetFormat('png')}
                                                >
                                                    PNG
                                                </button>
                                                <button
                                                    className={`segmented-control__btn ${targetFormat === 'webp' ? 'segmented-control__btn--active' : ''}`}
                                                    onClick={() => setTargetFormat('webp')}
                                                >
                                                    WebP
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {targetFormat !== 'png' && (
                                        <div className="quality-slider" style={{ maxWidth: '400px', margin: '0 auto 2rem auto' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                <span className="format-selector__label">Quality</span>
                                                <span className="format-selector__label">{Math.round(quality * 100)}%</span>
                                            </div>
                                            <input
                                                type="range"
                                                min="0.1"
                                                max="1.0"
                                                step="0.05"
                                                value={quality}
                                                onChange={(e) => setQuality(parseFloat(e.target.value))}
                                                className="slider"
                                                style={{ width: '100%' }}
                                            />
                                        </div>
                                    )}

                                    <div className="result__container" style={{ aspectRatio: 'auto', minHeight: '300px', flexDirection: 'column', gap: '1.5rem', background: 'var(--bg-surface)', padding: '2rem', borderRadius: '12px', marginBottom: '1.5rem', alignItems: 'center', flex: 1 }}>
                                        <div className="size-comparison" style={{ display: 'flex', alignItems: 'center', gap: '2rem', fontSize: '1.2rem' }}>
                                            <div className="size-badge">
                                                <span className="size-badge__label" style={{ fontWeight: 500, marginRight: '0.5rem' }}>Original:</span>
                                                <span className="size-badge__value">{formatBytes(state.originalFile.size)}</span>
                                            </div>
                                            <div className="size-arrow" style={{ color: 'var(--color-text-secondary)' }}>→</div>
                                            <div className="size-badge size-badge--new">
                                                <span className="size-badge__label" style={{ fontWeight: 500, marginRight: '0.5rem' }}>New:</span>
                                                <span className="size-badge__value" style={{ color: 'var(--color-success)', fontWeight: 600 }}>{formatBytes(state.result.size)}</span>
                                            </div>
                                        </div>

                                        <img
                                            src={state.result.url}
                                            alt="Converted result"
                                            className="result__image"
                                            style={{ maxHeight: '400px', maxWidth: '100%', borderRadius: 'var(--radius-lg)', objectFit: 'contain' }}
                                        />
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                                        <button className="btn btn--primary" onClick={handleDownload} style={{ minWidth: '160px' }}>
                                            <DownloadIcon size={18} />
                                            Download {targetFormat.toUpperCase()}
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
                </div>
            )}
        </div>
    );
};
