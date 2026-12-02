import test from 'node:test';
import assert from 'node:assert/strict';
import { quote } from './pricing.mjs';

test('basic wash repeats in 6kg bands with explicit scale boundaries', () => {
  for (const [weight, count] of [[0.1,1],[6,1],[6.5,1],[6.6,2],[12,2],[12.4,2],[12.5,3],[18.4,3],[18.5,4],[24.5,5]]) {
    assert.deepEqual(quote('wash', weight), [count * 6, count * 140, count]);
  }
});
test('rejects invalid scale input', () => {
  for (const weight of [0,-1,NaN,Infinity,'6.5',6.55,600.1]) assert.equal(quote('wash', weight), null);
  assert.equal(quote('missing', 2), null);
});
test('drying price is unchanged', () => {
  assert.deepEqual(quote('dry',4),[4,170]);
  assert.equal(quote('dry',4.1),null);
});
