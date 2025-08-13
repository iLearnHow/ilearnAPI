# iLearn Planning Suite

This repository contains the complete planning suite for iLearn: product scope, architecture, APIs, schemas, SLOs, security/compliance, and operational runbooks. It is implementation-ready for authoring, validation, and audit.

## Contents
- `prd/` product requirements, architecture, SLOs, security/privacy, DPIA, runbooks
- `schemas/` JSON Schemas for canonical content, manifests, events, and popup templates
- `openapi/` OpenAPI specification for public and admin APIs
- `tools/` validation tools for schemas and OpenAPI
- `.github/workflows/` CI tasks for validation (optional for local dev)

## Quick start
1) Install tooling
```
npm install
```
2) Validate JSON Schemas and OpenAPI
```
npm run validate
```

## High-level
- Day-1 launch: EN, 8 age bands, 3 tones, 2 avatars (Ken/Kelly), web+iOS+Android, accounts, streaks, analytics, payments, COPPA/GDPR-K.
- Content: 366 modules (5 slides each), precomputed visemes + streamed audio chunks; manifest-driven playback.
- Edge: Cloudflare Workers + KV + R2 + Durable Objects + Queues; Postgres for accounts/entitlements/progress.

## Directory layout
- `prd/PRD.md` scope, personas, functional/non-functional requirements
- `prd/Architecture.md` system design, data flows, storage, caching
- `prd/SLOs.md` SLO/SLI definitions and targets
- `prd/SecurityPrivacy.md` threat model, controls, policies
- `prd/DPIA.md` data protection impact assessment template (filled)
- `prd/Runbooks.md` incidents, playbooks, rollback, key rotation
- `schemas/` canonical JSON Schemas and popup payload schemas
- `openapi/openapi.yaml` API contract
- `tools/validate_schemas.js` validation for schemas and OpenAPI

## Notes
- All schemas are versioned and signed at publish time in production pipelines. This repo ships authoritative schema definitions used for CI validation.
