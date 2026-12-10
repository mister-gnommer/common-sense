import assert from 'node:assert/strict';
import { test } from 'node:test';

import { selectDashboardLocale } from '../src/i18n/dashboard-locale.ts';

test('chooses Polish when it is the first preferred language', () => {
  assert.equal(selectDashboardLocale([{ languageCode: 'pl' }, { languageCode: 'en' }]), 'pl');
});

test('respects English as the first preferred language', () => {
  assert.equal(selectDashboardLocale([{ languageCode: 'en' }, { languageCode: 'pl' }]), 'en');
});

test('falls back to English if only a later preferred language is Polish', () => {
  assert.equal(selectDashboardLocale([{ languageCode: 'de' }, { languageCode: 'pl' }]), 'en');
});

test('falls back to English when the first language code is missing', () => {
  assert.equal(selectDashboardLocale([{ languageCode: null }, { languageCode: 'pl' }]), 'en');
  assert.equal(selectDashboardLocale([]), 'en');
});
