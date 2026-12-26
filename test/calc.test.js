import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitBill } from '../src/calc.js';

test('splits a bill with tip', () => {
  assert.deepEqual(splitBill(200, 12, 4), { total: 224, perPerson: 56 });
});

test('rounds each share up so the bill is covered', () => {
  assert.deepEqual(splitBill(100, 0, 3), { total: 100, perPerson: 33.34 });
});

test('handles floating point amounts', () => {
  assert.equal(splitBill(0.1 + 0.2, 0, 1).total, 0.3);
});

test('rejects invalid input', () => {
  assert.throws(() => splitBill(-1, 10, 2), RangeError);
  assert.throws(() => splitBill(100, 101, 2), RangeError);
  assert.throws(() => splitBill(100, 10, 0), RangeError);
  assert.throws(() => splitBill(100, 10, 1.5), RangeError);
  assert.throws(() => splitBill(NaN, 10, 2), RangeError);
});
