# Apex Dental Studio — Garix SaaS Demo

Production-grade dental clinic operations management platform built for high-conversion clinic client pitches by **Garix Agency**.

## 🌐 Live Deployments & URLs
- **Live Production URL:** [https://dental.garix.in](https://dental.garix.in)
- **Vercel Scope:** `omkargurav21s-projects`
- **Vercel Project:** `dental-garix-demo`
- **Clinic Helpline / WhatsApp:** `+91 83296 50472` (`918329650472`)
- **Staff Access PIN:** `2026` (or `1234` for demo bypass)

---

## 🛠 Tech Stack & Tooling
- **Framework:** React 19 + TypeScript + Vite 6 + Tailwind CSS v4
- **Animation & Motion:** Framer Motion (deliberate spring physics, zero-jank micro-interactions)
- **Icons:** Lucide React
- **Sound Engine:** Web Audio API synth triggers (`src/utils/soundEngine.ts`) for chime notifications
- **Database Schema:** Supabase PostgreSQL (`supabase-schema.sql`) for production readiness
- **Deployment:** Vercel Production (`npx vercel --prod --yes`)

---

## 🏛 Application Architecture & Portals

The application is structured into four primary views managed by `src/context/QueueContext.tsx`:

1. **Patient Mobile Experience (`src/components/views/PatientMobileView.tsx`):**
   - Direct zero-friction access via WhatsApp token link (`?phone=...&name=...&token=...`).
   - Sticky bottom navigation bar (Live Queue, Book Visit, Records & e-Rx, Help/Concierge).
   - Real-time queue ahead calculation with audible chime alert when 1 patient remains ahead.
   - Self-check-in ("I'm in the Lobby") and 1-tap WhatsApp token sharing.
   - Auto-opens digital prescription modal if `?viewRx=true` is present in URL.
   - Comprehensive verified clinical profile: UHID (`APEX-PT-XXXX`), Blood Group (`O+`), Allergies (`NKDA`), Medical Vitals, and Financial Ledger.

2. **Reception Desk Dashboard (`src/components/views/ReceptionDashboardView.tsx`):**
   - Multi-operatory chair management (Operatory 1, Operatory 2 Aesthetic, Operatory 3 Surgical).
   - Real-time drag-or-click token queue progression (Waiting -> In Chair -> Completed).
   - Walk-in patient intake with automated WhatsApp token generation.
   - Calendar date switcher with past historical records and advance slot booking.
   - Integrated with `PatientProfileDrawer.tsx` for complete clinical treatment plans.

3. **Waiting Room TV Display (`src/components/views/WaitingRoomTvView.tsx`):**
   - High-craft dark mode widescreen board designed for 55" waiting area TVs.
   - Live token caller display with flashing active token indicator and voice/audio chimes.

4. **Patient Records & History (`src/components/views/PatientRecordsView.tsx`):**
   - Date-wise patient treatment log with real-time search by patient name, phone number, or procedure.
   - Filterable by operatory chair and consultation status.

---

## 💊 Clinical Digital Rx (e-Rx) & Printable PDF
- **Component:** `src/components/views/PrescriptionPdfModal.tsx`
- **Print Stylesheet:** Standard A4 portrait rules in `src/style.css` (`#printable-rx` isolated print target).
- **Workflow:** Doctor adds medications with instant auto-complete suggestions -> clicks **"Save & Send e-Rx to Patient (PDF + WhatsApp)"** -> saves to appointment history -> triggers WhatsApp message with direct 1-click view link -> opens printable A4 sheet with doctor credentials and digital verification seal.

---

## 🚀 Key Commands
- **Local Dev Server:** `npm run dev`
- **Typecheck & Build:** `npm run build` (`tsc && vite build`)
- **Deploy to Production:** `npx vercel --prod --yes`
