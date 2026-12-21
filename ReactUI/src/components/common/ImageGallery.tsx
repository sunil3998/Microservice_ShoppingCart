import { memo, useState } from 'react';
import { Col, Image, Row } from 'react-bootstrap';

const FALLBACK_IMAGE = 'https://placehold.co/600x450?text=ShopKart+Product';

export interface ImageGalleryProps {
  readonly images?: readonly (string | null | undefined)[];
  readonly alt?: string;
}

export const ImageGallery = memo(function ImageGallery({
  images = [],
  alt = 'Product preview',
}: ImageGalleryProps) {
  const safeImages = images.filter((src): src is string => Boolean(src));
  const gallery = safeImages.length > 0 ? safeImages : [FALLBACK_IMAGE];
  const [activeIndex, setActiveIndex] = useState<number>(0);

  return (
    <div>
      <div className="bg-white border rounded p-3 text-center mb-2">
        <Image
          src={gallery[activeIndex] || FALLBACK_IMAGE}
          alt={alt}
          fluid
          style={{ maxHeight: '380px', objectFit: 'contain' }}
        />
      </div>
      {gallery.length > 1 && (
        <Row className="g-2">
          {gallery.map((src, idx) => (
            <Col xs={3} key={`${src}-${idx}`}>
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`btn p-1 w-100 border ${
                  idx === activeIndex ? 'border-primary border-2' : 'border-light'
                }`}
                aria-label={`View image ${idx + 1}`}
              >
                <Image
                  src={src}
                  alt={`${alt} thumbnail ${idx + 1}`}
                  fluid
                  style={{ height: '60px', objectFit: 'contain' }}
                />
              </button>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
});
