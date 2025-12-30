# SwasthyaSetu-Care

> **Privacy-First Physician Burnout Intelligence Platform**  
> *Protecting those who protect us—without compromising their privacy.*

[![React](https://img.shields.io/badge/React-19.2.3-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.2-3178C6?logo=typescript)](https://typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6.2.0-646CFF?logo=vite)](https://vitejs.dev)
[![Express](https://img.shields.io/badge/Express-4.21.1-000000?logo=express)](https://expressjs.com)
[![Prisma](https://img.shields.io/badge/Prisma-5.22.0-2D3748?logo=prisma)](https://prisma.io)
[![FHIR R4](https://img.shields.io/badge/FHIR-R4-FF6F00)](https://hl7.org/fhir)
[![ABDM](https://img.shields.io/badge/ABDM-Aligned-blue)](https://abdm.gov.in)

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Architecture](#architecture)
4. [Directory Structure](#directory-structure)
5. [Getting Started](#getting-started)
6. [Core Features](#core-features)
7. [Component Documentation](#component-documentation)
8. [API Documentation](#api-documentation)
9. [State Management](#state-management)
10. [Styling & Theming](#styling--theming)
11. [Deployment](#deployment)
12. [Troubleshooting](#troubleshooting)
13. [Contributing](#contributing)

---

## Project Overview

Project link: https://swasthya-setu-puce.vercel.app/

SwasthyaSetu-Care is a privacy-first healthcare platform designed to detect and prevent physician burnout while maintaining strict data privacy through **Zero-Knowledge Proofs (ZKP)** and **consent-driven data sharing**. The platform aligns with India's **ABDM (Ayushman Bharat Digital Mission)** standards and supports **FHIR R4** interoperability.

### The Problem

- **52% of Indian doctors** experience burnout symptoms
- **60+ hour work weeks** are common in residencies
- **4x higher suicide rate** among physicians vs. general population

### Our Solution

An AI-powered platform that:
- Monitors workload patterns without accessing personal data
- Uses NLP sentiment analysis on optional journal entries
- Provides department-level insights to administrators (no individual data exposed)
- Gives patients full control over health record sharing via consent management

---

## Tech Stack

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.2.3 | UI component library with concurrent rendering |
| TypeScript | 5.8.2 | Type-safe JavaScript |
| Vite | 6.2.0 | Fast development server & bundler |
| Recharts | 3.6.0 | Data visualization |
| Lucide React | 0.562.0 | SVG icon components |
| Concurrently | 9.2.1 | Run multiple scripts in parallel |

### Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 20.x | JavaScript runtime |
| Express | 4.21.1 | REST API framework |
| Prisma | 5.22.0 | Type-safe ORM |
| SQLite | 3.x | File-based database (zero install) |
| JWT | 9.0.2 | Authentication tokens |
| bcrypt | 5.1.1 | Password hashing |
| Zod | 3.23.8 | Schema validation |

---

## Architecture

### Layered System Architecture

```mermaid
graph TB
    subgraph "Presentation Layer"
        LP[Landing Page]
        DD[Doctor Dashboard]
        AD[Admin Dashboard]
        PD[Patient Dashboard]
    end

    subgraph "API Gateway Layer"
        API[Express REST API<br/>Port 4000]
        MW[Auth Middleware<br/>JWT Validation]
        RBAC[Role-Based Access<br/>DOCTOR/ADMIN/PATIENT]
    end

    subgraph "Business Logic Layer"
        AUTH[Auth Service<br/>Register/Login/Refresh]
        CONSENT[Consent Service<br/>Patient & Doctor Consents]
        BURN[Burnout Engine<br/>Score Computation]
        FHIR[FHIR Service<br/>Resource Management]
        ZKP[ZKP Service<br/>Proof Generation]
    end

    subgraph "Data Access Layer"
        PRISMA[Prisma ORM<br/>Type-safe Queries]
    end

    subgraph "Storage Layer"
        DB[(SQLite Database<br/>dev.db)]
    end

    subgraph "Privacy & Trust Layer"
        ANON[Anonymization<br/>Dept Aggregates Only]
        AUDIT[Audit Logging<br/>All Actions Tracked]
        ZKPV[ZKP Verification<br/>No PII Exposed]
    end

    LP & DD & AD & PD --> API
    API --> MW --> RBAC
    RBAC --> AUTH & CONSENT & BURN & FHIR & ZKP
    AUTH & CONSENT & BURN & FHIR & ZKP --> PRISMA
    PRISMA --> DB
    BURN --> ANON
    CONSENT --> AUDIT
    ZKP --> ZKPV
```

The system follows a clean layered architecture with clear separation of concerns. The frontend communicates with the Express backend via REST API. All requests pass through JWT authentication and role-based access control.

---

### Privacy & Trust Layer

```mermaid
flowchart LR
    subgraph "Data Input"
        DOC[Doctor Activity<br/>Work Hours, Shifts]
        CHK[Check-ins<br/>Text Sentiment]
        PAT[Patient Records<br/>FHIR Resources]
    end

    subgraph "Consent Gate"
        PC[Patient Consent<br/>Approve/Deny/Revoke]
        DC[Doctor Consent<br/>Share Aggregate Only]
    end

    subgraph "Anonymization Pipeline"
        AGG[Aggregate by Department<br/>No Individual Data]
        MASK[Mask Identifiers<br/>Role-Level Access]
    end

    subgraph "ZKP Verification"
        PROVE[Generate Proof<br/>age>18, isDoctor]
        VERIFY[Verify Without<br/>Revealing PII]
    end

    subgraph "Audit Trail"
        LOG[Immutable Audit Log<br/>All Actions Recorded]
    end

    subgraph "Admin View"
        HEAT[Anonymized Heatmaps<br/>Department Risk Only]
        REC[AI Recommendations<br/>No Names Shown]
    end

    DOC --> DC --> AGG --> HEAT
    CHK --> DC --> MASK --> REC
    PAT --> PC --> FHIR_OUT[FHIR Transfer]
    DOC --> PROVE --> VERIFY
    PC & DC --> LOG
```

All sensitive data passes through consent verification. Doctor burnout data is aggregated at department level—admins never see individual scores.

---

### Application Role Flows

```mermaid
flowchart TB
    subgraph "Entry Points"
        LAND[Landing Page]
    end

    subgraph "Authentication"
        LOGIN[Login Page<br/>Role Selection]
    end

    subgraph "Doctor Flow"
        D_DASH[Doctor Dashboard]
        D_BURN[Burnout Gauge<br/>Risk Score 0-100]
        D_CHECK[AI Pulse Check<br/>Sentiment Analysis]
        D_CONSENT[Consent Settings<br/>Share with Admin?]
        D_AUDIT[Personal Audit Trail]
        D_DEMO[Scenario Simulator]
    end

    subgraph "Admin Flow"
        A_DASH[Admin Dashboard]
        A_HEAT[Department Heatmaps<br/>Anonymized Risk]
        A_FHIR[FHIR Monitor<br/>Transfer Logs]
        A_REC[AI Recommendations<br/>Intervention Alerts]
    end

    subgraph "Patient Flow"
        P_DASH[Patient Dashboard]
        P_REC[Health Records<br/>FHIR Resources]
        P_CONSENT[Consent Requests<br/>Approve/Deny]
        P_ACCESS[Access Logs<br/>Who Viewed What]
    end

    LAND --> LOGIN
    LOGIN -->|Doctor| D_DASH
    LOGIN -->|Admin| A_DASH
    LOGIN -->|Patient| P_DASH

    D_DASH --> D_BURN & D_CHECK & D_CONSENT & D_AUDIT & D_DEMO
    A_DASH --> A_HEAT & A_FHIR & A_REC
    P_DASH --> P_REC & P_CONSENT & P_ACCESS
```

Each role has a dedicated dashboard with role-specific features. Doctors monitor burnout risk, Admins see anonymized insights, Patients manage consents.

---

### Data Flow Diagram

```mermaid
flowchart TB
    subgraph "Frontend - React"
        UI[React Components]
        API_SVC["API Service<br/>services/api.ts"]
        HOOKS["React Hooks<br/>useApi, useBurnoutScore"]
    end

    subgraph "Backend - Express"
        GW["API Gateway<br/>:4000"]
        AUTH_RT["auth routes"]
        CONSENT_RT["consent routes"]
        BURN_RT["burnout routes"]
        FHIR_RT["fhir routes"]
        ZKP_RT["zkp routes"]
    end

    subgraph "Processing"
        BURN_ENG["Burnout Engine<br/>Score Calculation"]
        SENT["Sentiment Analyzer<br/>NLP Processing"]
        BASELINE["Baseline Computation<br/>14-day Average"]
    end

    subgraph "Database"
        DB[("SQLite<br/>dev.db")]
    end

    UI --> API_SVC --> HOOKS
    HOOKS -->|HTTP| GW
    GW --> AUTH_RT & CONSENT_RT & BURN_RT & FHIR_RT & ZKP_RT
    BURN_RT --> BURN_ENG --> BASELINE
    BURN_RT --> SENT
    AUTH_RT & CONSENT_RT & BURN_RT & FHIR_RT & ZKP_RT --> DB
```

---

### AI/ML Pipeline

```mermaid
flowchart LR
    subgraph "Data Inputs"
        WH[Work Hours<br/>per Day]
        NS[Night Shifts<br/>Last 7 Days]
        CD[Consecutive<br/>Working Days]
        PE[Patient<br/>Encounters]
        NW[Notes<br/>Written]
        TXT[Check-in Text<br/>Optional Journal]
    end

    subgraph "Feature Extraction"
        RATIO[Compute Ratios<br/>vs. Baseline]
        LEXICON[Lexicon Analysis<br/>Positive/Negative Words]
        EMOTION[Emotion Detection<br/>stress, fatigue, anxiety]
    end

    subgraph "Score Components"
        OW[Overwork Score<br/>0-40 pts]
        LS[Load Score<br/>0-30 pts]
        ES[Emotion Score<br/>0-30 pts]
    end

    subgraph "Risk Model"
        TOTAL[Total Score<br/>0-100]
        BAND[Risk Band<br/>Low/Medium/High]
        DRIVERS[Driver Analysis<br/>Why this score?]
    end

    subgraph "Outputs"
        GAUGE[Risk Gauge<br/>Visual Display]
        TREND[Trend Chart<br/>Historical View]
        ALERT[Admin Alerts<br/>Department Level]
    end

    WH & NS & CD --> RATIO --> OW
    PE & NW --> RATIO --> LS
    TXT --> LEXICON --> EMOTION --> ES
    OW & LS & ES --> TOTAL --> BAND
    TOTAL --> DRIVERS
    BAND --> GAUGE & TREND
    BAND -->|Anonymized| ALERT
```

The burnout engine ingests 6 metrics: work hours, night shifts, consecutive days, patient encounters, notes written, and optional text check-ins.

---

### Why This Stack

```mermaid
flowchart LR
    subgraph "Frontend Choices"
        R19[React 19.2]
        TS[TypeScript 5.8]
        VT[Vite 6.2]
    end

    subgraph "Capabilities"
        CR[Concurrent Rendering]
        TC[Type Safety]
        HMR[Hot Module Reload]
    end

    subgraph "Outcomes"
        UX[Smooth 60fps UX]
        BUG[Fewer Runtime Bugs]
        DX[10x Faster Dev Loop]
    end

    R19 --> CR --> UX
    TS --> TC --> BUG
    VT --> HMR --> DX

    subgraph "Backend Choices"
        EX[Express 4.21]
        PR[Prisma 5.22]
        SQ[SQLite]
    end

    subgraph "Backend Capabilities"
        REST[RESTful API]
        ORM[Type-safe ORM]
        ZI[Zero Install DB]
    end

    subgraph "Backend Outcomes"
        API[Standard HTTP API]
        SAFE[Database Safety]
        EASY[Easy Setup]
    end

    EX --> REST --> API
    PR --> ORM --> SAFE
    SQ --> ZI --> EASY
```

---

## Directory Structure

```
swasthyasetu-care-has/
├── App.tsx                    # Root component with routing & auth
├── index.tsx                  # React entry point
├── index.html                 # HTML template
├── types.ts                   # TypeScript definitions (20+ interfaces)
├── vite.config.ts             # Vite configuration
├── package.json               # Frontend dependencies
├── setup.bat                  # One-click setup script
├── start.bat                  # Start frontend + backend
│
├── pages/                     # Page components
│   ├── LandingPage.tsx        # Marketing landing (56KB)
│   ├── LoginPage.tsx          # Role-based authentication
│   ├── DoctorDashboard.tsx    # Doctor console (38KB)
│   ├── AdminDashboard.tsx     # Admin heatmaps & FHIR
│   └── PatientDashboard.tsx   # Patient consent management
│
├── components/                # Reusable UI components
│   ├── Navigation.tsx         # Top navbar
│   ├── ZKPDemo.tsx            # Zero-Knowledge Proof demo
│   ├── DemoControls.tsx       # Scenario simulator
│   ├── DataSharingDemo.tsx    # ABDM data sharing demo
│   ├── Toast.tsx              # Notification system
│   └── Skeleton.tsx           # Loading placeholders
│
├── services/                  # Business logic
│   ├── api.ts                 # Backend API client (12KB)
│   ├── burnoutEngine.ts       # Burnout score calculation
│   ├── sentimentAnalyzer.ts   # NLP sentiment analysis
│   ├── mockDataService.ts     # Demo data generation
│   └── patientDataService.ts  # Patient record management
│
├── hooks/                     # React hooks
│   └── useApi.ts              # API state management
│
└── backend/                   # Node.js backend
    ├── src/
    │   ├── index.ts           # Express entry point
    │   ├── config/db.ts       # Prisma client
    │   ├── middleware/auth.ts # JWT authentication
    │   ├── routes/            # API routes (5 modules)
    │   ├── services/          # Backend services
    │   └── utils/jwt.ts       # Token utilities
    ├── prisma/
    │   ├── schema.prisma      # Database schema (9 models)
    │   └── seed.ts            # Demo data seeding
    ├── package.json           # Backend dependencies
    └── .env                   # Environment variables
```

---

## Getting Started

### Prerequisites

- **Node.js 18+** (LTS recommended)
- **npm** or **yarn**

### 🚀 One-Click Setup (Windows)

```bash
# Clone the repository
git clone https://github.com/your-org/swasthyasetu-care.git
cd swasthyasetu-care

# Run setup (installs deps, creates DB, seeds data)
.\setup.bat
```

### Manual Setup

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend && npm install && cd ..

# Initialize database
cd backend
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
cd ..

# Start both servers
npm run dev:all
```

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Patient | pooja@gmail.com | demo123 |
| Doctor | sarah@apollo.org | demo123 |
| Admin | admin@hospital.org | demo123 |

### Environment Variables

Backend `.env`:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="swasthyasetu-care-super-secret-key"
JWT_EXPIRES_IN="1h"
JWT_REFRESH_EXPIRES_IN="7d"
PORT=4000
NODE_ENV=development
```

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start frontend (port 3000) |
| `npm run dev:backend` | Start backend (port 4000) |
| `npm run dev:all` | Start both concurrently |
| `npm run build:all` | Build both for production |

---

## Core Features

### Doctor Dashboard

| Feature | Description |
|---------|-------------|
| Burnout Risk Gauge | Real-time score 0-100 with risk band |
| AI Pulse Check | NLP-powered sentiment from journal entries |
| Trend History | 7/30 day score visualization |
| Consent Management | Control what data admins can see |
| Scenario Simulator | Test different workload scenarios |

### Admin Dashboard

| Feature | Description |
|---------|-------------|
| Department Heatmaps | Anonymized risk by department |
| Staff Wellbeing | Aggregated metrics only |
| FHIR Monitor | Health data transfer logs |
| Intervention Alerts | AI-generated recommendations |

### Patient Dashboard

| Feature | Description |
|---------|-------------|
| Health Records | FHIR resources (labs, medications) |
| Consent Requests | Approve/deny data access |
| Access Logs | Track who accessed what |
| Revocation | Withdraw consent anytime |

---

## Component Documentation

### Pages

| Component | Path | Purpose |
|-----------|------|---------|
| `LandingPage` | `pages/LandingPage.tsx` | Marketing landing with hero, features, architecture |
| `LoginPage` | `pages/LoginPage.tsx` | Role-based authentication with split layout |
| `DoctorDashboard` | `pages/DoctorDashboard.tsx` | Burnout monitoring, sentiment check, consent management |
| `AdminDashboard` | `pages/AdminDashboard.tsx` | Anonymized department insights |
| `PatientDashboard` | `pages/PatientDashboard.tsx` | Health records, consent management, access tracking |

### UI Components

| Component | Path | Purpose |
|-----------|------|---------|
| `Navigation` | `components/Navigation.tsx` | Top navbar with role-aware navigation |
| `ZKPDemo` | `components/ZKPDemo.tsx` | Interactive Zero-Knowledge Proof demo |
| `DemoControls` | `components/DemoControls.tsx` | Scenario simulator for workload testing |
| `Toast` | `components/Toast.tsx` | Toast notification system |
| `Skeleton` | `components/Skeleton.tsx` | Loading placeholder components |
| `DataSharingDemo` | `components/DataSharingDemo.tsx` | ABDM data sharing flow demo |

### Services

| Service | Path | Purpose |
|---------|------|---------|
| `api` | `services/api.ts` | Centralized API client for backend communication |
| `burnoutEngine` | `services/burnoutEngine.ts` | Burnout score calculation algorithm |
| `sentimentAnalyzer` | `services/sentimentAnalyzer.ts` | NLP sentiment analysis for check-ins |
| `mockDataService` | `services/mockDataService.ts` | Demo data generation for offline development |
| `patientDataService` | `services/patientDataService.ts` | Mock patient FHIR data and consent management |

### Hooks

| Hook | Path | Purpose |
|------|------|---------|
| `useApi` | `hooks/useApi.ts` | Auth state, backend health, login/logout |
| `useBurnoutScore` | `hooks/useApi.ts` | Fetch and cache burnout score data |
| `usePatientConsents` | `hooks/useApi.ts` | Fetch and cache patient consents |

---

## API Documentation

**Base URL:** `http://localhost:4000`

### Authentication

All protected endpoints require Bearer token:
```
Authorization: Bearer <accessToken>
```

#### POST /auth/register

```bash
curl -X POST http://localhost:4000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123","name":"Test User","role":"PATIENT"}'
```

**Response:**
```json
{
  "accessToken": "eyJhbG...",
  "refreshToken": "eyJhbG...",
  "user": { "id": "uuid", "email": "test@test.com", "name": "Test User", "role": "PATIENT" }
}
```

#### POST /auth/login

```bash
curl -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"sarah@apollo.org","password":"demo123"}'
```

#### GET /auth/me

Get current authenticated user. Requires auth token.

#### POST /auth/refresh

Refresh access token using refresh token.

---

### Consent Management

#### GET /consents/patient/:patientId

List all consents for a patient.

#### POST /consents/patient/:id/approve

Approve a pending consent request.

```json
{
  "selectedResources": ["DiagnosticReport/CBC_001"],
  "duration": "24h"
}
```

#### POST /consents/patient/:id/deny

Deny a pending consent request.

#### POST /consents/patient/:id/revoke

Revoke an active consent.

#### GET /consents/doctor/:doctorId

Get doctor's consent settings for burnout data sharing.

#### POST /consents/doctor

Create/update doctor consent setting.

---

### Burnout Engine

#### POST /burnout/doctor

Log daily doctor activity. Requires DOCTOR or ADMIN role.

```json
{
  "doctorId": "doctor-uuid",
  "date": "2024-12-23",
  "workHours": 52,
  "nightShiftsLast7d": 3,
  "consecutiveWorkingDays": 5,
  "patientEncounters": 145,
  "notesWritten": 120,
  "lastNoteTime": "22:30"
}
```

#### POST /burnout/doctor/checkins

Submit text check-in for sentiment analysis.

```json
{
  "text": "Feeling exhausted after multiple code blues today",
  "mood": "bad"
}
```

#### GET /burnout/score/:doctorId

Get doctor's current burnout score and history.

**Response:**
```json
{
  "doctorId": "uuid",
  "currentScore": 65,
  "band": "Medium",
  "drivers": ["↑ Working hours above baseline", "↑ Night shifts elevated"],
  "breakdown": { "overworkScore": 25, "loadScore": 20, "emotionScore": 20 },
  "history": [{ "date": "2024-12-23", "score": 65 }]
}
```

#### GET /burnout/department/:deptId

Get anonymized department-level burnout aggregates. Requires ADMIN role.

---

### FHIR Resources

#### GET /fhir/Patient/:id

Get patient demographic resource.

#### GET /fhir/DiagnosticReport?patientId=xxx

Get patient's diagnostic reports. Requires active consent.

#### GET /fhir/MedicationRequest?patientId=xxx

Get patient's medications. Requires active consent.

#### POST /fhir/transfer

Log a FHIR data transfer.

#### GET /fhir/transfers

Get recent FHIR transfers (for admin monitoring).

---

### Zero-Knowledge Proofs

#### POST /zkp/prove

Generate a ZKP proof for a statement.

```json
{
  "statement": "isRegisteredDoctor",
  "input": "NMC_12345"
}
```

**Supported Statements:**
- `age>18`: Prove age over 18
- `isRegisteredDoctor`: Prove valid medical registration
- `isActivePatient`: Prove active patient status

#### POST /zkp/verify

Verify a ZKP proof.

```json
{
  "proof": "eyJzdGF0ZW1lbnQi...",
  "statement": "isRegisteredDoctor"
}
```

#### GET /zkp/statements

List available ZKP statements.

---

## State Management

### Pattern: Lifted State with Custom Hooks

The application uses React's built-in state management:

1. **App-level state** in `App.tsx`: `userRole`, `view`
2. **Page-level state** in dashboard components
3. **Server state** via custom hooks: `useApi()`, `useBurnoutScore()`, `usePatientConsents()`

### Token Management

```typescript
// services/api.ts
const tokenManager = {
  getAccessToken: () => localStorage.getItem('accessToken'),
  setTokens: (access, refresh) => { /* store */ },
  clearTokens: () => { /* remove */ }
};
```

---

## Styling & Theming

### Approach: Tailwind CSS via CDN

Tailwind is loaded via CDN in `index.html`.

### Design Tokens

| Token | Value | Usage |
|-------|-------|-------|
| Primary | `emerald-500/600` | Buttons, links |
| Secondary | `slate-700/800` | Text, cards |
| Success | `green-500` | Low risk, approved |
| Warning | `amber-500` | Medium risk |
| Danger | `red-500` | High risk, denied |
| Background | `slate-900` | Dark mode default |

---

## Deployment

### Development (Local)

```bash
npm run dev:all
# Frontend: http://localhost:3000
# Backend: http://localhost:4000
```

### Docker Deployment

```bash
docker-compose up -d
```

### Production Build

```bash
npm run build:all
# Frontend: dist/
# Backend: backend/dist/
```

### Environment Variables (Production)

```env
DATABASE_URL=postgresql://user:pass@host:5432/db
JWT_SECRET=<strong-random-secret>
NODE_ENV=production
PORT=4000
```

---

## Troubleshooting

| Issue | Cause | Solution |
|-------|-------|----------|
| `ECONNREFUSED :4000` | Backend not running | Run `npm run dev:all` |
| `Cannot find module prisma` | Dependencies missing | Run `cd backend && npm install` |
| `SQLITE_ERROR` | Database not created | Run `npx prisma db push` |
| `Invalid token` | JWT expired | Login again or refresh token |
| Port already in use | Another process | Kill process on port 3000/4000 |

---

## Contributing

### Code Style

- **TypeScript**: Strict mode enabled
- **Formatting**: Prettier defaults
- **Linting**: ESLint recommended

### PR Checklist

- [ ] Types defined for all new code
- [ ] API endpoints documented
- [ ] Components have clear props
- [ ] No console.log in production
- [ ] Database migrations run cleanly

---

## Database Models

| Model | Purpose |
|-------|---------|
| `User` | Users with roles (PATIENT, DOCTOR, ADMIN) |
| `PatientConsent` | Patient consent records for data sharing |
| `DoctorConsent` | Doctor consent settings for burnout sharing |
| `FhirResource` | FHIR R4 health resources |
| `FhirTransfer` | Health data transfer logs |
| `DoctorActivity` | Daily doctor activity metrics |
| `DoctorCheckin` | Doctor text check-ins for sentiment |
| `BurnoutScore` | Computed burnout scores |
| `AuditLog` | Immutable audit trail |

---

## License

MIT License

---

<div align="center">

**Built with ❤️ for India's healthcare heroes**

[Report Bug](https://github.com/your-org/swasthyasetu-care/issues) · [Request Feature](https://github.com/your-org/swasthyasetu-care/issues)

</div>
