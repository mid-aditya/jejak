# Implementation Plan: Pivot to Hiker Registration + Basecamp Directory Platform

## Overview
Pivot Jejak from a social hiking app (marketplace, community, gamification) to a **national hiker registration & basecamp data aggregation platform** for Indonesian mountains. Core features: SIMAKSI digital registration, basecamp directory with real-time quota/status, QR check-in/out at basecamps, emergency escalation. Remove all non-core features (marketplace, forum, chat, gamification, GPS tracking). Use local MySQL database seeded with real Indonesian mountain/basecamp data from research.

## Architecture Decisions
- **Database:** Local MySQL (no cloud) — `mysql2` + `knex` for migrations/queries
- **Data Source:** Real Indonesian mountain/basecamp data from open government sources (Taman Nasional, Perhutani, SIMAKSI) + curated research
- **Auth:** Keep existing JWT auth, add `role` field (`hiker` | `basecamp_admin`)
- **API Layer:** Extend existing `api-client.ts` with new endpoints (mountains, basecamps, quotas, registrations, check-ins)
- **State:** Redux slices for new domains (mountains, basecamps, registrations, quotas)
- **Phasing:** Vertical slices — each slice = one complete feature path (DB → API → UI)

## Task List

### Phase 1: Cleanup & Foundation (Remove Non-Core)
- [ ] **Task 1:** Remove Marketplace feature entirely (files, navigation, store, flag)
- [ ] **Task 2:** Remove Community features (Forum, Thread, Chat, FindTeam, CreateThread)
- [ ] **Task 3:** Remove Gamification (AI Match recommendations, Badges/Lencana, Review tab)
- [ ] **Task 4:** Remove GPS Tracker, Offline Map Manager, GPX export
- [ ] **Task 5:** Remove Review tab from MountainDetail, Share from TripDetail
- [ ] **Task 6:** Clean up unused imports, icons, constants; verify app builds

**Checkpoint: Cleanup**
- [ ] App builds without errors
- [ ] Remaining tabs: Home, Maps, Emergency, Profile
- [ ] No unused code warnings

### Phase 2: Database & Data Layer (MySQL + Real Data)
- [ ] **Task 7:** Add MySQL dependencies (`mysql2`, `knex`, `knex-migrator`) and config
- [ ] **Task 8:** Create Knex migration for schema: `mountains`, `basecamps`, `routes`, `quotas`, `registrations`, `registration_members`, `checkins`, `users` (add `role`)
- [ ] **Task 9:** Seed script with real Indonesian mountain/basecamp data (100+ mountains, basecamps per TN/Perhutani)
- [ ] **Task 10:** Create DB service layer (`src/shared/services/db.ts`) with connection pool + query helpers
- [ ] **Task 11:** Replace mock `MOUNTAINS[]` in MapsScreen with DB query via API
- [ ] **Task 12:** Create API endpoints (REST) for mountains, basecamps, routes, quotas

**Checkpoint: Database & Data**
- [ ] MySQL runs locally, migrations apply, seed works
- [ ] MapsScreen loads mountains from DB (not mock)
- [ ] API endpoints return JSON

### Phase 3: Core Feature — Basecamp Directory (Maps)
- [ ] **Task 13:** Extend `MountainDetailScreen`: add Basecamp tab (list basecamps for mountain, contact, quota, status)
- [ ] **Task 14:** Add BasecampDetail screen (full info: fasilitas, jam, harga, syarat, kuota real-time, kontak)
- [ ] **Task 15:** Add region filter + search on MapsScreen (uses DB)
- [ ] **Task 16:** Mountain list card shows basecamp count + nearest basecamp status

**Checkpoint: Basecamp Directory**
- [ ] Maps → MountainDetail → Basecamp tab shows real data from DB
- [ ] BasecampDetail shows all fields from DB

