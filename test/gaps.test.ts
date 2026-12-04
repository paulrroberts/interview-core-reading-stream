import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, detectGaps, type Reading } from '../src/index.ts';

const r = (deviceId: string, ts: number, seq: number, value: number | null = 1): Reading => ({
  deviceId,
  ts,
  seq,
  value,
});

test('empty input, one reading, and an exact threshold produce no gaps', () => {
  assert.deepEqual(detectGaps([], DEFAULT_CONFIG), []);
  assert.deepEqual(detectGaps([r('a', 0, 1)], DEFAULT_CONFIG), []);
  assert.deepEqual(detectGaps([r('a', 0, 1), r('a', 10_000, 2)], DEFAULT_CONFIG), []);
});

test('finds gaps between consecutive timestamps, not arrival neighbors', () => {
  // The larger lateness allowance lets all three out-of-order arrivals be accepted.
  const config = { ...DEFAULT_CONFIG, maxLatenessMs: 30_000 };
  const out = detectGaps([r('a', 25_000, 3), r('a', 0, 1), r('a', 12_000, 2)], config);
  assert.deepEqual(out, [
    { deviceId: 'a', start: 0, end: 12_000 },
    { deviceId: 'a', start: 12_000, end: 25_000 },
  ]);
});

test('invalid readings, resends, and late readings do not split a gap', () => {
  const out = detectGaps([
    r('a', 0, 1),
    r('a', 10_000, 2, null),
    r('a', 10_000, 2), // A valid resend cannot replace the invalid first arrival.
    r('a', 20_000, 3),
    r('a', 5_000, 4), // Too late after the accepted reading at 20 s.
  ], DEFAULT_CONFIG);
  assert.deepEqual(out, [{ deviceId: 'a', start: 0, end: 20_000 }]);
});

test('sorts multiple gaps by plain device ID, then start time', () => {
  const config = { ...DEFAULT_CONFIG, maxLatenessMs: 50_000 };
  const out = detectGaps([
    r('b', 0, 1), r('b', 15_000, 2),
    r('a', 45_000, 3), r('a', 0, 1), r('a', 20_000, 2),
  ], config);
  assert.deepEqual(out, [
    { deviceId: 'a', start: 0, end: 20_000 },
    { deviceId: 'a', start: 20_000, end: 45_000 },
    { deviceId: 'b', start: 0, end: 15_000 },
  ]);
});
