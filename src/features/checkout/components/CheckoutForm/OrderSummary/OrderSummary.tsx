import { Checkbox } from '@mantine/core';
import { UseFormReturn } from 'react-hook-form';
import Link from 'next/link';
import { Button } from '@/shared/components/Button/Button';
import { PromoCodeInput } from '../../PromoCodeInput/PromoCodeInput';
import { CartItemsList } from './CartItemsList';
import { OrderTotals } from './OrderTotals';
import { DELAY_NOTICE } from '../../../orderNotice';
import { SERVES_PEOPLE } from '../../../servesPeople';
import styles from '../CheckoutForm.module.scss';

interface OrderSummaryProps {
  items: any[];
  totalAmount: number;
  /** Галочка «Служу українському народу»: до сплати 0 */
  servesPeople?: boolean;
  appliedDiscount: {
    code: string;
    amount: number;
    id: string;
    name: string;
  } | null;
  doNotCall: boolean;
  isSubmitting: boolean;
  isCartLoading: boolean;
  onApplyDiscount: (discountData: any) => void;
  onRemoveDiscount: () => void;
  onDoNotCallChange: (value: boolean) => void;
  form: UseFormReturn<any>;
}

export const OrderSummary = ({
  items,
  totalAmount,
  servesPeople = false,
  appliedDiscount,
  doNotCall,
  isSubmitting,
  isCartLoading,
  onApplyDiscount,
  onRemoveDiscount,
  onDoNotCallChange,
}: OrderSummaryProps) => {
  return (
    // Підсумок-«документ»: зовнішня картка на повносиловому градієнті,
    // всередині — біла картка даних (як паспорт з вкладеним бланком).
    <div className={styles.orderSummary}>
      <div className={styles.orderSummaryInner}>
        <h3 className={styles.summaryTitle}>Ваше замовлення</h3>

        <CartItemsList items={items} />

        <div className={styles.promoSection}>
          <PromoCodeInput
            orderAmount={totalAmount}
            onApply={onApplyDiscount}
            onRemove={onRemoveDiscount}
            appliedCode={appliedDiscount?.code}
            disabled={isSubmitting}
          />
        </div>

        <OrderTotals
          subtotal={totalAmount}
          discount={servesPeople ? null : appliedDiscount}
          servesPeople={servesPeople}
        />

        <p className={styles.delayNotice} role="note">
          {DELAY_NOTICE}
        </p>

        <Checkbox
          label="Не дзвонити для уточнення"
          checked={doNotCall}
          onChange={(e) => onDoNotCallChange(e.currentTarget.checked)}
          className={styles.checkboxMobile}
        />

        <Button
          type="submit"
          size="lg"
          variant="primary"
          fullWidth
          className={styles.phoneOnly}
          loading={isSubmitting}
          disabled={isCartLoading || items.length === 0}>
          {isSubmitting ? 'Замовляємо…' : servesPeople ? SERVES_PEOPLE.button : 'Замовити'}
        </Button>

        <div className={styles.agreementNoticePhone}>
          <p className={styles.agreementText}>
            Натискаючи «Замовити», ви погоджуєтесь з умовами{' '}
            <Link href="/public-offer" className={styles.agreementLink}>
              публічної оферти
            </Link>{' '}
            та{' '}
            <Link href="/privacy-policy" className={styles.agreementLink}>
              політики конфіденційності
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
};
