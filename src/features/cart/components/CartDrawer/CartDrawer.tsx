// src/features/cart/components/CartDrawer.tsx - Mobile optimized

'use client';
import { Drawer, Text, ScrollArea, Stack, Group, Divider, Loader, Center, Box, em } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { usePathname } from 'next/navigation';

import { IconCart3, IconX } from '@/shared/components/Svg';
import { useCartDrawerState, useCartDrawerActions } from '@/shared/stores/cart';
import { useCart } from '@/features/cart/hooks/useCart';
import { CartList } from '../CartList/CartList';
import { formatPrice } from '@/shared/utils/format';
import Link from 'next/link';
import { isPurchasePaused } from '@/shared/config/holiday-pause';
import { openHolidayPause } from '@/shared/stores/holiday-pause';
import { Button } from '@/shared/components/Button/Button';
import styles from './CartDrawer.module.scss';

export const CartDrawer = () => {
  const pathname = usePathname();
  const basePath = pathname?.startsWith('/telegram') ? '/telegram' : '';

  const isOpen = useCartDrawerState();
  const { close } = useCartDrawerActions();
  const { items, calculations, isLoading, error } = useCart();

  // Mobile detection
  const isMobile = useMediaQuery(`(max-width: ${em(768)})`);

  // Safe check for items
  const hasItems = items && items.length > 0;

  return (
    <Drawer
      opened={isOpen}
      onClose={close}
      title="Кошик"
      position="right"
      size={isMobile ? '100%' : 'lg'} // Full width on mobile
      overlayProps={{ opacity: 0.5, blur: 4 }}
      closeButtonProps={{
        icon: <IconX />,
      }}
      styles={{
        header: {
          backgroundColor: 'var(--background)',
        },
        body: {
          padding: isMobile ? '0' : undefined,
          height: '100%',
          backgroundColor: 'var(--background)',
        },
        content: {
          display: 'flex',
          flexDirection: 'column',
        },
      }}>
      <Stack h="100%" justify="space-between" gap={0} className={styles.drawer}>
        {/* error і порожній стан більше не малюються одночасно: раніше людина
            бачила «Помилка завантаження кошика» і «Ваш кошик порожній» поруч. */}
        {error && !isLoading && (
          <Box p="md" className={styles.body}>
            <Text size="sm" c="red">
              {error}
            </Text>
          </Box>
        )}

        {/* Content */}
        <ScrollArea
          flex={1}
          offsetScrollbars
          styles={{
            viewport: {
              padding: isMobile ? '16px 20px' : '16px',
            },
          }}>
          {/* isLoading перевіряємо ПЕРШИМ. Стор кошика ініціалізується
              асинхронно, тож items спершу порожній — і власник повного кошика
              бачив «Ваш кошик порожній» щоразу, коли відкривав шухляду.
              Але спінер має право заступати ЛИШЕ порожній екран: коли товари
              вже на місці (злиття гостьового кошика при вході), список
              лишається на екрані й тихо оновлюється. */}
          {isLoading && !hasItems ? (
            <Center py="xl">
              <Loader size="sm" />
            </Center>
          ) : !hasItems ? (
            <Center py="xl">
              <Stack align="center">
                <IconCart3 />
                <Text ta="center" size={isMobile ? 'md' : 'sm'}>
                  Кошик поки що порожній
                </Text>
                <Link href={`${basePath}/catalog`}>
                  <Button onClick={close} size={isMobile ? 'md' : 'sm'}>
                    Перейти до каталогу
                  </Button>
                </Link>
              </Stack>
            </Center>
          ) : (
            <Stack gap={0}>
              <CartList items={items} compact />
            </Stack>
          )}
        </ScrollArea>

        {/* Footer with total and checkout. Тримається на самих товарах:
            прив'язка до isLoading змушувала підсумок і кнопки зникати й
            вискакувати назад після кожної зміни кошика */}
        {hasItems && (
          <Stack gap="md" pt="md">
            <Divider className={styles.divider} />

            <Group justify="space-between" p="md">
              <Text fw={700} size="lg">
                Загалом:
              </Text>
              <Text fw={700} size="xl">
                {formatPrice(calculations.totalAmount)}
              </Text>
            </Group>

            <Stack gap="xs" p="md">
              <Link
                href={`${basePath}/checkout`}
                onClick={(event) => {
                  // Свята: з товарами основного сайту на чекаут не ведемо — вікно (config/holiday-pause)
                  if (items.some((item) => isPurchasePaused(item.product?.slug))) {
                    event.preventDefault();
                    close();
                    openHolidayPause();
                  }
                }}>
                <Button size="lg" fullWidth onClick={close}>
                  Оформити замовлення
                </Button>
              </Link>
              <Link href={`${basePath}/cart`}>
                <Button variant="secondary" size="lg" fullWidth onClick={close}>
                  Переглянути кошик
                </Button>
              </Link>
            </Stack>
          </Stack>
        )}
      </Stack>
    </Drawer>
  );
};
