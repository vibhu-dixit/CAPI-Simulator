# Predictive CAPI Queue Pipeline (Demo)

This is a lightweight demo implementing a CP-optimized ingestion pipeline using Next.js + Prisma + Postgres.

## System Design Architecture

The project demonstrates a resilient ingestion pipeline optimized for consistency and partition tolerance:

```mermaid
flowchart TD
  A["CRM Webhook<br/>Event"]
  
  subgraph Ingestion["Ingestion Layer"]
    direction LR
    B["Ingest<br/>Endpoint"] --> C["Check<br/>Idempotency"] --> D["Queue:<br/>PENDING"] --> E["Return 202<br/>Accepted"]
  end
  
  subgraph Processing["Processing Layer"]
    direction LR
    F["Worker<br/>Poll"] --> G["Lock Row<br/>FOR UPDATE"] --> H["Keyword<br/>Scoring"] --> I["SHA-256<br/>Hash PII"] --> J["Queue:<br/>DONE"]
  end
  
  K["React UI<br/>Dashboard"]
  
  A --> Ingestion
  Ingestion --> Processing
  Processing --> K
  
  style A fill:#e8f4f8
  style K fill:#f0e8f8
```

The pipeline prioritizes instant acknowledgment for incoming traffic, durable queue state in Postgres, and a deterministic processor that avoids brittle external inference at the first pass.

## Quick start

1. Copy `.env.example` to `.env.local` and set `DATABASE_URL`.
2. Start Postgres (Docker):

```bash
docker-compose up -d
```

3. Install dependencies and generate Prisma client:

```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
```

4. Run the dev server:

```bash
npm run dev
```

5. In another terminal run the worker:

```bash
npm run worker
```

## How it works

- **Ingestion**: POST a webhook event to `/api/ingest` with `eventId`, `email`, `phone`, and `text`.
- **Idempotency**: Database uniqueness constraint on `event_id` prevents duplicates.
- **Queue**: Event is stored as `PENDING` in Postgres, and `202 Accepted` is returned immediately.
- **Processing**: Background worker polls the queue, locks rows with `SELECT FOR UPDATE SKIP LOCKED`, evaluates conversion probability, and hashes PII.
- **Output**: Final payload is stored in the queue row as `jsonb` and marked `DONE`.
- **Dashboard**: React UI polls `/api/queue` and displays live telemetry and hashed payloads.

See `DESIGN.md` for detailed architectural justification and tradeoffs.
