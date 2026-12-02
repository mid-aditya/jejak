# MountainConnect Mobile UI Revamp & Project Transformation TODO

## Phase 1: Mobile UI Revamp (Anti-Slop, Quality Icons, OSM Map)

### Tab Navigation Fixes
- [ ] Fix tab text truncation in AppNavigator.tsx (increase fontSize from 11 to 12, adjust label width)
- [ ] Update tab icons to use quality colored icons (react-native-vector-icons with custom colors)
- [ ] Ensure proper tab bar height and safe area handling

### Profile Screen Revamp
- [ ] Redesign ProfileScreen.tsx with clean, modern UI using anti-slop principles
- [ ] Add quality colored icons for profile sections (stats, skills, trips, settings)
- [ ] Improve hero section with better avatar, verification badge, and actions
- [ ] Redesign stat cards with meaningful icons and colors
- [ ] Improve edit mode with better form UX
- [ ] Add trip history with proper icons and status colors
- [ ] Add skill level visualization with colored chips

### Maps Screen Enhancement
- [ ] Verify OpenStreetMap integration works correctly (already using OSM tiles via MapboxGL)
- [ ] Ensure GPX track support works (already implemented in MapView.tsx)
- [ ] Add offline map support indicator
- [ ] Improve mountain marker icons with colored, distinctive icons
- [ ] Add basecamp markers with different icon types
- [ ] Improve mountain detail card with better visual hierarchy

### General UI Improvements
- [ ] Add consistent icon system using MaterialCommunityIcons or Ionicons with custom colors
- [ ] Implement color-coded difficulty levels (green/yellow/orange/red)
- [ ] Add proper loading states and error handling
- [ ] Ensure consistent spacing, typography, and border radius
- [ ] Add haptic feedback for interactions

### Device Testing
- [ ] Run on itel RS4 via USB debugging
- [ ] Verify all screens render correctly on physical device
- [ ] Test map performance and GPS accuracy

## Phase 2: Project Transformation - Mountain Climber Data Collection

### Backend Database Setup
- [ ] Start MySQL via docker-compose (docker compose up -d db)
- [ ] Run database migrations/seed to populate Indonesian mountains and basecamps
- [ ] Verify seed data includes all major Indonesian mountains with basecamps
- [ ] Create API endpoints for mountain/basecamp data consumption by mobile app

### Mobile App Data Integration
- [ ] Replace hardcoded MOUNTAINS array in MapsScreen with API data
- [ ] Add mountain search/filter by region, difficulty, elevation
- [ ] Add basecamp list screen with facilities, prices, contact info
- [ ] Add registration/booking flow for basecamps
- [ ] Implement climber data collection forms (personal info, emergency contacts, medical info)
- [ ] Add check-in/check-out at basecamps

### Features for Indonesian Mountain Climbers
- [ ] Mountain directory with all Indonesian mountains from database
- [ ] Basecamp directory with facilities, pricing, requirements
- [ ] Registration/booking system for climbing permits
- [ ] Trip planning with route info, duration, difficulty
- [ ] Weather integration for mountains
- [ ] Emergency contacts and SOS (already partially implemented)
- [ ] GPX track recording and sharing
- [ ] Offline map support for remote areas
- [ ] Climber profile with climbing history, certifications
- [ ] Community features (trip reports, reviews, photos)

## Phase 3: Data Pipeline (Python/FlyEnv)

### Research Data Collection
- [ ] Create Python scripts to scrape/collect mountain data from official sources
- [ ] Collect basecamp data from TNPP, local governments, climbing communities
- [ ] Collect GPX tracks for popular routes
- [ ] Collect weather data patterns for each mountain
- [ ] Validate and clean data before importing to MySQL

### Data Import
- [ ] Create Python scripts to import research data into MySQL
- [ ] Set up periodic data updates
- [ ] Add data validation and deduplication

## Phase 4: Code Quality & Deployment

### Commits
- [ ] Commit mobile UI revamp changes
- [ ] Commit backend API changes
- [ ] Commit data pipeline scripts
- [ ] Commit documentation updates

### Testing
- [ ] Test on itel RS4 device
- [ ] Verify all API integrations work
- [ ] Test offline functionality
- [ ] Test GPS and map accuracy

---

## Notes

### Current Stack
- **Mobile**: React Native 0.73, TypeScript, Redux Toolkit, React Navigation 6
- **Map**: @react-native-mapbox-gl/maps with OpenStreetMap raster tiles (supports GPX)
- **Backend**: NestJS, TypeORM, MySQL 8.0
- **Python**: 3.15.2 via FlyEnv
- **Auth**: JWT-based with feature flag `skipAuth: true` for dev

### Key Files to Modify
- `mobile/src/navigation/AppNavigator.tsx` - Tab bar fixes
- `mobile/src/features/auth/ProfileScreen.tsx` - Profile revamp
- `mobile/src/features/maps/MapsScreen.tsx` - Maps enhancement
- `mobile/src/shared/components/MapView.tsx` - Map improvements
- `mobile/src/config/theme.ts` - Icon color system
- `backend/src/modules/mountain/` - Mountain API endpoints
- `backend/src/modules/basecamp/` - Basecamp API endpoints