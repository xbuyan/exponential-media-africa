import React from 'react';
import { OptimizedImage } from './OptimizedImage';

interface HeroBackdropProps {
  imageUrl: string;
  alt: string;
}

export function HeroBackdrop({ imageUrl, alt }: HeroBackdropProps) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <OptimizedImage
        src={imageUrl}
        alt={alt}
        priority
        width={1920}
        height={1080}
        containerClassName="w-full h-full"
        className="w-full h-full object-cover object-center opacity-100"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#E01B22]/76 via-[#ED1B24]/38 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#D81921]/45 via-transparent to-transparent"
      />
    </div>
  );
}
