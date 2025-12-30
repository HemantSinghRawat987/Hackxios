# SwasthyaSetu Backend

## Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 15+

### Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment:
```bash
# Copy and edit .env
cp .env.example .env
```

3. Setup database:
```bash
# Create database
createdb swasthyasetu

# Run migrations
npm run db:migrate

# Seed demo data
npm run db:seed
```

4. Start development server:
```bash
npm run dev
```

Server runs at `http://localhost:4000`

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login user |
| GET | `/auth/me` | Get current user |
| POST | `/auth/refresh` | Refresh access token |

### Consents
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/consents/patient/:id` | Get patient's consents |
| POST | `/consents/patient` | Create consent request |
| POST | `/consents/patient/:id/approve` | Approve consent |
| POST | `/consents/patient/:id/deny` | Deny consent |
| POST | `/consents/patient/:id/revoke` | Revoke consent |
| GET | `/consents/doctor/:id` | Get doctor's consent settings |
| POST | `/consents/doctor` | Create/update doctor consent |

### FHIR
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/fhir/Patient/:id` | Get patient resource |
| GET | `/fhir/DiagnosticReport?patientId=` | Get diagnostic reports |
| GET | `/fhir/MedicationRequest?patientId=` | Get medication requests |
| POST | `/fhir/transfer` | Log FHIR transfer |

### Burnout
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/activity/doctor` | Log daily activity |
| POST | `/activity/doctor/checkins` | Submit text check-in |
| GET | `/burnout/score/:doctorId` | Get burnout score |
| GET | `/burnout/department/:deptId` | Get department aggregates |

### ZKP (Mock)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/zkp/prove` | Generate proof |
| POST | `/zkp/verify` | Verify proof |
| GET | `/zkp/statements` | List available statements |

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Patient | pooja@gmail.com | demo123 |
| Doctor | sarah@apollo.org | demo123 |
| Admin | admin@hospital.org | demo123 |

## Development

### Database Commands
```bash
npm run db:studio    # Open Prisma Studio
npm run db:generate  # Regenerate Prisma client
npm run db:push      # Push schema changes
npm run db:seed      # Seed database
```

### Build for Production
```bash
npm run build
npm start
```

## Docker

Build and run with Docker:
```bash
docker build -t swasthyasetu-backend .
docker run -p 4000:4000 swasthyasetu-backend
```
