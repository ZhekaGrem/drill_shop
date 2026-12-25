// src/app/payment/success/[orderId]/PaymentSuccess.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Loader } from '@mantine/core';
import { IconAlertCircle, IconCircleCheck, IconClock } from '@tabler/icons-react';
import { usePaymentStatus } from '@/features/payment/hooks/usePayment';
import { Button } from '@/shared/components/Button/Button';
import { StatusPage } from '@/shared/components/StatusPage/StatusPage';
import { ListGroup, ListRow } from '@/shared/components/ListGroup/ListGroup';

// Скільки чекаємо відповідь від сервера перед тим, як визнати перевірку
// такою, що не вдалася. Без цього завислий запит (мертва мережа, обірваний
// редірект) тримав би спінер вічно — isLoading ніколи сам не стає false,
// якщо fetch просто не відповідає.
const VERIFY_TIMEOUT_MS = 15000;

const PaymentSuccessPage = () => {
  const params = useParams();

  const orderId = params?.orderId as string;

  const { data: paymentData, isLoading, error } = usePaymentStatus(orderId, !!orderId);

  // isLoading вмикається лише на перший фетч — якщо запит завис (не помилка,
  // не відповідь), isLoading лишається true нескінченно. Таймаут переводить
  // такий стан у той самий «не вдалося перевірити», що й реальна помилка.
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    if (!orderId || !isLoading) return;

    const timer = setTimeout(() => setTimedOut(true), VERIFY_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [orderId, isLoading]);

  if (!orderId) {
    return (
      <StatusPage
        tone="error"
        icon={<IconAlertCircle stroke={1.5} />}
        title="Невірний ідентифікатор замовлення"
        description="Посилання пошкоджене або застаріле."
        actions={
          <Link href="/">
            <Button variant="primary">На головну</Button>
          </Link>
        }
      />
    );
  }

  if (isLoading && !timedOut) {
    return (
      <StatusPage
        icon={<Loader size="sm" />}
        eyebrow="Зачекайте"
        title="Перевіряємо статус оплати"
        description="Це займає кілька секунд — не закривайте сторінку."
      />
    );
  }

  if (error || !paymentData) {
    return (
      <StatusPage
        tone="error"
        icon={<IconAlertCircle stroke={1.5} />}
        title="Не вдалося перевірити платіж"
        description="Спробуйте оновити сторінку. Якщо кошти списано, а статус не змінився — напишіть у підтримку."
        actions={
          <>
            <Button variant="primary" onClick={() => window.location.reload()}>
              Спробувати знову
            </Button>
            <Link href="/contact">
              <Button variant="secondary">Підтримка</Button>
            </Link>
          </>
        }
      />
    );
  }

  // Сторінки замовлення нема (власник 2026-12-25): лише номер, далі власник пише покупцю в Telegram
  const orderRef = paymentData.orderNumber || orderId;
  const isSuccess = paymentData.status === 'PAID';
  const isPending = paymentData.status === 'PENDING';

  if (isPending) {
    return (
      <StatusPage
        icon={<IconClock stroke={1.5} />}
        eyebrow="Оплата в обробці"
        title="Платіж ще обробляється"
        description="Щойно банк підтвердить оплату, ми отримаємо замовлення і напишемо вам у Telegram."
        actions={
          <Link href="/catalog">
            <Button variant="primary">До каталогу</Button>
          </Link>
        }>
        <ListGroup>
          <ListRow title="Номер замовлення" value={orderRef} />
        </ListGroup>
      </StatusPage>
    );
  }

  if (!isSuccess) {
    return (
      <StatusPage
        tone="error"
        icon={<IconAlertCircle stroke={1.5} />}
        eyebrow="Оплата не пройшла"
        title="Платіж не вдалося обробити"
        description="Спробуйте ще раз або оберіть інший спосіб оплати."
        actions={
          <>
            <Link href="/checkout">
              <Button variant="primary">Спробувати знову</Button>
            </Link>
            <Link href="/contact">
              <Button variant="secondary">Підтримка</Button>
            </Link>
          </>
        }>
        <ListGroup>
          <ListRow title="Номер замовлення" value={orderRef} />
        </ListGroup>
      </StatusPage>
    );
  }

  return (
    <StatusPage
      tone="success"
      icon={<IconCircleCheck stroke={1.5} />}
      eyebrow="Оплачено"
      title="Оплата пройшла успішно"
      description="Дякуємо! Ми напишемо вам у Telegram, коли відправимо посилку."
      actions={
        <Link href="/catalog">
          <Button variant="primary">До каталогу</Button>
        </Link>
      }>
      <ListGroup>
        <ListRow title="Номер замовлення" value={orderRef} />
      </ListGroup>
    </StatusPage>
  );
};

export default PaymentSuccessPage;
