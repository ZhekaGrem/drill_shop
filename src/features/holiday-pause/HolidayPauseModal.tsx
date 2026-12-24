// src/features/holiday-pause/HolidayPauseModal.tsx
// Вікно «Ми на святах» замість оплати на основному сайті (config/holiday-pause). Змонтоване один раз у
// LayoutWrapper; відкривають useCart.addItem, чекаут і кнопка «Оформити» в кошику. У Windows 98 — своє вікно.
'use client';

import { Modal } from '@mantine/core';
import { Button } from '@/shared/components/Button/Button';
import { Win98Window } from '@/shared/components/Windows98/Win98Window';
import { HOLIDAY_PAUSE } from '@/shared/config/holiday-pause';
import { useDesign } from '@/shared/hooks/useDesign';
import { useHolidayPauseStore } from '@/shared/stores/holiday-pause';
import styles from './HolidayPauseModal.module.scss';

export const HolidayPauseModal = () => {
  const opened = useHolidayPauseStore((s) => s.opened);
  const close = useHolidayPauseStore((s) => s.close);
  const design = useDesign();

  const body = (
    <>
      <p className={styles.text}>{HOLIDAY_PAUSE.text}</p>
      <Button size="lg" variant="primary" fullWidth onClick={close}>
        {HOLIDAY_PAUSE.button}
      </Button>
    </>
  );

  if (design === 'win98') {
    return (
      <Modal
        opened={opened}
        onClose={close}
        withCloseButton={false}
        centered
        padding={0}
        classNames={{ content: styles.win98Content, body: styles.win98Body }}>
        <Win98Window title={HOLIDAY_PAUSE.title} as="h2">
          <div className={styles.win98Inner}>{body}</div>
        </Win98Window>
      </Modal>
    );
  }

  return (
    <Modal className={styles.modal} opened={opened} onClose={close} title={HOLIDAY_PAUSE.title} centered>
      {body}
    </Modal>
  );
};
