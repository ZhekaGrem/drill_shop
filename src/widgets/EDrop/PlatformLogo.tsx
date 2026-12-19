// src/widgets/EDrop/PlatformLogo.tsx
// Гліф площадки для кнопки (тло кнопки задає CSS за data-platform, див. EDrop.module.scss). Кольори всередині SVG —
// фірмові кольори Spotify, YouTube Music та Apple Music, а не токени інтерфейсу.
import type { StreamingPlatform } from '@/shared/config/edrop';

interface PlatformLogoProps {
  platform: StreamingPlatform;
  size?: number;
}

export const PlatformLogo = ({ platform, size = 36 }: PlatformLogoProps) => {
  const common = { viewBox: '0 0 64 64', width: size, height: size, 'aria-hidden': true as const };

  if (platform === 'spotify') {
    return (
      <svg {...common}>
        <circle cx="32" cy="32" r="30" fill="#1DB954" />
        <path d="M16 26.5c10.8-3.6 23.6-2.8 32.8 2.9" fill="none" stroke="#191414" strokeWidth="4.6" strokeLinecap="round" />
        <path d="M18 34.8c8.8-2.8 19.2-2 27 2.6" fill="none" stroke="#191414" strokeWidth="3.8" strokeLinecap="round" />
        <path d="M20 42.6c7-2.1 15-1.5 21.2 2.2" fill="none" stroke="#191414" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (platform === 'youtubeMusic') {
    return (
      <svg {...common}>
        <circle cx="32" cy="32" r="30" fill="#FF0000" />
        <circle cx="32" cy="32" r="18.5" fill="none" stroke="#FFFFFF" strokeWidth="3.4" />
        <path d="M26.5 23v18l15-9z" fill="#FFFFFF" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <path
        d="M48.6 8.4 24.3 13.6a2.2 2.2 0 0 0-1.8 2.2v25.7a8.7 8.7 0 0 0-3.8-.8c-4.6 0-8.4 3-8.4 6.6s3.8 6.6 8.4 6.6 8.4-3 8.4-6.6V26.6l19.6-4.2v13.5a8.7 8.7 0 0 0-3.8-.8c-4.6 0-8.4 3-8.4 6.6s3.8 6.6 8.4 6.6 8.4-3 8.4-6.6V10.6a2.2 2.2 0 0 0-2.7-2.2z"
        fill="#FFFFFF"
      />
    </svg>
  );
};
