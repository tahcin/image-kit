export type SupportedFormat = 'png' | 'jpeg' | 'webp';

export interface ConversionOptions {
    format: SupportedFormat;
    quality?: number; // 0.0 to 1.0 (for jpeg/webp)
}

export interface ConversionResult {
    url: string;
    blob: Blob;
    size: number;
    width: number;
    height: number;
}

export const convertImage = (
    file: File | string,
    options: ConversionOptions
): Promise<ConversionResult> => {
    return new Promise((resolve, reject) => {
        const img = new Image();

        img.onload = () => {
            // Create canvas
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');

            if (!ctx) {
                reject(new Error('Could not create canvas context'));
                return;
            }

            // Fill white background for JPEG (no transparency support)
            if (options.format === 'jpeg') {
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }

            // Draw image
            ctx.drawImage(img, 0, 0);

            // Export
            const mimeType = `image/${options.format}`;
            canvas.toBlob(
                (blob) => {
                    if (!blob) {
                        reject(new Error('Conversion failed'));
                        return;
                    }

                    const url = URL.createObjectURL(blob);
                    resolve({
                        url,
                        blob,
                        size: blob.size,
                        width: img.width,
                        height: img.height
                    });
                },
                mimeType,
                options.quality ?? 0.92
            );
        };

        img.onerror = () => reject(new Error('Failed to load image'));

        // Handle File or URL
        if (typeof file === 'string') {
            img.crossOrigin = 'anonymous'; // Needed if loading from external URL
            img.src = file;
        } else {
            img.src = URL.createObjectURL(file);
        }
    });
};

/**
 * Format bytes to human readable string
 */
export const formatBytes = (bytes: number, decimals = 2): string => {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];

    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};
