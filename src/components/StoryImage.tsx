import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface StoryImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  style?: React.CSSProperties;
  fallbackLabel?: string;
}

export const StoryImage: React.FC<StoryImageProps> = ({
  src,
  alt,
  className = '',
  imgClassName = 'w-full h-full object-cover',
  style,
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-[#F7EED7] to-[#E5D2A6] text-[#6A533E] p-3 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="w-5 h-5 opacity-70" />
        {fallbackLabel && (
          <span className="font-serif italic text-[11px] leading-tight line-clamp-2">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#EFE2C4] ${className}`}>
      <img
        src={src}
        alt={alt}
        style={style}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={imgClassName}
      />
    </div>
  );
};
