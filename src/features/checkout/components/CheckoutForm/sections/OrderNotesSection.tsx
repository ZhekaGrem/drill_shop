import { TextareaField } from '@/shared/components/Input';
import styles from '../CheckoutForm.module.scss';

// Лише поле побажань: галочку «Не дзвонити для уточнення» прибрано (власник 2026-12-24)
interface OrderNotesSectionProps {
  orderNotes: string;
  onOrderNotesChange: (value: string) => void;
}

export const OrderNotesSection = ({ orderNotes, onOrderNotesChange }: OrderNotesSectionProps) => (
  <>
    <h3 className={styles.sectionTitle}>Додаткова інформація</h3>
    <TextareaField
      placeholder="Ваші побажання щодо замовлення"
      value={orderNotes}
      onChange={(e) => onOrderNotesChange(e.target.value)}
      minRows={2}
    />
  </>
);
