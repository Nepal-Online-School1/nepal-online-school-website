# Nepal Online School — product, software and 50-year platform blueprint

Version 1.0 • 17 August 2026

## Product promise and boundaries

**Promise:** learn anything useful, from anywhere, without a fee to browse core public learning.

| Layer | Job | Current claim boundary |
|---|---|---|
| Nepal Online School | Nonprofit open library for school, college, exam, language, skill and public learning | Public learning foundation |
| NOS Academy | Structured practical pathways, projects and assessments | Completion certificates only when stated requirements are met |
| Nepal Online University | Long-term higher-learning and research vision | Not an accredited university until formal approvals are obtained and published |
| Exam Nepal | Separate assessment platform linked from NOS | Separate product, governance and commercial context |

## Learning-content model

`Program → Course → Module → Unit → Learning object → Micro-check → Next action`

Every published object needs an immutable ID, title, level, subject, curriculum/version, language, outcomes, prerequisites, duration, source, instructor, reviewer, rights/licence, review status, last-reviewed date, correction route and accessibility assets.

## Unit learning algorithm

1. Load the learner's chosen unit and accessibility preferences.
2. State one to three measurable learning outcomes.
3. Present a short video, transcript/notes and activity.
4. Give a two-to-five item formative check.
5. Validate answers and show an explanation immediately.
6. If mastery is below threshold, recommend the exact concept and allow a retry.
7. If mastery is at or above threshold, save completion and unlock the next unit.
8. For full/high-stakes exams, hand off to Exam Nepal with explicit consent and product separation.

```mermaid
flowchart TD
  A[Choose unit] --> B[Learn: video, text or activity]
  B --> C[Micro-check]
  C --> D{Mastery threshold met?}
  D -- No --> E[Explain, review, retry]
  E --> C
  D -- Yes --> F[Save progress and continue]
  F --> G{Full exam needed?}
  G -- No --> A
  G -- Yes --> H[Explicit link to Exam Nepal]
```

## Micro-assessment scoring pseudocode

```text
score = 0
for each question in unit.check:
    answer = capture_response()
    if answer matches question.correct_answer:
        score += question.weight
        show(question.correct_feedback)
    else:
        show(question.explanation)
        recommend(question.remediation_unit_id)
mastery = score / total_weight
next_action = "continue" if mastery >= threshold else "review"
store(unit_id, attempt, mastery, next_action, timestamp)
```

## Platform architecture by channel

| Capability | Web | Android | iOS |
|---|---|---|---|
| Phase 1 | Responsive PWA on GitHub Pages; local search/quiz | Trusted Web Activity or native shell after content API exists | PWA/Add to Home Screen; native shell after content API exists |
| Phase 2 | Next.js/SSR learner app, accounts and CMS | Kotlin/Jetpack Compose, offline downloads and notifications | Swift/SwiftUI, offline downloads and notifications |
| Shared | Content API, identity, progress, assessment, search, analytics, consent and policy services | Same versioned APIs and design tokens | Same versioned APIs and design tokens |
| Release | Automated accessibility, link, schema, security and regression checks | Play Console testing tracks and device matrix | TestFlight, App Store review and device matrix |

```mermaid
flowchart TD
  A[Web, Android and iOS clients] --> B[API gateway]
  B --> C[Identity and consent]
  B --> D[Learning content and search]
  B --> E[Progress and micro-assessment]
  D --> F[CMS, media and OER registry]
  E --> G[Learning analytics warehouse]
  B --> H[Explicit Exam Nepal handoff]
```

## Technology stages

| Stage | Recommended shape | Exit evidence |
|---|---|---|
| Discovery MVP | Static/PWA, structured JavaScript data, YouTube links, policy pages | Learners find a useful path in two clicks; no broken links; WCAG smoke tests pass |
| Managed library | Headless CMS, search index, playlist import/review workflow, unique resource URLs | Reviewers can publish/update without code; every resource has required metadata |
| Learning platform | Accounts, progress, formative assessments, teacher dashboards, offline packs | Consent, deletion, safeguarding and measurement processes are audited |
| National network | Open APIs, school/community sync, multilingual/offline distribution | Provincial/district pilots show access and learning evidence |
| Higher-learning ecosystem | Research/partner services and formally approved programs | Legal, academic, accreditation and quality gates are satisfied |

