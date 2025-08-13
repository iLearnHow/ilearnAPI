# DPIA (Data Protection Impact Assessment)

## Summary
- Purpose: deliver daily lessons with adaptive variants; minors supported with guardian consent
- Lawful basis: consent (minors via guardian), contract (service provision)

## Data Inventory
- Accounts: email, auth tokens, birth year, region, consent tokens
- Analytics: event telemetry (pseudonymous for minors)
- Assets: manifests, audio, visemes (non-PII)
- Optional: face embeddings if opted-in (adults/guardian-approved minors)

## Risks & Mitigations
- Unauthorized access -> strong auth, rate limits, signed URLs
- PII exposure -> minimization, region storage, encryption at rest/in transit
- Likeness misuse -> explicit licensing, transient default, revocation and deletion
