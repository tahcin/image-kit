import {
    AutoModel,
    AutoProcessor,
    RawImage,
    env
} from '@huggingface/transformers';

// Configure transformers.js
env.allowLocalModels = false;

// Model singleton for caching
let modelPromise: Promise<{
    model: Awaited<ReturnType<typeof AutoModel.from_pretrained>>;
    processor: Awaited<ReturnType<typeof AutoProcessor.from_pretrained>>;
}> | null = null;

async function loadModel(onProgress?: (message: string) => void) {
    if (!modelPromise) {
        onProgress?.('Downloading AI model (first time only)...');

        modelPromise = (async () => {
            // Try WebGPU first, fallback to WASM
            let model;
            try {
                model = await AutoModel.from_pretrained('briaai/RMBG-1.4', {
                    device: 'webgpu',
                });
                console.log('Using WebGPU acceleration');
            } catch {
                console.log('WebGPU not available, falling back to WASM');
                model = await AutoModel.from_pretrained('briaai/RMBG-1.4');
            }

            const processor = await AutoProcessor.from_pretrained('briaai/RMBG-1.4');

            return { model, processor };
        })();
    }

    return modelPromise;
}

/**
 * Preload the model on page load for faster processing
 */
export async function preloadModel(): Promise<void> {
    console.log('Preloading AI model...');
    await loadModel();
    console.log('AI model ready!');
}

export interface RemoveBackgroundOptions {
    onProgress?: (progress: number, message: string) => void;
}

/**
 * Remove background from an image using RMBG-1.4 model
 */
export async function removeBackground(
    imageFile: File,
    options: RemoveBackgroundOptions = {}
): Promise<string> {
    const { onProgress } = options;

    try {
        // Load model
        onProgress?.(10, 'Loading AI model...');
        const { model, processor } = await loadModel((msg) => onProgress?.(15, msg));

        // Load and process image
        onProgress?.(30, 'Processing image...');
        const image = await RawImage.fromBlob(imageFile);

        // Pre-process
        onProgress?.(40, 'Preparing image...');
        const { pixel_values } = await processor(image);

        // Run inference
        onProgress?.(50, 'Removing background...');
        const { output } = await model({ input: pixel_values });

        // Process mask
        onProgress?.(70, 'Generating mask...');

        const outputTensor = output[0];
        const maskTensor = outputTensor.squeeze();
        const normalizedMask = maskTensor.mul(255).clamp(0, 255);
        const maskData = normalizedMask.data as Float32Array;
        const maskHeight = normalizedMask.dims[0] ?? image.height;
        const maskWidth = normalizedMask.dims[1] ?? image.width;

        // Create canvas
        onProgress?.(85, 'Applying transparency...');
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
            throw new Error('Could not create canvas context');
        }

        // Draw original image
        const imageBitmap = await createImageBitmap(imageFile);
        ctx.drawImage(imageBitmap, 0, 0);

        // Get image data and apply mask
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const scaleX = maskWidth / image.width;
        const scaleY = maskHeight / image.height;

        for (let y = 0; y < image.height; y++) {
            for (let x = 0; x < image.width; x++) {
                const maskX = Math.min(Math.floor(x * scaleX), maskWidth - 1);
                const maskY = Math.min(Math.floor(y * scaleY), maskHeight - 1);
                const maskIdx = maskY * maskWidth + maskX;
                const maskValue = Math.round(maskData[maskIdx] ?? 0);
                const pixelIdx = (y * image.width + x) * 4;
                imageData.data[pixelIdx + 3] = maskValue;
            }
        }

        ctx.putImageData(imageData, 0, 0);

        onProgress?.(100, 'Complete!');

        // Convert to blob URL
        return new Promise((resolve, reject) => {
            canvas.toBlob((blob) => {
                if (blob) {
                    resolve(URL.createObjectURL(blob));
                } else {
                    reject(new Error('Failed to create image blob'));
                }
            }, 'image/png');
        });

    } catch (error) {
        console.error('Background removal failed:', error);
        modelPromise = null;
        throw new Error(
            error instanceof Error
                ? error.message
                : 'Failed to remove background. Please try again.'
        );
    }
}

/**
 * Revoke a blob URL to free memory
 */
export function revokeImageUrl(url: string): void {
    if (url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
    }
}
