// src/features/checkout/types.ts - IMPROVED VALIDATION
import { z } from 'zod';
import { getTelegramHandleError, normalizeTelegramHandle } from '@/shared/utils/telegram-handle';
import { getEmailError, normalizeEmail } from '@/shared/utils/email';

// Delivery data schema
export const deliveryDataSchema = z.object({
  cityRef: z.string().optional(),
  cityName: z.string().optional(),
  warehouseRef: z.string().optional(),
  warehouseName: z.string().optional(),
});

// Shipping address schema
export const shippingAddressSchema = z.object({
  firstName: z.string().min(1, 'Імʼя є обовʼязковим'),
  lastName: z.string().min(1, 'Прізвище є обовʼязковим'),
  address1: z.string().min(3, 'Введіть повну адресу'),
  city: z.string(), // Може бути порожнім для "Інший спосіб"
  zipCode: z.string().default('00000'),
  country: z.string().default('UA'),
  phone: z.string().regex(/^(\+380\d{9}|0\d{9})$/, 'Введіть телефон у форматі +380XXXXXXXXX або 0XXXXXXXXX'),
});

// Main checkout schema with conditional validation
export const checkoutSchema = z
  .object({
    // Обовʼязковий (власник 2026-12-24): на нього йде фіскальний чек, а без нього платіж не створювався
    guestEmail: z
      .string()
      .default('')
      .transform(normalizeEmail)
      .superRefine((value, ctx) => {
        const error = getEmailError(value);
        if (error) ctx.addIssue({ code: z.ZodIssueCode.custom, message: error });
      }),
    // Обовʼязковий: «@» першим ставить сама форма, тут — фінальна перевірка формату
    guestTelegram: z
      .string()
      .transform(normalizeTelegramHandle)
      .superRefine((value, ctx) => {
        const error = getTelegramHandleError(value);
        if (error) ctx.addIssue({ code: z.ZodIssueCode.custom, message: error });
      }),
    notes: z.string().optional(),
    // «Служу українському народу» (власник 2026-12-24): замовлення без оплати
    servesUkrainianPeople: z.boolean().default(false),
    // Лише Нова Пошта (власник 2026-12-24): «Інший спосіб» прибрано
    deliveryMethod: z.enum(['nova_poshta'], {
      required_error: 'Виберіть спосіб доставки',
    }),
    paymentMethod: z.enum(['liqpay', 'monobank'], {
      required_error: 'Виберіть спосіб оплати',
    }),
    shippingAddress: shippingAddressSchema,
    deliveryData: deliveryDataSchema.optional(),
    discountCode: z.string().optional(),
  })
  .refine(
    (data) => {
      // Conditional validation for Nova Poshta
      if (data.deliveryMethod === 'nova_poshta') {
        return data.deliveryData?.cityRef && data.deliveryData?.warehouseRef;
      }
      return true;
    },
    {
      message: 'Для Нової Пошти обовʼязково оберіть місто та відділення',
      path: ['deliveryData'],
    }
  )
  .refine(
    (data) => {
      // Для Нової Пошти city має бути заповненим
      if (data.deliveryMethod === 'nova_poshta') {
        return data.shippingAddress.city && data.shippingAddress.city.length > 0;
      }
      return true;
    },
    {
      message: 'Місто є обовʼязковим для Нової Пошти',
      path: ['shippingAddress', 'city'],
    }
  );

export type CheckoutFormData = z.infer<typeof checkoutSchema>;

// Validation helper for guest email
export const validateGuestEmail = (data: CheckoutFormData, isAuthenticated: boolean): boolean => {
  if (!isAuthenticated && !data.guestEmail) {
    return false;
  }
  return true;
};
