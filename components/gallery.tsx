'use client';
import { useState } from 'react';
import { ProductPhoto } from './product-photo';
import type { Product } from '@/lib/products';
export function Gallery({ product }: { product: Product }) {
  const [index, setIndex] = useState(0);
  const photos = product.photos?.length
    ? product.photos
    : [{ url: product.image, altText: product.imageAlt }];
  const photo = photos[index];
  return (
    <div>
      <ProductPhoto
        key={photo.url}
        src={photo.url}
        alt={photo.altText || product.title}
      />
      {photos.length > 1 && (
        <div className="photoChoices" aria-label="Product photos">
          {photos.map((p, i) => (
            <button
              key={p.url}
              aria-pressed={i === index}
              aria-label={'View photo ' + (i + 1)}
              onClick={() => setIndex(i)}
            >
              {/* oxlint-disable-next-line next/no-img-element -- Thumbnails use the catalog image URL directly. */}
              <img src={p.url} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
