import { memo, useEffect, useId, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { Badge, Form, Image } from 'react-bootstrap';
import { Button } from '@/components';
import {
  PRODUCT_IMAGE_ACCEPT,
  validateProductImageFile,
} from '../validation/productSchema';
import styles from './ProductImageUpload.module.css';

export interface ProductImageUploadProps {
  readonly existingImageUrl?: string | null;
  readonly selectedFile?: File | null;
  readonly error?: string;
  readonly disabled?: boolean;
  readonly onSelectFile: (file: File | null) => void;
  readonly onValidationError: (message: string | null) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export const ProductImageUpload = memo(function ProductImageUpload({
  existingImageUrl,
  selectedFile = null,
  error,
  disabled = false,
  onSelectFile,
  onValidationError,
}: ProductImageUploadProps) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dataUrlPreview, setDataUrlPreview] = useState<{ file: File; url: string } | null>(null);
  const [failedPreviewUrl, setFailedPreviewUrl] = useState<string | null>(null);

  const supportsObjectUrl =
    typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function';

  const objectPreviewUrl = useMemo(() => {
    if (!selectedFile || !supportsObjectUrl) {
      return '';
    }
    return URL.createObjectURL(selectedFile);
  }, [selectedFile, supportsObjectUrl]);

  useEffect(() => {
    if (!objectPreviewUrl || typeof URL.revokeObjectURL !== 'function') {
      return;
    }
    return () => {
      URL.revokeObjectURL(objectPreviewUrl);
    };
  }, [objectPreviewUrl]);

  useEffect(() => {
    if (!selectedFile || supportsObjectUrl) {
      return;
    }
    let isCancelled = false;
    const reader = new FileReader();
    reader.onload = () => {
      if (!isCancelled && typeof reader.result === 'string') {
        setDataUrlPreview({ file: selectedFile, url: reader.result });
      }
    };
    reader.readAsDataURL(selectedFile);
    return () => {
      isCancelled = true;
    };
  }, [selectedFile, supportsObjectUrl]);

  const savedUrl = existingImageUrl?.trim() ?? '';
  const selectedPreviewUrl = selectedFile
    ? objectPreviewUrl || (dataUrlPreview?.file === selectedFile ? dataUrlPreview.url : '')
    : '';
  const activePreviewUrl = selectedPreviewUrl || savedUrl;
  const hasImageLoadError = Boolean(activePreviewUrl) && failedPreviewUrl === activePreviewUrl;

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = '';

    if (!file) {
      return;
    }

    const validationError = validateProductImageFile(file);
    if (validationError) {
      onValidationError(validationError);
      return;
    }

    onValidationError(null);
    onSelectFile(file);
  };

  const handleRemoveSelected = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onValidationError(null);
    onSelectFile(null);
  };

  return (
    <Form.Group className="mb-3" controlId={inputId}>
      <Form.Label className="fw-semibold">Upload Product Image</Form.Label>

      <div
        className={`border rounded p-3 bg-light ${error ? 'border-danger' : 'border-secondary-subtle'}`}
      >
        <div className="d-flex flex-column flex-sm-row align-items-sm-center gap-3">
          <div
            className={`border rounded bg-white d-flex align-items-center justify-content-center flex-shrink-0 overflow-hidden ${styles.previewBox}`}
          >
            {activePreviewUrl && !hasImageLoadError ? (
              <Image
                src={activePreviewUrl}
                alt={selectedFile ? 'Selected product image preview' : 'Current product image'}
                className={styles.previewImage}
                onError={() => setFailedPreviewUrl(activePreviewUrl)}
              />
            ) : (
              <span className="text-muted small text-center px-2">No image</span>
            )}
          </div>

          <div className="flex-grow-1">
            {selectedFile ? (
              <div className="mb-2">
                <Badge bg="primary" className="me-2">
                  New Preview
                </Badge>
                <span className="small text-dark fw-medium">{selectedFile.name}</span>
                <div className="small text-muted">{formatFileSize(selectedFile.size)}</div>
              </div>
            ) : savedUrl ? (
              <div className="mb-2">
                <Badge bg="secondary" className="me-2">
                  Current Image
                </Badge>
                <span className="small text-muted">
                  Kept unchanged unless you browse a new image.
                </span>
              </div>
            ) : (
              <div className="small text-muted mb-2">
                Select an image from your computer to preview and upload.
              </div>
            )}

            <div className="d-flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline-primary"
                onClick={handleBrowseClick}
                disabled={disabled}
              >
                Browse Image
              </Button>

              {selectedFile && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline-danger"
                  onClick={handleRemoveSelected}
                  disabled={disabled}
                >
                  Remove Image
                </Button>
              )}
            </div>

            <Form.Text className="d-block text-muted mt-2">
              Allowed formats: JPG, JPEG, PNG, WebP. Maximum size: 5 MB.
            </Form.Text>
          </div>
        </div>

        <input
          ref={fileInputRef}
          id={inputId}
          type="file"
          accept={PRODUCT_IMAGE_ACCEPT}
          onChange={handleFileChange}
          disabled={disabled}
          className="d-none"
          aria-label="Upload Product Image"
        />
      </div>

      {error && (
        <Form.Control.Feedback type="invalid" className="d-block" role="alert">
          {error}
        </Form.Control.Feedback>
      )}
    </Form.Group>
  );
});
