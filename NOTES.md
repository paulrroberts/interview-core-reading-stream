# Exercise notes

## Progress checklist

- [x] Read the requirements, source, configuration, and existing tests.
- [x] Create the `solution` branch from `main`.
- [x] Implement Tier 1 reading acceptance and window summaries.
- [x] Add focused Tier 1 edge-case tests and run `npm test`.
- [x] Implement Tier 2 gap detection using the same acceptance rules, if time permits.
- [x] Add gap-detection tests, if implemented.
- [x] Run the CLI against the sample data and review the final diff.
- [x] Update these notes with completed work, skipped work, assumptions, and next steps.
- [x] Review any AI session transcript before adding it to `transcripts/`.
- [ ] Commit the finished work and record the submission SHA.

## Completed

Tier 1 summaries and Tier 2 gap detection share the same arrival-order acceptance rules. I added focused tests for both; `npm test` and the sample CLI run passed.

## Skipped

Bounded-memory streaming and p95. Streaming needs a separate design for closing windows and limiting sequence-number history; I prioritized complete, tested batch functions within the time available.

## Assumptions

A duplicate is identified by device ID and sequence number, including when the first arrival was rejected. Readings follow the declared types, and configuration values are valid.

## With more time

Design and test the streaming memory bound, then consider p95 and additional numeric edge cases.
