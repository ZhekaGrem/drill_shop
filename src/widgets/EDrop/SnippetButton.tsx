// src/widgets/EDrop/SnippetButton.tsx
// Кнопка play поверх обкладинки: грає сніпет альбому. Поки файла немає на сервері, кнопки немає.
'use client';

import { IconPlayerPauseFilled, IconPlayerPlayFilled } from '@tabler/icons-react';
import { useSnippet } from './snippet-player';

interface SnippetButtonProps {
  src: string;
  title: string;
  className: string;
}

export const SnippetButton = ({ src, title, className }: SnippetButtonProps) => {
  const { available, playing, toggle } = useSnippet(src);
  if (!available) return null;

  return (
    <button
      type="button"
      className={className}
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? `Пауза: «${title}»` : `Послухати сніпет «${title}»`}>
      {playing ? (
        <IconPlayerPauseFilled size={28} aria-hidden="true" />
      ) : (
        <IconPlayerPlayFilled size={28} aria-hidden="true" />
      )}
    </button>
  );
};
