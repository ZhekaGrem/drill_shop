// src/shared/components/Input/EmailInput.tsx
// Поле email із підказками (власник 2026-12-24): людина набирає «yana» — під полем зʼявляються
// yana@gmail.com, yana@ukr.net…; після «@» лишаються лише пошти, що починаються з набраного. Клік або Enter
// підставляє адресу. Значення зберігається без пробілів і великих літер (utils/email). Контрольоване поле
// для react-hook-form Controller, як TelegramInput.
'use client';

import { forwardRef, useId, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { normalizeEmail, suggestEmails } from '@/shared/utils/email';
import { Input } from './Input';
import styles from './EmailInput.module.scss';

interface EmailInputProps {
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
  error?: string;
  description?: string;
  disabled?: boolean;
}

export const EmailInput = forwardRef<HTMLInputElement, EmailInputProps>(
  ({ value = '', onChange, onBlur, placeholder = 'ivan@gmail.com', ...props }, ref) => {
    const listId = useId();
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);
    const suggestions = open ? suggestEmails(value) : [];
    const at = value.indexOf('@');
    const local = at < 0 ? value : value.slice(0, at);

    const pick = (email: string) => {
      onChange?.(email);
      setOpen(false);
      setActive(-1);
    };

    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (!suggestions.length) return;
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActive((i) => (i + 1) % suggestions.length);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
      } else if (event.key === 'Enter' && active >= 0) {
        event.preventDefault();
        pick(suggestions[active]);
      } else if (event.key === 'Escape') {
        setOpen(false);
        setActive(-1);
      }
    };

    return (
      <div className={styles.wrap}>
        <Input
          ref={ref}
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={value}
          placeholder={placeholder}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={suggestions.length > 0}
          aria-controls={listId}
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            onChange?.(normalizeEmail(event.target.value));
            setOpen(true);
            setActive(-1);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => {
            // Клік по підказці йде через onMouseDown і спрацьовує раніше за blur
            setOpen(false);
            setActive(-1);
            onBlur?.();
          }}
          {...props}
        />
        {suggestions.length > 0 && (
          <ul id={listId} role="listbox" className={styles.list} aria-label="Підказки пошти">
            {suggestions.map((email, index) => (
              <li
                key={email}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                className={styles.item}
                onMouseDown={(event) => {
                  event.preventDefault();
                  pick(email);
                }}
                onMouseEnter={() => setActive(index)}>
                <span className={styles.local}>{local}</span>
                <span className={styles.domain}>{email.slice(local.length)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }
);

EmailInput.displayName = 'EmailInput';
