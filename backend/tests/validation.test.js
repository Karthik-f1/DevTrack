import test from 'node:test';
import assert from 'node:assert/strict';
import { validateTask } from '../src/utils/taskValidation.js';

test('create validates and trims the title', () => {
  assert.deepEqual(validateTask({ title: ' Fix login ' }), { data: { title: 'Fix login' } });
});

test('create accepts title and description at their maximum lengths', () => {
  const title = 'a'.repeat(100);
  const description = 'b'.repeat(1000);

  assert.deepEqual(validateTask({ title, description }), {
    data: { title, description }
  });
});

test('create rejects blank, missing, non-string, and long titles', () => {
  for (const payload of [{}, { title: ' ' }, { title: 42 }, { title: 'a'.repeat(101) }]) {
    assert.ok(validateTask(payload).error);
  }
});

test('invalid enum values and unsupported fields are rejected', () => {
  for (const payload of [
    { title: 'Test', status: 'Unknown' },
    { title: 'Test', priority: 'Urgent' },
    { title: 'Test', type: 'Other' },
    { title: 'Test', _id: '123' },
    { title: 'Test', description: 2 },
    { title: 'Test', description: 'x'.repeat(1001) }
  ]) assert.ok(validateTask(payload).error);
});

test('partial update permits changing only status', () => {
  assert.deepEqual(validateTask({ status: 'Done' }, true), { data: { status: 'Done' } });
});

test('partial update rejects an empty body and invalid shapes', () => {
  for (const payload of [{}, [], null, 'test', { title: ' ' }]) {
    assert.ok(validateTask(payload, true).error);
  }
});
