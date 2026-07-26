# Backend Architecture & Module Documentation

This is the Node.js / Express backend service built with Prisma ORM (PostgreSQL), JWT Authentication, Express Validator, Writable Streams for Reports, and Multer for file uploads.

---

##  Module-Based Architecture Overview

The backend follows a **Modular / Domain-Driven Architecture**. Each domain/feature is encapsulated in its dedicated directory under `src/` with clear division of concerns:
- **Routes / Controller Layer (`src/routes/`, `src/controllers/` or module directory)**: Express request validation & HTTP handling.
- **Service Layer (`src/<module>/<module>.service.js`)**: Encapsulates business logic, data transformations, and rules.
- **Repository Layer (`src/<module>/<module>.repository.js`)**: Encapsulates database queries via Prisma ORM client.

```text
backend/
├── prisma/                 # Prisma Schema & Database Seeder
├── src/
│   ├── auth/               # Authentication module (JWT, Login service & repo)
│   ├── users/              # User Management module (Service, Repo, Controller)
│   ├── categories/         # Categories module (Service, Repo, Controller)
│   ├── products/           # Products module (Service, Repo, Controller)
│   ├── uploads/            # Bulk CSV Import & Multer Upload handling
│   ├── reports/            # CSV/XLSX Streaming Export service
│   ├── controllers/        # Express HTTP Controller Handlers
│   ├── routes/             # API Route Endpoints
│   ├── middleware/         # Auth, Error handling & Upload middleware
│   ├── validator/          # Express-validator schema rules
│   ├── utils/              # Logger, Pagination, AsyncHandler utilities
│   └── server.js           # Server entry point & global middleware
└── tests/                  # Integration tests (Jest + Supertest)
```

##  Setup & Execution Instructions

### Prerequisites
- Node.js (v18+)
- PostgreSQL Database

### Installation & Environment
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

### Database Setup & Seeding
1. Run Prisma Migrations:
   ```bash
   npx prisma migrate dev
   ```
2. Seed Initial Admin & Categories:
   ```bash
   npx prisma db seed
   ```

### Running the Application
- **Development**:
  ```bash
  npm run dev
  ```
- **Production**:
  ```bash
  npm start
  ```
- **Run Tests**:
  ```bash
  npm test
  ```