## Web delivery algorithm

1. Editor submits or imports a source URL.
2. System creates a draft metadata record and checks duplicates.
3. Subject reviewer verifies accuracy, curriculum/version and outcomes.
4. Rights reviewer records owner, permission and licence.
5. Accessibility check confirms captions/transcript, contrast and keyboard use.
6. Publisher releases a versioned resource page and updates search/sitemap.
7. Learners can report errors; material corrections create a dated revision record.

## Android delivery algorithm

1. App requests a versioned catalog delta.
2. Learner chooses streaming, low-data or downloadable unit where rights permit.
3. Encrypted local storage keeps only required account/progress data.
4. Offline attempts are queued with idempotency keys.
5. On reconnect, sync validates course and assessment versions before merging.
6. Conflicts preserve the latest valid completion without losing attempt history.

## iOS delivery algorithm

1. Use the same versioned APIs and course schema as web/Android.
2. Download signed, time-limited packages only for permissioned content.
3. Store tokens in Keychain and protected files in the app container.
4. Respect background-task limits and sync small progress deltas first.
5. Use VoiceOver labels, Dynamic Type, reduced motion and captions as release gates.
6. Delete downloaded content and local learner data through clear in-app controls.

## Governance and safety gates

- Board-approved nonprofit mission, role and decision register.
- Safeguarding lead, backup, code of conduct, reporting and referral process.
- Data inventory, lawful purpose, age/consent model, retention and deletion process.
- Content editorial, subject-review, correction, copyright and OER policies.
- Donation and financial language only after registration, banking, receipt and tax review.
- Threat modelling, least privilege, backups, incident response and vendor review.
- Accessibility target: WCAG 2.2 AA, including keyboard, contrast, focus, reflow and captions.

## Quality scorecard

| Dimension | Launch gate |
|---|---|
| Findability | Core path reachable within two clicks; zero dead internal anchors |
| Accuracy | Named source/reviewer and review date for verified content |
| Accessibility | Automated checks plus keyboard, screen-reader and 200% zoom review |
| Performance | Lightweight first page; lazy media; no blocking third-party widgets |
| Privacy | No unnecessary data; external services disclosed; deletion route before accounts |
| Safety | Public safeguarding route and trained human owner before community features |
| Reliability | Automated syntax/link/manifest checks and deployment smoke test |
| Impact | Reach, engagement, completion and learning outcomes reported separately |

## 50-year roadmap

| Horizon | Priority |
|---|---|
| 0–1 year | Organize catalog, map verified playlists, approve core policies, establish content QA and launch responsive web |
| 1–3 years | Accounts, progress, micro-assessments, teacher tools, Academy pilots and offline packs |
| 3–5 years | Broad school/TVET coverage, community hubs, multilingual production and outcomes evaluation |
| 5–10 years | Interoperable learner records, national partnerships, Android/iOS apps and regional delivery nodes |
| 10–25 years | Adaptive pathways, research network, open APIs, sustainable funding and strong institutional governance |
| 25–50 years | Resilient public learning infrastructure and only formally approved higher-education pathways |

## Principal risks

| Risk | Control |
|---|---|
| Unverified claims or outdated curriculum | Source/version metadata, scheduled review and correction log |
| Child safety failure | Safeguarding governance before social/community features |
| Copyright misuse | Rights register and no offline redistribution without permission |
| Fragmentation across channels/apps | One taxonomy, design system, API contract and content ID scheme |
| Weak connectivity | Transcript-first pages, compression, resumable downloads and offline queues |
| Platform dependency | Open formats, exportable metadata, backups and portable media identifiers |
| Credential confusion | Explicit certificate/accreditation language and legal review |
| Unsustainable expansion | Evidence-based stage gates, total-cost-of-ownership and partner governance |

## Definition of done for a release

- Requested scope and public claims have named owners.
- Content, copyright, safeguarding, privacy and accessibility checks pass.
- Unit and end-to-end tests pass; broken links and console errors are zero.
- Mobile, tablet, desktop, keyboard, reduced-motion and dark-mode views are reviewed.
- Deployment is versioned and rollback is possible.
- Page source, live URL and deployment commit match.
- Monitoring and correction routes are visible to users.
