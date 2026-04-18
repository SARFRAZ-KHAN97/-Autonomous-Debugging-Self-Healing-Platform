# Autonomous Debugging & Self-Healing System

Production-grade observability platform for collecting logs and metrics, detecting incidents, explaining failures, and driving assisted remediation.

## Current Milestone

This repository is scaffolded as a monorepo with four primary surfaces:

- `apps/web`: Next.js dashboard
- `apps/api`: Fastify backend for ingest, incidents, actions, and auth
- `apps/ai-service`: FastAPI service for RCA, retrieval, and fix generation
- `packages/sdk-node`: Node SDK for shipping logs, errors, and metrics
- `packages/shared`: Shared contracts, types, and validation schemas

## Planned Delivery Order

1. Monorepo and local infrastructure
2. SDK and ingestion API
3. Normalization pipeline and persistent storage
4. Rule-based incident detection
5. Dashboard for incidents and logs
6. AI root-cause analysis with retrieval
7. Safe action engine and approvals

## Local Setup

1. Install JavaScript dependencies:

   ```bash
   pnpm install
   ```

2. Install the Python AI service:

   ```bash
   python -m pip install -r ./apps/ai-service/requirements.txt
   ```

3. Copy environment variables:

   ```bash
   Copy-Item .env.example .env
   ```

4. Start local infrastructure:

   ```bash
   docker compose up -d
   ```

5. Start all services:

   ```bash
   pnpm dev
   ```


