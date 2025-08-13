# Product Requirements Document (PRD)

## Vision
Daily universal lessons (5 slides: welcome, beginning, middle, end, wisdom) with a talking avatar; user-adjustable age band, tone, and language; instant load.

## Day-1 Scope
- EN only, 8 age bands, 3 tones, avatars Ken/Kelly
- Web, iOS, Android apps
- Accounts, streaks, progress, analytics, payments, full privacy compliance

## Success Metrics
- p95 time-to-speech < 700 ms; rebuffer < 1%
- Lesson completion > 60%; D7 retention > 30%

## Functional Requirements
- Manifest-driven playback with precomputed visemes + streamed audio chunks
- Sentence-boundary variant switching; captions; popup templates
- Calendar replay; instant loads
- Auth (Apple/Google/email); minors flagged; guardian consent
- Payments (Stripe/IAP) with server validation and entitlements
- Analytics first-party pipeline

## Non-functional
- Availability 99.9% global (99.95% in warm regions)
- WCAG 2.2 AA; captions default for minors

## Out of Scope (Day-1)
- Global-12 languages; school licensing; marketplace (post-launch)
