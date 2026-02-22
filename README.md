# Footpath Ranker Nepal

A MERN stack monorepo (mobile-first) to crowd-source and rank sidewalk accessibility and walkability in Nepal.

## Project Structure
- `apps/api` - Node.js Express Backend with TypeScript and Mongoose
- `apps/web` - React Vite Frontend with TailwindCSS and Leaflet Maps
- `packages/shared` - Shared Zod validation schemas, TypeScript interfaces, and Scoring engine logic

## Prerequisites
- Node.js >= 20
- pnpm >= 8
- Docker

## Quick Start (Dev Environment)

1. **Start MongoDB via Docker**
   ```bash
   docker compose up -d
   ```

2. **Install Dependencies**
   From the root folder run:
   ```bash
   pnpm install
   ```

3. **Setup Environment Variables**
   ```bash
   cp .env.example .env
   # Modify .env variables if necessary
   ```

4. **Seed Database**
   This populates demo users, segments around Kathmandu, and example reports so you can see map colorizations.
   ```bash
   pnpm seed
   ```

5. **Start Dev Servers**
   Runs both API and WEB concurrently.
   ```bash
   pnpm dev
   ```

## Demo Credentials
Password for all demo accounts is `password`.
- Admin: `admin@demo.com`
- Surveyor: `surveyor@demo.com`
- Gen-User: `user@demo.com`

## Extending the App
- **Ward Boundaries:** You can extend `SegmentModel` and the GET `/segments` route to filter by intersecting a MongoDB polygon of Wards (GeoJSON).
- **Offline PWA:** Add `vite-plugin-pwa` to `apps/web/vite.config.ts`. In `ReportWizard`, fallback to saving the form state to LocalStorage instead of failing, and flush the payload upon regaining connection using Tanstack Query's offline mutations.
- **SMS Verification:** Use Twilio/SparrowSMS API on user registration to send OTPs and store a `verifiedPhone: boolean` flag in the User model.
