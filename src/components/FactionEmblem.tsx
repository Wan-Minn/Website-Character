import { useEffect, useState } from 'react';
import { resolveAssetUrl } from '../utils/assetUrl';

interface FactionEmblemProps {
  name: string;
  logoUrl?: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
}

const SIZE_CLASSES = {
  sm: 'w-10 h-10 p-1.5',
  md: 'w-14 h-14 p-2',
  lg: 'w-24 h-24 p-3.5',
};

export function FactionEmblem({
  name,
  logoUrl,
  color = '#c8aa6e',
  size = 'lg',
  active = false,
}: FactionEmblemProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [logoUrl]);

  const resolvedUrl = logoUrl ? resolveAssetUrl(logoUrl) : '';
  const showImage = Boolean(resolvedUrl && !imgError);
  const monogram =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || 'F';

  return (
    <div
      className={`relative rounded-full flex items-center justify-center overflow-hidden transition-all duration-300 border-2 ${SIZE_CLASSES[size]}`}
      style={{
        borderColor: active ? '#f0e6d2' : color,
        background: `radial-gradient(circle at 30% 25%, ${color}38, #060e1f 75%)`,
        boxShadow: active
          ? `0 0 28px ${color}66, inset 0 0 14px ${color}33`
          : `0 0 16px ${color}26`,
      }}
    >
      {/* Inner decorative ring */}
      <span
        className="absolute inset-1 rounded-full border pointer-events-none opacity-45"
        style={{ borderColor: color }}
      />

      {showImage ? (
        <img
          src={resolvedUrl}
          alt={`Logo ${name}`}
          className="relative z-10 w-full h-full object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="relative z-10 flex flex-col items-center justify-center w-full h-full">
          <svg
            viewBox="0 0 48 48"
            fill="none"
            className="w-full h-full"
            aria-hidden="true"
          >
            <path
              d="M24 4L40 10.5V22.5C40 33.1 33.1 41.2 24 44.5C14.9 41.2 8 33.1 8 22.5V10.5L24 4Z"
              fill={color}
              fillOpacity="0.16"
              stroke={color}
              strokeWidth="2.2"
            />
            <path
              d="M24 10L34 14.5V22.2C34 29.5 29.5 35.1 24 37.6C18.5 35.1 14 29.5 14 22.2V14.5L24 10Z"
              stroke={color}
              strokeOpacity="0.55"
              strokeWidth="1.2"
            />
            <text
              x="24"
              y="26.5"
              textAnchor="middle"
              fill="#f0e6d2"
              fontSize="11.5"
              fontWeight="800"
              fontFamily="Arial, sans-serif"
              letterSpacing="0.5"
            >
              {monogram}
            </text>
          </svg>
        </div>
      )}
    </div>
  );
}
