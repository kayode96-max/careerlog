import { test } from 'node:test';
import assert from 'node:assert/strict';
import { xDraftUrl } from '../src/links.ts';

test('encodes X draft text', () => {
  assert.ok(xDraftUrl('a & b').endsWith('a%20%26%20b'));
});
