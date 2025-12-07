import { type FC, useState, useCallback, useRef, type DragEvent, type ChangeEvent } from 'react';
import { ImageIcon } from './Icons';
import { isSupportedFormat, SUPPORTED_FORMATS } from '../types';

interface UploadZoneProps {
    onFileSelect: (file: File) => void;
    disabled?: boolean;
}

export const UploadZone: FC<UploadZoneProps> = ({ onFileSelect, disabled = false }) => {
    const [isDragActive, setIsDragActive] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleDragEnter = useCallback((e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (!disabled) {
            setIsDragActive(true);
        }
    }, [disabled]);

    const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);
    }, []);

    const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);

    const handleDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);

        if (disabled) return;

        const files = e.dataTransfer.files;
        const file = files[0];

        if (file && isSupportedFormat(file.type)) {
            onFileSelect(file);
        }
    }, [disabled, onFileSelect]);

    const handleClick = useCallback(() => {
        if (!disabled && inputRef.current) {
            inputRef.current.click();
        }
    }, [disabled]);

    const handleInputChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        const file = files?.[0];

        if (file && isSupportedFormat(file.type)) {
            onFileSelect(file);
        }

        // Reset input so same file can be selected again
        if (inputRef.current) {
            inputRef.current.value = '';
        }
    }, [onFileSelect]);

    const acceptedFormats = SUPPORTED_FORMATS.join(',');

    return (
        <div
            className={`upload-zone ${isDragActive ? 'upload-zone--active' : ''}`}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={handleClick}
            role="button"
            tabIndex={0}
            aria-label="Upload image"
        >
            <input
                ref={inputRef}
                type="file"
                accept={acceptedFormats}
                onChange={handleInputChange}
                style={{ display: 'none' }}
                aria-hidden="true"
            />

            <div className="upload-zone__icon">
                <ImageIcon />
            </div>

            <div className="upload-zone__text">
                <p className="upload-zone__title">
                    Drop your image here
                </p>
                <p className="upload-zone__subtitle">
                    or click to browse files
                </p>
                <div className="upload-zone__formats">
                    <span className="upload-zone__format">PNG</span>
                    <span className="upload-zone__format">JPG</span>
                    <span className="upload-zone__format">WebP</span>
                </div>
            </div>
        </div>
    );
};
