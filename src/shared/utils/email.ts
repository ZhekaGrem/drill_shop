// src/shared/utils/email.ts
// Email у чекауті (власник 2026-12-24): обовʼязковий, перевіряється формат, а поки людина набирає локальну
// частину — підказки з «@» і популярними поштами (Gmail, ukr.net…). Чисті функції без React: тестуються в node.

/** Популярні пошти в Україні, у порядку показу */
export const EMAIL_PROVIDERS = [
  'gmail.com',
  'ukr.net',
  'icloud.com',
  'outlook.com',
  'hotmail.com',
  'yahoo.com',
  'i.ua',
  'meta.ua',
  'proton.me',
] as const;

const EMAIL_RE = /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i;

export const EMAIL_REQUIRED = 'Вкажіть email — на нього прийде чек';
export const EMAIL_INVALID = 'Неправильний формат email, наприклад ivan@gmail.com';

/** Без пробілів і великих літер: пошта регістру не має, а пробіл — завжди одрук */
export const normalizeEmail = (value: string): string => value.replace(/\s+/g, '').toLowerCase();

export const isValidEmail = (value: string): boolean => EMAIL_RE.test(value);

/** Текст помилки для форми; null — усе гаразд */
export const getEmailError = (value: string): string | null => {
  const email = normalizeEmail(value);
  if (!email) return EMAIL_REQUIRED;
  return isValidEmail(email) ? null : EMAIL_INVALID;
};

/**
 * Підказки під полем: до «@» — локальна частина з кожною поштою, після «@» — лише ті пошти, що починаються
 * з набраного; порожнє поле, готова адреса або чужий домен — без підказок.
 */
export const suggestEmails = (
  value: string,
  providers: readonly string[] = EMAIL_PROVIDERS,
  limit = 6
): string[] => {
  const email = normalizeEmail(value);
  if (!email) return [];
  const at = email.indexOf('@');
  const local = at < 0 ? email : email.slice(0, at);
  if (!local || local.includes('@')) return [];
  const domain = at < 0 ? '' : email.slice(at + 1);
  if (domain && providers.includes(domain)) return [];
  return providers
    .filter((provider) => provider.startsWith(domain))
    .slice(0, limit)
    .map((provider) => `${local}@${provider}`);
};
