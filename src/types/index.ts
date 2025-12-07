/** Processing state for background removal */
export interface ProcessingState {
    isProcessing: boolean;
    progress: number;
    message: string;
}

/** Image data with URLs */
export interface ImageData {
    file: File;
    originalUrl: string;
    resultUrl: string | null;
}

/** Supported image file types */
export const SUPPORTED_FORMATS = ['image/png', 'image/jpeg', 'image/webp'] as const;
export type SupportedFormat = typeof SUPPORTED_FORMATS[number];

/** Check if a MIME type is supported */
export function isSupportedFormat(mimeType: string): mimeType is SupportedFormat {
    return SUPPORTED_FORMATS.includes(mimeType as SupportedFormat);
}