### Phase 4: Core Feature — Registration / SIMAKSI Digital
- [ ] **Task 17:** Create Registration flow screens: `MountainSelectScreen` → `BasecampSelectScreen` → `DateSelectScreen` (quota calendar) → `RouteSelectScreen` → `ParticipantFormScreen` (self + members) → `DocumentUploadScreen` (KTP, surat sehat) → `PaymentScreen` → `ConfirmationScreen` (e-SIMAKSI QR)
- [ ] **Task 18:** Redux slice for registrations (`registrationSlice.ts`)
- [ ] **Task 19:** API endpoints: POST /registrations, GET /registrations/:id, GET /registrations/user/:id, PUT /registrations/:id/cancel
- [ ] **Task 20:** Quota management API: GET /quotas/mountain/:id/date/:date, PUT /quotas (admin)
- [ ] **Task 21:** Dashboard rework: show active/upcoming registrations, quick link to register new

**Checkpoint: Registration Flow**
- [ ] User can register for a climb end-to-end (mock payment OK)
- [ ] e-SIMAKSI QR generated and stored
- [ ] Dashboard shows registration

### Phase 5: Core Feature — Check-in/Out via QR
- [ ] **Task 22:** Refactor `CheckInOutScreen`: flow = Scan QR (e-SIMAKSI) → Basecamp verifies → Check-in confirmed → Active tracking (estimasi turun) → Check-out → Summary
- [ ] **Task 23:** QR scanner component (use `react-native-qrcode-scanner` or `expo-barcode-scanner`)
- [ ] **Task 24:** API: POST /checkins (verify QR, record checkin), POST /checkouts, GET /checkins/active
- [ ] **Task 25:** Overdue logic: background timer + push notification to emergency contacts + basecamp admin

**Checkpoint: Check-in/Out**
- [ ] Scan QR → checkin recorded in DB
- [ ] Check-out → trip summary saved
- [ ] Overdue triggers alert (simulate)

### Phase 6: Emergency & Profile Polish
- [ ] **Task 26:** EmergencyScreen: integrate with registration (auto-fill emergency contacts from registration)
- [ ] **Task 27:** Profile: remove badges/lencana, keep verification levels, emergency contacts, medical info, registration history
- [ ] **Task 28:** Settings: add basecamp admin toggle (role switch for testing)

**Checkpoint: Emergency & Profile**
- [ ] Emergency flow works with real data
- [ ] Profile shows registration history, no badges

### Phase 8: Basecamp Admin Portal (Phase 2 — optional but needed for "info dari basecamp")
- [ ] **Task 29:** BasecampAdmin dashboard screen (list my basecamps, update kuota, status jalur, approve checkins)
- [ ] **Task 30:** Admin API: PUT /basecamps/:id/quota, PUT /basecamps/:id/status, GET /checkins/basecamp/:id
- [ ] **Task 31:** Role-based nav: if `role === 'basecamp_admin'` show Admin tab

**Checkpoint: Admin Portal**
- [ ] Basecamp admin can update quota/status
- [ ] Real-time quota reflects on Maps/MountainDetail

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| MySQL setup fails on Windows | High | Provide Docker Compose fallback; document manual install |
| Real data quality (incomplete basecamp info) | Medium | Start with 5 well-documented mountains (Gede, Rinjani, Semeru, Merbabu, Bromo); expand iteratively |
| QR scanner not working on device | High | Test early on itel RS4; fallback manual code entry |
| Migration complexity (existing auth users) | Low | Add `role` column with default `'hiker'`; no data loss |
| Large refactor breaks navigation | High | Remove feature flags first, test after each removal |

## Open Questions
- [ ] Payment integration: mock for now, integrate Midtrans/Xendit later?
- [ ] Push notifications: use existing `notification.service.ts` or Expo?
- [ ] Basecamp admin: mobile screen or separate web portal? (Start mobile for MVP)
- [ ] Data source for 100+ mountains: curate manually from Taman Nasional websites or scrape?

## Parallelization Opportunities
- Phase 1 (cleanup) tasks 1-6 can be parallelized (independent file removals)
- Phase 2 DB schema (8) + seed research (9) can be done in parallel
- Phase 3 screens (13-16) can be parallelized once API is ready
- Phase 4 registration flow screens (17) are sequential (wizard steps)

## Definition of Done (per task)
- Code compiles (`npx tsc --noEmit` clean)
- No new ESLint warnings
- Related tests pass (if any)
- Manual verification on device (itel RS4) for UI tasks
- No mock data in production code paths