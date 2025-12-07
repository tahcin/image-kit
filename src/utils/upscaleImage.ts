// @ts-expect-error Pica types are missing or incompatible
import Pica from 'pica';

const pica = new Pica();

export interface UpscaleOptions {
    scale?: 2 | 4;
    onProgress?: (progress: number, message: string) => void;
    signal?: AbortSignal;
}

export const preloadUpscaler = async () => {
    // Pica doesn't need preloading - it's ready immediately
    return Promise.resolve();
};

export const upscaleImage = async (
    input: File | string,
    options: UpscaleOptions = {}
): Promise<string> => {
    const { scale = 4, onProgress, signal } = options;

    try {
        onProgress?.(10, 'Loading image...');

        // Check for cancellation
        if (signal?.aborted) throw new Error('Cancelled');

        // Load the image
        const img = await loadImage(input);

        onProgress?.(30, 'Preparing canvas...');
        if (signal?.aborted) throw new Error('Cancelled');

        // Create source canvas
        const srcCanvas = document.createElement('canvas');
        srcCanvas.width = img.width;
        srcCanvas.height = img.height;
        const srcCtx = srcCanvas.getContext('2d');
        if (!srcCtx) throw new Error('Failed to get canvas context');
        srcCtx.drawImage(img, 0, 0);

        // Create destination canvas at scaled size
        const destCanvas = document.createElement('canvas');
        destCanvas.width = img.width * scale;
        destCanvas.height = img.height * scale;

        onProgress?.(50, `Upscaling ${scale}x...`);
        if (signal?.aborted) throw new Error('Cancelled');

        // Use pica for high-quality resize
        await pica.resize(srcCanvas, destCanvas, {
            quality: 3,
            alpha: true,
            unsharpAmount: 80,
            unsharpRadius: 0.6,
            unsharpThreshold: 2
        });

        onProgress?.(90, 'Creating output...');
        if (signal?.aborted) throw new Error('Cancelled');

        // Convert to blob URL
        const blob = await pica.toBlob(destCanvas, 'image/png', 0.9);
        const url = URL.createObjectURL(blob);

        onProgress?.(100, 'Complete!');
        return url;

    } catch (error) {
        console.error('Upscaling failed:', error);
        throw new Error(
            error instanceof Error ? error.message : 'Failed to upscale image'
        );
    }
};

// Helper to load an image from File or URL
function loadImage(input: File | string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';

        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Failed to load image'));

        if (typeof input === 'string') {
            img.src = input;
        } else {
            img.src = URL.createObjectURL(input);
        }
    });
}
