import React from 'react';

interface AvatarProps {
  name: string;
  src?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  ring?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-24 w-24 text-2xl',
};

const BG_GRADIENTS = [
  'from-rose-500 to-orange-400',
  'from-violet-600 to-fuchsia-500',
  'from-blue-600 to-cyan-400',
  'from-emerald-500 to-teal-400',
  'from-amber-500 to-pink-500',
  'from-indigo-600 to-sky-500',
];

function getInitials(name: string): string {
  const parts = (name || 'U').trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return (parts[0] || 'U').slice(0, 2).toUpperCase();
}

function pickGradient(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % BG_GRADIENTS.length;
  }
  return BG_GRADIENTS[Math.abs(hash)];
}

export const Avatar: React.FC<AvatarProps> = ({ name, src, size = 'md', ring = false, className = '' }) => {
  const inner = src ? (
    <img
      src={src}
      alt={name}
      className={`${SIZE_CLASSES[size]} rounded-full object-cover ${className}`}
      referrerPolicy="no-referrer"
    />
  ) : (
    <div
      className={`${SIZE_CLASSES[size]} flex items-center justify-center rounded-full bg-gradient-to-br ${pickGradient(
        name
      )} font-bold text-white shadow-inner ${className}`}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );

  if (!ring) return inner;
  return (
    <div className="story-ring inline-flex shrink-0 rounded-full p-[2.5px]">
      <div className="rounded-full bg-white p-[2px] dark:bg-[#090d16]">{inner}</div>
    </div>
  );
};
