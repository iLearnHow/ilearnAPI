# Runbooks

## Incidents
- Sev1: Global playback broken
- Sev2: Region warm failures
- Sev3: Elevated stalls or purchase validation issues

## Playbooks
- Cache warm failure: promote next region, requeue, disable predictive prefetch temporarily
- Elevated stalls: increase prefetch depth, reduce chunk size, throttle variant switches
- Purchase issues: fail-open entitlements for 24h, reconcile later

## Rollback
- Switch KV pointer to previous content_version; purge edge caches

## Key Rotation
- Quarterly; dual-signing overlap window
