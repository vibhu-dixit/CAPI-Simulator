# Predictive CAPI Queue Pipeline - Design Justification

## Overview

This project is designed around a single core objective: make ingestion reliable and predictable before adding complexity on top. It intentionally treats Postgres as the primary system of record for both idempotency and queue state, instead of relying on in-memory buffering or opaque external services.

## Ingestion & Idempotency

### Why a unique `event_id` and DB-level enforcement?

- Database uniqueness guarantees are stronger than application logic alone.
- If retries or duplicate webhook deliveries occur, the pipeline rejects them cleanly at ingest time.
- This prevents duplicate signals from being processed, which is critical for conversion optimization systems.

### Tradeoff

- Relying on Postgres means ingest latency depends on DB availability.
- But the alternate—accepting duplicates and deduplicating later—introduces much higher risk for inflated ad signal quality.

## Queue Persistence in Postgres

### Why store queue rows in a table?

- `event_queue` serves as durable state for every event.
- It provides an audit trail of `PENDING`, `PROCESSING`, and `DONE` states.
- If the worker crashes, no data is lost; the queue can resume from the database.

### Tradeoff

- Postgres is not a specialized queuing system.
- However, for a demo and a reliable prototype, it is far easier to maintain than adding Kafka/RabbitMQ.
- Using Postgres also simplifies local development and keeps the core system minimal.

## Worker Loop & Row Locking

### Why `SELECT FOR UPDATE SKIP LOCKED`?

- It allows the worker to claim a pending row without blocking or racing with another worker.
- This pattern supports eventual horizontal scaling if multiple workers are added later.
- It preserves sequential processing semantics while keeping the queue durable.

### Tradeoff

- This pattern is inherently database-bound and can be slower than an in-memory queue.
- But it produces a stronger guarantee of single-consumer processing, which is valuable for exact-once workflows.

## Deterministic Evaluator

### Why keyword-based scoring instead of an LLM?

- It makes the pipeline predictable and reproducible.
- It avoids latency, nondeterminism, and dependency on external inference services.
- For a proof-of-concept, it is better to show the flow clearly than to rely on a black box.

### Tradeoff

- The evaluation is less sophisticated than a full predictive model.
- On the other hand, it is fast, transparent, and appropriate for demonstrating the system design.

## Privacy & Payload Marshalling

### Why hash PII before output?

- This mirrors best practices for sensitive data in conversion APIs.
- Hashing email and phone with SHA-256 ensures the final payload is privacy-safe.
- The output format is shaped to look like a CAPI-compatible event.

### Tradeoff

- Raw data is no longer available after hashing.
- That is acceptable in a privacy-first pipeline, and it reduces risk for downstream consumers.

## UI Layer

### Why a lightweight dashboard?

- It makes the pipeline observable without introducing heavy frontend complexity.
- The dashboard validates the architecture: ingest, queue state, and processed output are all visible.

### Tradeoff

- The UI is intentionally minimal.
- The goal is to demonstrate the backend design, not build a full production analytics interface.

## Overall Design Principles

- Separate ingestion from processing: keep the `202 Accepted` path fast.
- Use the database to enforce correctness, not just persistence.
- Favor deterministic behavior in the first iteration.
- Make privacy and auditing explicit through hashed payloads and queue state.

## Possible Improvements

- Add a proper scheduling or cron-based worker instead of an infinite loop.
- Add stronger schema validation for event payloads.
- Introduce an event broker for higher throughput workloads.
- Replace the keyword scorer with a learnable scoring model once the pipeline is stable.

## Summary

This project is not just a demo of a predictive pipeline. It is a demo of backend engineering discipline: durable ingestion, fault-tolerant queueing, safe sequential processing, and privacy-conscious output shaping.
