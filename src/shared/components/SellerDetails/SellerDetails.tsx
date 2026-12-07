// src/shared/components/SellerDetails/SellerDetails.tsx
// Реквізити продавця пунктами списку (оферта, політика конфіденційності, повернення). Батьківський <ul> і його
// стилі лишаються за сторінкою. Незаповнені в env реквізити не показуються.
import { seller, sellerRows } from '@/shared/config/seller';
import { siteConfig } from '@/shared/config/site';

export const SellerDetails = () => (
  <>
    {sellerRows(seller, siteConfig.contacts.email).map((row) => (
      <li key={row.label}>
        <strong>{row.label}:</strong> {row.value}
      </li>
    ))}
  </>
);
