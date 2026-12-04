import type { Config, Gap, Reading } from './types.ts';
import { acceptedReadings } from './accepted.ts';

/**
 * Tier 2. Report every gap in each device's accepted readings.
 * See "Tier 2" in the README.
 */
export function detectGaps(readings: Reading[], config: Config): Gap[] {
  // Apply the same arrival-order acceptance rules used by summarize.
  const byDevice = new Map<string, number[]>();
  for (const { deviceId, ts } of acceptedReadings(readings, config)) {
    let timestamps = byDevice.get(deviceId);
    if (!timestamps) {
      timestamps = [];
      byDevice.set(deviceId, timestamps);
    }
    timestamps.push(ts);
  }

  const gaps: Gap[] = [];
  for (const [deviceId, timestamps] of byDevice) {
    // Gap detection uses timestamp order, even when readings arrived out of order.
    timestamps.sort((a, b) => a - b);
    for (let i = 1; i < timestamps.length; i++) {
      const start = timestamps[i - 1];
      const end = timestamps[i];
      if (end - start > config.gapMs) {
        gaps.push({ deviceId, start, end });
      }
    }
  }

  // Match the plain string ordering required by the public API.
  return gaps.sort((a, b) => {
    if (a.deviceId < b.deviceId) return -1;
    if (a.deviceId > b.deviceId) return 1;
    return a.start - b.start;
  });
}
