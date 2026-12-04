import type { Config, Reading, WindowSummary } from './types.ts';
import { acceptedReadings } from './accepted.ts';

type Aggregate = { count: number; sum: number; min: number; max: number };

/**
 * Tier 1. Clean `readings` (given in arrival order) and summarize each
 * device's accepted readings per window. See "Rules" in the README.
 */
export function summarize(readings: Reading[], config: Config): WindowSummary[] {
  // Group accepted readings by device and tumbling window.
  const windows = new Map<string, Map<number, Aggregate>>();

  for (const { deviceId, ts, value } of acceptedReadings(readings, config)) {
    // Flooring also places timestamps before the Unix epoch in the correct window.
    const windowStart = Math.floor(ts / config.windowMs) * config.windowMs;
    let deviceWindows = windows.get(deviceId);
    if (!deviceWindows) {
      deviceWindows = new Map();
      windows.set(deviceId, deviceWindows);
    }

    // Keep a running sum so the average can be calculated when summaries are built.
    const aggregate = deviceWindows.get(windowStart);
    if (aggregate) {
      aggregate.count++;
      aggregate.sum += value;
      aggregate.min = Math.min(aggregate.min, value);
      aggregate.max = Math.max(aggregate.max, value);
    } else {
      deviceWindows.set(windowStart, { count: 1, sum: value, min: value, max: value });
    }
  }

  // Convert aggregates to public summaries, then sort by plain device ID and window start.
  const summaries: WindowSummary[] = [];
  for (const [deviceId, deviceWindows] of windows) {
    for (const [windowStart, { count, sum, min, max }] of deviceWindows) {
      summaries.push({ deviceId, windowStart, count, min, max, avg: sum / count });
    }
  }

  return summaries.sort((a, b) => {
    if (a.deviceId < b.deviceId) return -1;
    if (a.deviceId > b.deviceId) return 1;
    return a.windowStart - b.windowStart;
  });
}
