// src/features/admin/components/RefundOrderButton/RefundOrderButton.tsx
'use client';
import { useState } from 'react';
import { Button, Group, Modal, Stack, Text, Textarea } from '@mantine/core';
import { formatPrice } from '@/shared/utils/format';
import { useRefundOrder } from '@/features/admin/hooks/adminHooks';
import { canRefundOrder, refundConsequence, REFUND_NOTE } from '@/features/admin/model/refund';

interface RefundOrderButtonProps {
  order: {
    id: string;
    orderNumber: string;
    status: string;
    paymentStatus: string;
    totals?: { totalAmount: number };
    totalAmount?: number;
  };
}

/** Повернення коштів з адмінки — єдиний шлях, що дає фіскальний чек повернення */
export function RefundOrderButton({ order }: RefundOrderButtonProps) {
  const [opened, setOpened] = useState(false);
  const [reason, setReason] = useState('');
  const refund = useRefundOrder();

  if (!canRefundOrder(order)) return null;
  const amount = order.totals?.totalAmount ?? order.totalAmount ?? 0;

  const submit = async () => {
    try {
      await refund.mutateAsync({ id: order.id, reason: reason.trim() });
      setOpened(false);
      setReason('');
    } catch {
      // Помилку вже показав хук
    }
  };

  return (
    <>
      <Button size="xs" variant="light" onClick={() => setOpened(true)}>
        Повернути кошти
      </Button>
      <Modal
        opened={opened}
        onClose={() => setOpened(false)}
        title={`Повернути кошти за #${order.orderNumber}`}>
        <Stack gap="sm">
          <Text size="sm">{REFUND_NOTE}</Text>
          <Text size="sm">{refundConsequence(order)}</Text>
          <Textarea
            label="Причина"
            placeholder="Напр.: не підійшов розмір"
            required
            minRows={2}
            value={reason}
            onChange={(event) => setReason(event.currentTarget.value)}
          />
          <Group justify="flex-end">
            <Button variant="default" onClick={() => setOpened(false)}>
              Скасувати
            </Button>
            <Button loading={refund.isPending} disabled={!reason.trim()} onClick={submit}>
              Повернути {formatPrice(amount)}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
