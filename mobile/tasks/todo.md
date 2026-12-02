# TODO: Pivot to Hiker Registration + Basecamp Directory

## Phase 1: Cleanup & Foundation (Remove Non-Core)
- [ ] **Task 1:** Remove Marketplace feature entirely
  - Delete `features/marketplace/` directory
  - Remove `MarketplaceNavigator` import & usage in `AppNavigator.tsx`
  - Remove `enableMarketplace` flag from `featureFlags` in `config/env.ts`
  - Remove Marketplace tab from `TabNavigator`
  - Remove Marketplace-related imports from `shared/components/ui` if any
- [ ] **Task 2:** Remove Community features (Forum, Thread, Chat, FindTeam, CreateThread)
  - Delete `features/community/` directory (keep only if FindTeam is repurposed)
  - Remove `CommunityNavigator` import & usage in `AppNavigator.tsx`
  - Remove `enableForum` flag from `featureFlags`
  - Remove Community tab from `TabNavigator`
- [ ] **Task 3:** Remove Gamification (AI Match, Badges, Review)
  - Remove `RECOMMENDATIONS` + "AI MATCH" section from `DashboardScreen`
  - Remove "Lencana" grid from `ProfileScreen`
  - Remove "Review" tab from `MountainDetailScreen`
  - Remove `DifficultyBar` if unused elsewhere
- [ ] **Task 4:** Remove GPS Tracker, Offline Map Manager, GPX export
  - Delete `features/maps/GPSTrackerScreen.tsx`
  - Delete `features/maps/OfflineMapManager.tsx`
  - Remove `GPSTracker`, `OfflineMapManager` from `AppNavigator`
  - Remove GPX export button from `TripDetailScreen`
  - Delete `shared/utils/gpx.ts` (or keep if needed for export)
- [ ] **Task 5:** Remove Share from TripDetail, clean TripDetailScreen
  - Remove share button from `TripDetailScreen`
  - Remove `TripDetailScreen` if unused after CheckInOut refactor (keep for history)
- [ ] **Task 6:** Clean up unused imports, icons, constants; verify app builds

## Phase 2: Database & Data Layer (MySQL + Real Data)
- [ ] **Task 7:** Add MySQL dependencies (`mysql2`, `knex`) and config
  - `npm install mysql2 knex`
  - Create `config/database.ts` with connection pool
  - Create `knexfile.ts` for migrations
- [ ] **Task 8:** Create Knex migrations
  - `mountains` (id, name, region, elevation, difficulty, lat, lng, description, created_at)
  - `basecamps` (id, mountain_id, name, contact_phone, contact_email, address, lat, lng, facilities, operating_hours, price_adult, price_child, requirements, quota_per_day, status, created_at)
  - `routes` (id, basecamp_id, name, duration, distance_km, elevation_gain, waypoints_json, danger_zones_json, difficulty, created_at)
  - `quotas` (id, basecamp_id, date, total_quota, used_quota, created_at)
  - `registrations` (id, user_id, basecamp_id, route_id, quota_date, status, total_price, payment_status, qr_code, created_at)
  - `registration_members` (id, registration_id, full_name, nik, phone, emergency_contact, medical_info, is_leader, created_at)
  - `checkins` (id, registration_id, basecamp_id, checkin_time, checkout_time, status, notes, created_at)
  - `users`: add `role` enum('hiker','basecamp_admin') default 'hiker'
- [ ] **Task 9:** Seed script with real data
  - Research & compile: 50+ mountains, basecamps per TN/Perhutani (Gede-Pangrango, Rinjani, Semeru, Merbabu, Bromo, Merapi, Lawu, Prau, etc.)
  - Create `scripts/seed.ts` with realistic data
  - Run `knex seed:run`
- [ ] **Task 10:** Create DB service layer
  - `src/shared/services/db.ts`: connection pool, query helpers, transaction wrapper
  - `src/shared/services/mountainService.ts`: getAll, getById, getByRegion, search
  - `src/shared/services/basecampService.ts`: getByMountain, getById, getQuota, updateQuota
  - `src/shared/services/registrationService.ts`: create, getByUser, getById, cancel
  - `src/shared/services/checkinService.ts`: checkin, checkout, getActive
- [ ] **Task 11:** Replace mock `MOUNTAINS[]` in `MapsScreen` with DB query via API
- [ ] **Task 12:** Create API endpoints (REST) - add to `api-client.ts` or new Express server
  - GET /api/mountains?region=&search=
  - GET /api/mountains/:id
  - GET /api/mountains/:id/basecamps
  - GET /api/basecamps/:id
  - GET /api/basecamps/:id/quotas?date=
  - POST /api/registrations
  - GET /api/registrations/user/:userId
  - POST /api/checkins
  - POST /api/checkouts

## Phase 3: Core Feature — Basecamp Directory (Maps)
- [ ] **Task 13:** Extend `MountainDetailScreen`: add Basecamp tab (list basecamps for mountain)
- [ ] **Task 14:** Create `BasecampDetailScreen` (fasilitas, jam, harga, syarat, kuota real-time, kontak)
- [ ] **Task 15:** Add region filter + search on `MapsScreen` (uses DB)
- [ ] **Task 16:** Mountain list card shows basecamp count + nearest basecamp status

## Phase 4: Core Feature — Registration / SIMAKSI Digital
- [ ] **Task 17:** Create Registration wizard screens
  - `MountainSelectScreen` (from Maps)
  - `BasecampSelectScreen` (list basecamps for mountain)
  - `DateSelectScreen` (calendar with quota availability)
  - `RouteSelectScreen` (routes for basecamp)
  - `ParticipantFormScreen` (ketua + anggota, KTP, kontak darurat, kesehatan)
  - `DocumentUploadScreen` (KTP, surat sehat - image picker)
  - `PaymentScreen` (mock Midtrans)
  - `ConfirmationScreen` (e-SIMAKSI QR code)
- [ ] **Task 18:** Redux slice `registrationSlice.ts`
- [ ] **Task 19:** API endpoints for registrations (see Task 12)
- [ ] **Task 20:** Quota management API
- [ ] **Task 21:** Dashboard rework: show active/upcoming registrations, quick register

## Phase 5: Core Feature — Check-in/Out via QR
- [ ] **Task 22:** Refactor `CheckInOutScreen` for QR-based flow
- [ ] **Task 23:** Add QR scanner component (`react-native-qrcode-scanner`)
- [ ] **Task 24:** Check-in/out API endpoints
- [ ] **Task 25:** Overdue alert logic + push notification

## Phase 6: Emergency & Profile Polish
- [ ] **Task 26:** EmergencyScreen: integrate with registration data
- [ ] **Task 27:** Profile: remove badges, keep verification, emergency, medical, registration history
- [ ] **Task 28:** Settings: add role toggle for testing

## Phase 7: Basecamp Admin Portal (Phase 2)
- [ ] **Task 29:** `BasecampAdminScreen` (list my basecamps, update quota, status, approve checkins)
- [ ] **Task 30:** Admin API endpoints
- [ ] **Task 31:** Role-based navigation (if role === 'basecamp_admin')

---

## Quick Verification Commands
```bash
# Build check
npx tsc --noEmit
# Lint
npm run lint
# Run on device
adb shell am force-stop com.jejakapp && adb shell am start -n com.jejakapp/.MainActivity
```

---

## Current Phase: Phase 1 - Cleanup
**Next Action:** Start Task 1 (Remove Marketplace)