'use client';

import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import Image from 'next/image';
import { ZoomIn } from 'lucide-react';

type ProductPhotoProps = {
  src: string;
  alt: string;
};

export function ProductPhoto({ src, alt }: ProductPhotoProps) {
  const frameRef = useRef<HTMLButtonElement>(null);
  const photoRef = useRef<HTMLSpanElement>(null);
  const positionRef = useRef({ x: 50, y: 50 });
  const pointerTypeRef = useRef('');
  const [zoomed, setZoomed] = useState(false);

  function positionZoom(x: number, y: number) {
    const position = {
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    };
    positionRef.current = position;
    frameRef.current?.style.setProperty('--zoom-x', `${position.x}%`);
    frameRef.current?.style.setProperty('--zoom-y', `${position.y}%`);
  }

  function followPointer(event: PointerEvent<HTMLButtonElement>) {
    const bounds = photoRef.current?.getBoundingClientRect();
    if (!bounds?.width || !bounds.height) return;
    positionZoom(
      ((event.clientX - bounds.left) / bounds.width) * 100,
      ((event.clientY - bounds.top) / bounds.height) * 100,
    );
  }

  function leavePhoto() {
    setZoomed(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      leavePhoto();
      return;
    }

    if (!zoomed) return;
    const offsets: Record<string, [number, number]> = {
      ArrowLeft: [-10, 0],
      ArrowRight: [10, 0],
      ArrowUp: [0, -10],
      ArrowDown: [0, 10],
    };
    const offset = offsets[event.key];
    if (!offset) return;
    event.preventDefault();
    positionZoom(
      positionRef.current.x + offset[0],
      positionRef.current.y + offset[1],
    );
  }

  return (
    <button
      ref={frameRef}
      className="productHeroImage"
      type="button"
      data-zoomed={zoomed}
      aria-label={`Zoom photo: ${alt}. When zoomed, use arrow keys to explore and Escape to zoom out.`}
      aria-pressed={zoomed}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'mouse') return;
        followPointer(event);
        setZoomed(true);
      }}
      onPointerMove={(event) => {
        if (event.pointerType === 'mouse' && zoomed) followPointer(event);
      }}
      onPointerDown={(event) => {
        pointerTypeRef.current = event.pointerType;
        if (event.pointerType !== 'mouse' && !zoomed) followPointer(event);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') leavePhoto();
      }}
      onPointerCancel={leavePhoto}
      onClick={(event) => {
        // Mouse zoom follows hover; keyboard and touch activate by pressing.
        if (event.detail > 0 && pointerTypeRef.current === 'mouse') return;
        if (event.detail === 0 && !zoomed) positionZoom(50, 50);
        setZoomed((current) => !current);
      }}
      onKeyDown={handleKeyDown}
      onBlur={leavePhoto}
    >
      <span ref={photoRef} className="productPhotoWindow">
        <Image
          className="productPhotoImage"
          style={{ objectFit: 'contain' }}
          src={src}
          alt={alt}
          fill
          priority
          draggable={false}
          sizes="(max-width: 760px) 100vw, 58vw"
        />
      </span>
      <span className="productZoomHint" aria-hidden="true">
        <ZoomIn size={14} strokeWidth={1.4} />
        <span className="productZoomMouseHint">Hover to zoom</span>
        <span className="productZoomTouchHint">
          {zoomed ? 'Tap to zoom out' : 'Tap to zoom'}
        </span>
      </span>
    </button>
  );
}
