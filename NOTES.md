# Exercise notes

## Progress checklist

- [x] Read the requirements, source, configuration, and existing tests.
- [x] Create the `solution` branch from `main`.
- [ ] Implement Tier 1 reading acceptance and window summaries.
- [ ] Add focused Tier 1 edge-case tests and run `npm test`.
- [ ] Implement Tier 2 gap detection using the same acceptance rules, if time permits.
- [ ] Add gap-detection tests, if implemented.
- [ ] Run the CLI against the sample data and review the final diff.
- [ ] Update these notes with completed work, skipped work, assumptions, and next steps.
- [ ] Review any AI session transcript before adding it to `transcripts/`.
- [ ] Commit the finished work and record the submission SHA.

## Current scope

Prioritize a clean Tier 1 implementation. Gap detection is the next task if time remains. Streaming and p95 are stretch work.

## Assumptions to confirm during implementation

- A duplicate is identified by `deviceId` and `seq`, even if a resend carries a different timestamp or value.
- Inputs conform to the declared types, and configuration values such as `windowMs` are valid.

## Completed, skipped, and next steps

Planning and branch setup are complete. Implementation has not started. Update this section as work progresses.
