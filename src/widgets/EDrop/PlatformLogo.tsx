// src/widgets/EDrop/PlatformLogo.tsx
// Логотипи площадок як квадратні плитки (64×64, скруглення 14). Кольори брендів живуть усередині SVG —
// це не токени інтерфейсу, а фірмові кольори Spotify, YouTube Music та Apple Music.
import type { StreamingPlatform } from '@/shared/config/edrop';

interface PlatformLogoProps {
  platform: StreamingPlatform;
  size?: number;
}

export const PlatformLogo = ({ platform, size = 64 }: PlatformLogoProps) => {
  const common = { viewBox: '0 0 64 64', width: size, height: size, 'aria-hidden': true as const };

  if (platform === 'spotify') {
    return (
      <svg {...common}>
        <rect width="64" height="64" rx="14" fill="#191414" />
        <circle cx="32" cy="32" r="22" fill="#1DB954" />
        <path d="M20 27c8.2-2.7 17.9-2.1 24.9 2.2" fill="none" stroke="#191414" strokeWidth="3.6" strokeLinecap="round" />
        <path d="M21.6 33.6c6.7-2.1 14.6-1.5 20.5 2" fill="none" stroke="#191414" strokeWidth="3" strokeLinecap="round" />
        <path d="M23.2 39.5c5.3-1.6 11.4-1.1 16.1 1.7" fill="none" stroke="#191414" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (platform === 'youtubeMusic') {
    return (
      <svg {...common}>
        <rect width="64" height="64" rx="14" fill="#0F0F0F" />
        <circle cx="32" cy="32" r="22" fill="#FF0000" />
        <circle cx="32" cy="32" r="13.5" fill="none" stroke="#FFFFFF" strokeWidth="2.6" />
        <path d="M28 25.5v13l11-6.5z" fill="#FFFFFF" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <defs>
        <linearGradient id="edrop-apple-music" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FB5C74" />
          <stop offset="1" stopColor="#FA233B" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#edrop-apple-music)" />
      <path
        d="M44.5 15.5 27 19.2a1.6 1.6 0 0 0-1.3 1.6v18.4a6.2 6.2 0 0 0-2.7-.6c-3.3 0-6 2.1-6 4.7s2.7 4.7 6 4.7 6-2.1 6-4.7V28.6l14-3v9.6a6.2 6.2 0 0 0-2.7-.6c-3.3 0-6 2.1-6 4.7s2.7 4.7 6 4.7 6-2.1 6-4.7V17.1a1.6 1.6 0 0 0-1.8-1.6z"
        fill="#FFFFFF"
      />
    </svg>
  );
};
