import { useState } from 'react';
import { Gem } from 'lucide-react';

interface SkinRarityBadgeProps {
  rarity?: string;
  size?: 'sm' | 'md';
  variant?: 'icon' | 'pill';
}

export const RARITY_ICON_URLS: Record<string, string> = {
  'Trác Việt':
    'https://wiki.leagueoflegends.com/en-us/images/thumb/Transcendent_Skin.png/40px-Transcendent_Skin.png?d4411',
  Transcendent:
    'https://wiki.leagueoflegends.com/en-us/images/thumb/Transcendent_Skin.png/40px-Transcendent_Skin.png?d4411',
  'Tuyệt Phẩm':
    'https://wiki.leagueoflegends.com/en-us/images/thumb/Exalted_Skin.png/40px-Exalted_Skin.png?a1efd',
  Exalted:
    'https://wiki.leagueoflegends.com/en-us/images/thumb/Exalted_Skin.png/40px-Exalted_Skin.png?a1efd',
  'Tối Thượng':
    'https://wiki.leagueoflegends.com/en-us/images/thumb/Ultimate_Skin.png/40px-Ultimate_Skin.png?5a080',
  Ultimate:
    'https://wiki.leagueoflegends.com/en-us/images/thumb/Ultimate_Skin.png/40px-Ultimate_Skin.png?5a080',
  'Thần Thoại':
    'https://wiki.leagueoflegends.com/en-us/images/thumb/Hextech_Skin.png/40px-Hextech_Skin.png?76c8d',
  'Hàng Hiệu':
    'https://wiki.leagueoflegends.com/en-us/images/thumb/Hextech_Skin.png/40px-Hextech_Skin.png?76c8d',
  Mythic:
    'https://wiki.leagueoflegends.com/en-us/images/thumb/Hextech_Skin.png/40px-Hextech_Skin.png?76c8d',
  'Huyền Thoại':
    'https://wiki.leagueoflegends.com/en-us/images/thumb/Legendary_Skin.png/40px-Legendary_Skin.png?30afb',
  Legendary:
    'https://wiki.leagueoflegends.com/en-us/images/thumb/Legendary_Skin.png/40px-Legendary_Skin.png?30afb',
  'Sử Thi':
    'https://wiki.leagueoflegends.com/en-us/images/thumb/Epic_Skin.png/40px-Epic_Skin.png?8a55d',
  Epic:
    'https://wiki.leagueoflegends.com/en-us/images/thumb/Epic_Skin.png/40px-Epic_Skin.png?8a55d',
  'Thường':
    'https://wiki.leagueoflegends.com/en-us/images/thumb/Standard_Skin.png/40px-Standard_Skin.png?0aee9',
  Standard:
    'https://wiki.leagueoflegends.com/en-us/images/thumb/Standard_Skin.png/40px-Standard_Skin.png?0aee9',
  'Mặc định':
    'https://wiki.leagueoflegends.com/en-us/images/thumb/Standard_Skin.png/40px-Standard_Skin.png?0aee9',
};

const RARITY_STYLES: Record<string, string> = {
  'Trác Việt':
    'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/60',
  'Tuyệt Phẩm':
    'bg-rose-500/20 text-amber-200 border-amber-300/70',
  'Tối Thượng':
    'bg-orange-500/20 text-orange-300 border-orange-400/60',
  'Hàng Hiệu':
    'bg-amber-400/20 text-amber-200 border-amber-300/70',
  'Thần Thoại':
    'bg-purple-500/20 text-purple-200 border-purple-400/60',
  'Huyền Thoại':
    'bg-red-500/20 text-red-200 border-red-400/60',
  'Sử Thi':
    'bg-cyan-500/20 text-cyan-200 border-cyan-400/60',
  'Thường':
    'bg-emerald-500/15 text-emerald-200 border-emerald-400/50',
  'Mặc định':
    'bg-slate-600/30 text-slate-200 border-slate-500/50',
};

export function RarityIcon({
  rarity = 'Thường',
  className = 'w-5 h-5',
}: {
  rarity?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const iconUrl = RARITY_ICON_URLS[rarity] ?? RARITY_ICON_URLS['Thường'];

  if (failed || !iconUrl) {
    return <Gem className={className} />;
  }

  return (
    <img
      src={iconUrl}
      alt={rarity}
      title={rarity}
      className={`object-contain drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)] ${
        rarity === 'Mặc định' ? 'opacity-70 grayscale-[35%]' : ''
      } ${className}`}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export function SkinRarityBadge({
  rarity = 'Thường',
  size = 'sm',
  variant = 'pill',
}: SkinRarityBadgeProps) {
  if (variant === 'icon') {
    return (
      <span
        title={`Cấp bậc: ${rarity}`}
        aria-label={`Cấp bậc: ${rarity}`}
        className={`inline-flex items-center justify-center rounded-full bg-[#060e1f]/80 backdrop-blur-sm border border-white/15 shadow-lg ${
          size === 'sm' ? 'w-8 h-8 p-1.5' : 'w-10 h-10 p-1.5'
        }`}
      >
        <RarityIcon
          rarity={rarity}
          className={size === 'sm' ? 'w-5 h-5' : 'w-6 h-6'}
        />
      </span>
    );
  }

  const style =
    RARITY_STYLES[rarity] ??
    'bg-[#c8aa6e]/20 text-[#f0e6d2] border-[#c8aa6e]/50';

  return (
    <span
      className={`inline-flex items-center gap-1.5 border font-bold uppercase tracking-wider ${style} ${
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <RarityIcon
        rarity={rarity}
        className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'}
      />
      {rarity}
    </span>
  );
}
