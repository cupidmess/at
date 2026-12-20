import { test } from 'node:test';
import assert from 'node:assert/strict';
import { atContactSchema, validReferenceBytes, referenceLimit } from './at-contact';
const valid = { name: 'Alex', email: 'alex@example.com', projectType: 'Film', idea: 'A portrait of a dancer.' };
for (const key of ['name', 'email', 'projectType', 'idea']) {
  test(`requires ${key}`, () => assert.equal(atContactSchema.safeParse({ ...valid, [key]: '' }).success, false));
}
test('phone is optional', () => assert.equal(atContactSchema.safeParse(valid).success, true));
test('reference links cannot execute scripts', () => assert.equal(atContactSchema.safeParse({ ...valid, referenceUrl: 'javascript:alert(1)' }).success, false));
test('reference files must be genuine supported files', () => {
  assert.equal(validReferenceBytes(new TextEncoder().encode('%PDF-1.4'), 'application/pdf'), true);
  assert.equal(validReferenceBytes(new TextEncoder().encode('<script>'), 'application/pdf'), false);
});
test('reference files have a 2 MB limit', () => assert.equal(validReferenceBytes(new Uint8Array(referenceLimit + 1), 'image/png'), false));
