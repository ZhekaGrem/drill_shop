// Email у чекауті: обовʼязковий, формат, підказки з «@» і поштами (власник 2026-12-24).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  EMAIL_INVALID,
  EMAIL_PROVIDERS,
  EMAIL_REQUIRED,
  getEmailError,
  isValidEmail,
  normalizeEmail,
  suggestEmails,
} from '../src/shared/utils/email.ts';

test('suggestions: local part gets every provider until «@» is typed', () => {
  assert.deepEqual(
    suggestEmails('yana'),
    EMAIL_PROVIDERS.slice(0, 6).map((p) => `yana@${p}`)
  );
  assert.deepEqual(
    suggestEmails('Ya Na'),
    EMAIL_PROVIDERS.slice(0, 6).map((p) => `yana@${p}`)
  );
  assert.deepEqual(suggestEmails(''), []);
  assert.deepEqual(suggestEmails('@gmail.com'), [], 'no local part — nothing to suggest');
});

test('suggestions: after «@» only providers that start with the typed domain', () => {
  assert.deepEqual(
    suggestEmails('yana@'),
    EMAIL_PROVIDERS.slice(0, 6).map((p) => `yana@${p}`)
  );
  assert.deepEqual(suggestEmails('yana@g'), ['yana@gmail.com']);
  assert.deepEqual(suggestEmails('yana@u'), ['yana@ukr.net']);
  assert.deepEqual(suggestEmails('yana@i'), ['yana@icloud.com', 'yana@i.ua']);
  assert.deepEqual(suggestEmails('yana@gmail.com'), [], 'complete address — list closes');
  assert.deepEqual(suggestEmails('yana@company.ua'), [], 'own domain — no noise');
});

test('validation: required, format, normalisation', () => {
  assert.equal(getEmailError(''), EMAIL_REQUIRED);
  assert.equal(getEmailError('   '), EMAIL_REQUIRED);
  assert.equal(getEmailError('yana'), EMAIL_INVALID);
  assert.equal(getEmailError('yana@'), EMAIL_INVALID);
  assert.equal(getEmailError('yana@gmail'), EMAIL_INVALID);
  assert.equal(getEmailError('Yana@Gmail.com'), null);
  assert.equal(normalizeEmail(' Yana.D @Gmail.com '), 'yana.d@gmail.com');
  assert.equal(isValidEmail('ivan.petrenko+shop@ukr.net'), true);
  assert.equal(isValidEmail('ivan@@ukr.net'), false);
});
