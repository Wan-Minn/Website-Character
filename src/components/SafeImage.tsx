import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0f1d36] to-[#060e1f] text-slate-400 border border-[#c8aa6e]/20 ${className}`}
      >
        <ImageOff className="w-7 h-7 text-[#c8aa6e]/60 mb-1.5" />
        <span className="text-[11px] uppercase tracking-wider text-center px-2 text-slate-400">
          {fallbackLabel || alt || 'Không có ảnh'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setHasError(true)}
    />
  );
}
