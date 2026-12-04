import type { Config, Reading } from './types.ts';

type AcceptedReading = { deviceId: string; ts: number; value: number };

/** Yield accepted readings in arrival order, without changing the input. */
export function* acceptedReadings(readings: Reading[], config: Config): Generator<AcceptedReading> {
  // Keep duplicate history and the newest accepted timestamp separately for each device.
  const devices = new Map<string, { seenSeq: Set<number>; newestTs: number | undefined }>();

  for (const reading of readings) {
    let device = devices.get(reading.deviceId);
    if (!device) {
      device = { seenSeq: new Set(), newestTs: undefined };
      devices.set(reading.deviceId, device);
    }

    // Every arrival claims its sequence number, including invalid and late ones.
    if (device.seenSeq.has(reading.seq)) continue;
    device.seenSeq.add(reading.seq);

    // Invalid or late readings do not advance the accepted timestamp.
    const value = reading.value;
    if (value === null || !Number.isFinite(value)) continue;
    if (value < config.validRange.min || value > config.validRange.max) continue;
    if (device.newestTs !== undefined && reading.ts < device.newestTs - config.maxLatenessMs) continue;

    // An accepted out-of-order reading must not move the timestamp backward.
    device.newestTs = Math.max(device.newestTs ?? reading.ts, reading.ts);
    yield { deviceId: reading.deviceId, ts: reading.ts, value };
  }
}
