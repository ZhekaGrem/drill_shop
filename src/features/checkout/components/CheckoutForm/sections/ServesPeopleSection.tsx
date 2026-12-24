// Галочка «Служу українському народу»: тікнута — «Пудєкували, дріл безплатно» під нею, сума в підсумку 0, кнопка «Замовити безкоштовно»
import { Checkbox } from '@mantine/core';
import { SERVES_PEOPLE } from '../../../servesPeople';
import styles from '../CheckoutForm.module.scss';

interface ServesPeopleSectionProps {
  checked: boolean;
  onChange: (value: boolean) => void;
}

export const ServesPeopleSection = ({ checked, onChange }: ServesPeopleSectionProps) => (
  <div className={styles.servesPeople}>
    <Checkbox
      label={SERVES_PEOPLE.label}
      checked={checked}
      onChange={(e) => onChange(e.currentTarget.checked)}
      radius={0}
      styles={{ label: { fontFamily: 'var(--font-body)', fontSize: 'var(--text-base)', fontWeight: 600 } }}
    />
    {checked && (
      <p className={styles.servesPeopleThanks} role="status">
        <strong>{SERVES_PEOPLE.thanks}</strong>
      </p>
    )}
  </div>
);
