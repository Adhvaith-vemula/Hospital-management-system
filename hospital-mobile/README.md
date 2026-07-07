# Korutla Hospital — Mobile App

A native **Android + iOS** app for the Korutla Hospital Management System, built with
**Expo (React Native) + TypeScript**. It reuses your existing **ASP.NET Core API** —
same endpoints, same JWT auth, same roles (Admin, Doctor, Receptionist, BillingStaff).
No backend changes are required.

## What's inside

| Area | Screens | Who sees it |
|------|---------|-------------|
| Auth | Sign in, secure token storage, auto-logout on expiry | Everyone |
| Patients | List, search, OP/IP filter, patient detail | Everyone |
| Register patient | New patient form | Admin, Receptionist |
| Billing | Bills per patient, create bill with live total | Everyone (doctor auto-assigned; others pick a doctor) |
| Analytics | Revenue cards, chart (daily/monthly/yearly), doctor breakdown, backfill unassigned bills | Admin, Doctor (breakdown + backfill: Admin only) |
| Staff | List users, add staff, reset password | Admin, Doctor |
| Account | Profile, server address, sign out | Everyone |

Role visibility mirrors your web `RoleRoute` guards. As on the web, the UI only
*hides* things — the API still enforces every rule via JWT claims.

Extras in this version: **offline caching** — recently viewed patients, bills,
analytics and staff are cached on the device and shown (with an "offline" banner)
when the network is unavailable. The JWT is stored in the device keychain/keystore
via `expo-secure-store`, not plain storage.

## Prerequisites

- Node.js 18+ and npm
- The **ASP.NET Core API running** (`dotnet run` in `../HospitalApi`, serving on `http://localhost:5263`)
- PostgreSQL running with the `korutla_hospital` database (as configured in the API)
- To run on a phone: the free **Expo Go** app (Android Play Store / iOS App Store),
  or Android Studio / Xcode for an emulator/simulator

## 1. Install

```bash
cd hospital-mobile
npm install
# Align native package versions with the Expo SDK (recommended):
npx expo install --fix
```

## 2. Point the app at your API  ⚠️ important

A phone or emulator cannot reach `localhost` — that means *the device itself*, not
your computer. Set the API address in **one place**: `app.json` → `expo.extra.apiBaseUrl`.

| Running the app on… | Use this API base URL |
|---------------------|-----------------------|
| Android **emulator** | `http://10.0.2.2:5263` (already the default) |
| iOS **simulator** | `http://localhost:5263` |
| A **physical phone** (Expo Go) | `http://<your-computer-LAN-IP>:5263` e.g. `http://192.168.1.20:5263` |

Find your computer's LAN IP with `ipconfig` (Windows) or `ifconfig`/`ipconfig getifaddr en0` (macOS).
Your phone and computer must be on the same Wi-Fi.

You can also override at runtime without editing files:

```bash
EXPO_PUBLIC_API_BASE_URL="http://192.168.1.20:5263" npx expo start
```

### Let the API accept requests from your phone

The API currently binds to `localhost`. To reach it from another device, run it bound
to all interfaces:

```bash
cd ../HospitalApi
dotnet run --urls "http://0.0.0.0:5263"
```

CORS does **not** need changing — browser CORS rules don't apply to native mobile
HTTP clients. (The existing `AllowFrontend` policy still covers your web app.)

## 3. Run

```bash
npx expo start
```

Then press **a** (Android emulator), **i** (iOS simulator), or scan the QR code with
**Expo Go** on your phone.

## Project structure

```
app/                     # expo-router screens (file-based routing)
  _layout.tsx            #   root: providers + auth redirect
  login.tsx
  (tabs)/                #   bottom tabs (role-aware)
    patients.tsx  analytics.tsx  staff.tsx  account.tsx
  patient/[id].tsx  patient/new.tsx
  bill/new.tsx
src/
  api/       client.ts (axios + JWT) · endpoints.ts (typed API calls)
  context/   AuthContext.tsx (secure-store session)
  components/ ui.tsx · Select.tsx · StatCard.tsx · RevenueChart.tsx
  lib/       roles.ts · roleColor.ts · format.ts (₹ INR) · cache.ts (offline)
  config.ts  types.ts  theme.ts
```

## API endpoints used

```
POST   /api/auth/login
GET    /api/patients          ?search=&type=
GET    /api/patients/{id}
POST   /api/patients
GET    /api/bills/patient/{patientId}
POST   /api/bills
PATCH  /api/bills/{id}/assign-doctor
GET    /api/analytics/revenue ?period=daily|monthly|yearly
GET    /api/analytics/unassigned-bills
GET    /api/doctors
GET    /api/users
POST   /api/users
PUT    /api/users/{id}/password
```

## Notes & possible next steps

- Currency is shown in **₹ (INR)**; the chart is a lightweight dependency-free bar chart.
- The app icon/splash under `assets/` are simple placeholders — swap in real artwork anytime.
- Not included yet (can be added on request): biometric unlock, push notifications
  (needs a small backend change to store device tokens), QR patient check-in.

## Troubleshooting

- **"Can't reach the server"** → the `apiBaseUrl` is wrong for how you're running, the
  API isn't running, or phone/computer aren't on the same network. See step 2.
- **Login works but lists are empty on a phone** → you're likely still pointing at
  `localhost`/`10.0.2.2`; switch to your computer's LAN IP.
- **Version warnings after install** → run `npx expo install --fix`.
```
