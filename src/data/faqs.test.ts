import { test } from 'node:test';
import assert from 'node:assert/strict';
import { faqAskSchema, faqStructuredData, faqs } from './faqs';

test('a visitor question needs at least 3 characters', () => assert.equal(faqAskSchema.safeParse({ question: ' a ' }).success, false));
test('a visitor question is capped at 200 characters', () => assert.equal(faqAskSchema.safeParse({ question: 'a'.repeat(201) }).success, false));
test('a normal visitor question is accepted and trimmed', () => {
  const parsed = faqAskSchema.safeParse({ question: '  Do you shoot weddings?  ' });
  assert.equal(parsed.success && parsed.data.question, 'Do you shoot weddings?');
});
test('the nine supplied questions are all present', () => assert.equal(faqs.length, 9));
test('placeholder answers are never sent to search engines', () => {
  assert.equal(faqStructuredData([{ id: 'a', question: 'Q?', answer: '[EDIT] later', colour: 'cream' }]), null);
  const data = faqStructuredData([{ id: 'a', question: 'Q?', answer: '[EDIT] later', colour: 'cream' }, { id: 'b', question: 'Real?', answer: 'Yes.', colour: 'pink' }]);
  assert.deepEqual(data?.mainEntity.map(item => item.name), ['Real?']);
});
