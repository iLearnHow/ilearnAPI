# Architecture

## System Overview
- Clients (Web PWA, iOS, Android)
- Edge (Cloudflare Workers, KV, R2, Durable Objects, Queues)
- Core (Postgres for accounts/entitlements/progress; warehouse for analytics)
- Model services (precompute prosody/visemes/audio; personalization inference)

## Data Flows
1) Client requests manifest -> Worker -> KV index -> signed R2 manifest
2) Client streams audio chunks and downloads Protobuf viseme/expression blobs
3) Progress/events -> Worker -> Queue -> DO -> R2 Parquet -> warehouse nightly
4) Admin publish -> validation -> sign -> R2 -> KV -> warm orchestrator

## Caching Strategy
- KV index: immutable contentVersion keys
- R2 assets: audio chunks, Protobuf blobs, VTT captions
- Edge warming: daily cron for today+next day; Service Worker predictive prefetch for next 2 days

## Keys
- Index: lesson:{dateUTC}:{lang}:{ageBand}:{tone}:{avatarId}:{contentVersion}:manifest
- Assets: audio/{...}/slide/{chunkIdx}.opus, viseme/{...}/slide.pb

## SLO Targets
- p95 TTF-speech < 700 ms; p95 slide switch < 300 ms
