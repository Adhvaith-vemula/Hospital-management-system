<div align="center">

# 🏥 Korutla Hospital Management System

**A full-stack, role-based hospital management platform — REST API, web dashboard, and cross-platform mobile app sharing one secure backend.**

![.NET](https://img.shields.io/badge/.NET%2010-ASP.NET%20Core-512BD4?logo=dotnet&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-EF%20Core%2010-336791?logo=postgresql&logoColor=white)
![React](https://img.shields.io/badge/React%2019-TypeScript-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite%208-Web-646CFF?logo=vite&logoColor=white)
![Expo](https://img.shields.io/badge/Expo%20SDK%2054-React%20Native%200.81-000020?logo=expo&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT%20%2B%20RBAC-orange)

</div>

---

## ✨ Overview

Korutla Hospital Management System digitizes the daily operations of a hospital — patient registration, itemized billing, revenue analytics, and staff administration — with **strict role-based access control enforced at the API level**, not just in the UI.

One ASP.NET Core backend serves two clients:

- 🖥️ **Web dashboard** (React 19 + TypeScript + Vite) for front-desk and admin workstations
- 📱 **Mobile app** (Expo / React Native, Android + iOS) with offline caching for on-the-go access

```mermaid
flowchart LR
    A["📱 Mobile App<br/>Expo · React Native<br/>SecureStore · Offline cache"] -->|JWT Bearer| C
    B["🖥️ Web Dashboard<br/>React 19 · Vite · Recharts"] -->|JWT Bearer| C
    C["⚙️ ASP.NET Core Web API<br/>.NET 10 · Identity · RBAC"] --> D[("🐘 PostgreSQL<br/>EF Core 10 · Npgsql")]
```

---

## 🔐 Role-Based Access Control

Four roles are seeded via ASP.NET Core Identity. Every request carries a JWT whose claims (`NameIdentifier`, `Role`) drive **server-side** authorization — the UI hides what a role can't use, but the API is the source of truth.

| Capability | Admin | Doctor | Receptionist | Billing Staff |
|---|:---:|:---:|:---:|:---:|
| View / search patients | ✅ | ✅ | ✅ | ✅ |
| Register patients | ✅ | — | ✅ | — |
| Create bills | ✅ | ✅ ¹ | ✅ | ✅ |
| Revenue analytics | ✅ (all doctors) | ✅ (own bills only) | — | — |
| Per-doctor revenue breakdown | ✅ | — | — | — |
| Backfill / assign consulting doctor | ✅ | — | — | — |
| Manage staff accounts | ✅ ² | ✅ ² | — | — |

> ¹ Doctors are auto-assigned as the consulting doctor on bills they create.
> ² Hierarchical management: Admin manages Doctor/Receptionist/BillingStaff; Doctor manages Receptionist/BillingStaff.

**Data scoping:** analytics queries are filtered by JWT claims — a Doctor calling `/api/analytics/revenue` receives *only* revenue from bills assigned to them, enforced in the query layer (multi-tenant-style row filtering).

---

## 🚀 Features

### ⚙️ Backend — `HospitalApi/`
- **ASP.NET Core Web API (.NET 10)** with Entity Framework Core 10 + PostgreSQL (Npgsql), schema managed via EF migrations
- **ASP.NET Core Identity + JWT Bearer auth** — issuer/audience/lifetime/signing-key validation, role claims, password policy
- **Auto-generated patient IDs** (`KRL-YYNNNN`) with per-year sequencing
- **Itemized billing** — consultation, room, vaccine, and extra charges with computed totals, audit fields (`CreatedById`), and consulting-doctor assignment with `SetNull` delete behavior
- **Revenue analytics engine** — daily / monthly / yearly grouping, summary KPIs, per-doctor breakdown, doctor leaderboard, and an unassigned-bills backfill workflow
- **Hierarchical user management** — role-aware create / list / password-reset endpoints

### 🖥️ Web Dashboard — `hospital-frontend/`
- **React 19 + TypeScript + Vite**, React Router 8 with protected & role-guarded routes
- Shared **Axios client with JWT interceptor**; session persisted via context
- **Recharts** revenue visualizations with period switching (daily / monthly / yearly)
- Patient registration, search & filtering, itemized bill creation, printable bills (`react-to-print`), staff administration

### 📱 Mobile App — `hospital-mobile/`
- **Expo SDK 54 / React Native 0.81 + TypeScript**, file-based navigation with Expo Router 6
- **Role-adaptive UI** — bottom tabs and actions render per the signed-in user's role, mirroring API policies
- **Secure token storage** in the device keychain/keystore (`expo-secure-store`) with automatic sign-out on 401
- **Offline-first caching** — recently viewed patients, bills, analytics, and staff are cached with AsyncStorage and served with a staleness banner when the network drops
- Full feature parity: patient registration & search, itemized billing with live ₹ totals, analytics with a dependency-free chart, unassigned-bill backfill, staff management
- **INR (₹) locale-aware currency formatting** throughout

---

## 🗺️ API Surface

| Method | Endpoint | Access |
|---|---|---|
| `POST` | `/api/auth/login` | Public |
| `POST` | `/api/auth/register` | Admin |
| `GET` | `/api/patients?search=&type=` | Authenticated |
| `GET` / `POST` | `/api/patients/{id}` · `/api/patients` | Auth / Admin, Receptionist |
| `GET` | `/api/bills/patient/{patientId}` | Authenticated |
| `POST` | `/api/bills` | Authenticated (role-aware doctor assignment) |
| `PATCH` | `/api/bills/{id}/assign-doctor` | Admin |
| `GET` | `/api/analytics/revenue?period=daily\|monthly\|yearly` | Admin, Doctor (row-scoped) |
| `GET` | `/api/analytics/unassigned-bills` · `/leaderboard` | Admin |
| `GET` | `/api/doctors` | Authenticated |
| `GET` / `POST` | `/api/users` | Admin, Doctor (hierarchical) |
| `PUT` | `/api/users/{id}/password` | Admin, Doctor (hierarchical) |

---

## 🛠️ Getting Started

### Prerequisites
- [.NET 10 SDK](https://dotnet.microsoft.com/) · [PostgreSQL](https://www.postgresql.org/) · [Node.js 18+](https://nodejs.org/)
- For mobile: [Expo Go](https://expo.dev/go) on your device, or an emulator

### 1 · Backend
```bash
cd HospitalApi
# configure the connection string in appsettings.json, then:
dotnet ef database update
dotnet run --urls "http://0.0.0.0:5263"     # 0.0.0.0 lets mobile devices connect
```
Roles (`Admin`, `Doctor`, `Receptionist`, `BillingStaff`) are seeded automatically on startup.

### 2 · Web dashboard
```bash
cd hospital-frontend
npm install
npm run dev          # http://localhost:5173
```

### 3 · Mobile app
```bash
cd hospital-mobile
npm install
npx expo start
```
Point the app at your API in `app.json → expo.extra.apiBaseUrl`:

| Running on | API base URL |
|---|---|
| Android emulator | `http://10.0.2.2:5263` |
| iOS simulator | `http://localhost:5263` |
| Physical device (Expo Go) | `http://<your-LAN-IP>:5263` |

Then scan the QR code with Expo Go (Android) or the Camera app (iOS).

---

## 📁 Repository Structure

```
korutla-hospital/
├── HospitalApi/            # ASP.NET Core Web API (.NET 10)
│   ├── Controllers/        # Auth · Patients · Bills · Analytics · Doctors · Users
│   ├── Models/             # Patient · Bill · PatientType
│   ├── DTOs/               # Request/response contracts
│   ├── Data/               # DbContext · seeding
│   └── Migrations/         # EF Core migrations
├── hospital-frontend/      # React 19 + TypeScript + Vite web dashboard
│   └── src/                # pages · components · api · context
└── hospital-mobile/        # Expo (React Native) Android + iOS app
    ├── app/                # expo-router screens (file-based routing)
    └── src/                # api · components · context · lib · theme
```

---

## 🧰 Tech Stack at a Glance

| Layer | Technologies |
|---|---|
| **API** | ASP.NET Core (.NET 10), EF Core 10, Npgsql, ASP.NET Identity, JWT Bearer, OpenAPI |
| **Database** | PostgreSQL, EF Core migrations |
| **Web** | React 19, TypeScript, Vite 8, React Router 8, Axios, Recharts, react-to-print |
| **Mobile** | Expo SDK 54, React Native 0.81, Expo Router 6, expo-secure-store, AsyncStorage |
| **Security** | Role-based authorization, JWT claims-driven data scoping, keychain token storage |

---

<div align="center">

*Built for Korutla Hospital — one backend, every screen.*

</div>
