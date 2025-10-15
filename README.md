# Fintech Banking Platform - Complete Project Structure (Monorepo - Microservice)

```
fintech-banking-platform/
├── services/
│   ├── auth-service/
│   │   └── k8s/
│   ├── transactions-service/      # instead of transaction
│   ├── notification-service/
│   ├── analytics-service/
│   └── api-gateway/
│
│
├── packages/
│   ├── logger/             # common Winston logger
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │
│   ├── kafka-client/       # kafka wrapper utils
│   ├── middlewares/     # Express middlewares
│   ├── utils/           # generic helpers
│   ├── constants/       # enums, error codes
│   ├── security/        # JWT, encryption, RBAC
│   ├── observability/   # logger + metrics + tracing
│   └── schemas/         # GraphQL / OpenAPI schemas
│   └── common-types/       # DTOs, interfaces, schema
│
├── infrastructure/
│   ├── docker/
│   ├── kubernetes/
│   ├── terraform/
│   ├── monitoring/
│   └── ci-cd/
│
├── config/
├── scripts/
└── tests/
    ├── integration/
    └── e2e/

```
# Wallets-service

```
services/wallets-service/
├── src/
│   ├── models/
│   │   ├── wallet.model.ts
│   │   └── ledger.model.ts
│   ├── services/
│   │   ├── wallet.service.ts
│   │   └── cache.service.ts
│   ├── controllers/
│   │   └── wallet.controller.ts
│   ├── routes/
│   │   └── wallet.routes.ts
│   ├── graphql/
│   │   ├── schema.ts
│   │   └── resolvers.ts
│   ├── scripts/
│   │   └── seed.ts
│   ├── app.ts
│   └── index.ts
└── tests/
    └── wallet.integration.test.ts

```

## Service Architecture

### 1. API Gateway (Port: 3000)
- Entry point for all requests
- Route management
- Rate limiting
- Request validation
- Load balancing

### 2. Auth Service (Port: 3001)
- User registration/login
- JWT token management
- OAuth integration
- RBAC implementation
- Session management

### 3. Transaction Service (Port: 3002)
- Wallet management
- Money transfers
- Transaction history
- Recurring payments
- Statement generation

### 4. Notification Service (Port: 3003)
- Email notifications
- SMS alerts
- Push notifications
- Event-driven notifications via Kafka

### 5. Analytics Service (Port: 3004)
- Transaction analytics
- User behavior tracking
- Financial reports
- Real-time metrics

## Technology Stack Implementation

### Core Technologies
- **Node.js**: v18+ LTS
- **Express.js**: 4.18+
- **TypeScript**: 5.0+
- **MongoDB**: 6.0+ (with Mongoose)
- **Redis**: 7.0+ (caching & sessions)
- **Kafka**: Event streaming
- **Docker**: Containerization
- **Kubernetes**: Orchestration
- **AWS Services**: ECS, Lambda, KMS, S3

### Supporting Technologies
- **GraphQL**: Apollo Server
- **Winston**: Logging
- **Elastic Stack**: Log aggregation
- **Prometheus**: Metrics collection
- **Grafana**: Visualization
- **Jest**: Testing framework
- **Swagger**: API documentation


# NPM package design: 
* I used Workspaces. 
* I kept one root package.json (at fintech-banking-platform/) that uses npm workspaces (or Yarn, or pnpm).* Each service still has its own package.json with service-specific deps.
* But shared dependencies (like express, typescript, jest) are installed once at the root.
* I used a monorepo with workspaces during development.
* Each service still has its own Dockerfile that installs only what it needs (so you don’t ship unused packages into containers).

# ``` npm install``` to install packages.



# 💳 Fintech Banking Platform API

A **production-grade digital banking backend** built with modern microservice architecture — inspired by platforms like **Chime**, **Revolut**, and **Kuda**.

This backend handles:
- Secure user authentication & authorization  
- Wallet creation & management  
- Event-driven transactions  
- Real-time notifications & analytics  

Designed for **learning, scalability, and professional backend architecture**.

---

## 🧠 Overview

**Tech Stack:**
- **Backend:** Node.js, Express.js, TypeScript  
- **Database:** MongoDB  
- **Caching:** Redis  
- **Messaging/Event Streaming:** Kafka  
- **Monitoring:** Prometheus + Grafana  
- **Architecture:** Microservices (Auth, Wallet, Transactions, Notifications, Analytics)  
- **Containerization:** Docker  
- **API Types:** REST + GraphQL  

> Note: AWS & Kubernetes are planned for deployment in future versions, but currently excluded.

---

## 🏗️ Folder Structure & Why It’s Used

```
/fintech-platform
│
├── services/
│   ├── auth-service/
│   ├── wallet-service/
│   ├── transaction-service/
│   ├── notification-service/
│   └── analytics-service/
│
├── infra/
│   ├── docker/
│   ├── kafka/
│   └── redis/
│
├── shared/
│   ├── utils/
│   ├── middlewares/
│   └── types/
│
└── README.md
```

### Why this structure?
✅ **Modularization:** Each service runs independently (microservice pattern).  
✅ **Scalability:** You can add new features (e.g. “Loan Service”) without touching others.  
✅ **Maintainability:** Each service has its own package.json, environment, and test suite.  
✅ **Team Collaboration:** Teams can work in parallel (e.g., one dev on auth, another on transactions).  

### How you can form your own structure:
When creating new microservice-based projects:
1. Start with `/services` folder — each subfolder = one service.
2. Add `/shared` for reusable code (DTOs, middleware, constants, utilities).
3. Keep `/infra` for configs (e.g., Dockerfiles, Redis setup, Kafka topics).
4. Use `.env` per service — keeps environment isolation clean.

---

## 🚀 Sprints Breakdown

This project was built in **phased sprints**, simulating a real-world product development cycle.

---

### **Sprint 1 — Project Setup & Scaffolding**

**Goal:** Lay the foundation for a production-ready, scalable backend.

**Tasks:**
- Initialized monorepo structure with `/services`, `/infra`, `/shared`.
- Scaffolded Express.js + TypeScript for each microservice.
- Configured code quality tools: Prettier, ESLint, Husky (pre-commit hooks).
- Set up `npm run dev` for each service.
- Created base `README.md` and documentation.

**Deliverables:**
- ✅ Monorepo ready with all microservices.
- ✅ Linting & formatting automated.
- ✅ Each service runs independently with hot reload.

---

### **Sprint 2 — Authentication & Security**

**Goal:** Implement secure user onboarding, login, and access control.

**Features Implemented:**
- User Registration & Login with MongoDB
- JWT-based authentication (access token = 15min)
- Refresh token rotation (hashed & stored securely)
- Role-based access control (Admin/User)
- OAuth (Google/Apple Sign-In)
- Password hashing with `bcrypt`
- Rate limiting (`express-rate-limit`)
- Input validation (`Joi`)

**Endpoints:**
| Endpoint | Method | Description |
|-----------|---------|-------------|
| `/auth/register` | POST | Register new user |
| `/auth/login` | POST | Login with credentials |
| `/auth/refresh` | POST | Issue new tokens |
| `/auth/logout` | POST | Invalidate refresh token |
| `/auth/me` | GET | Get current user info |

**Why this design:**
- ✅ JWT for stateless auth (faster, scalable).  
- ✅ Refresh tokens prevent forced re-login after expiration.  
- ✅ Hashed refresh tokens prevent token theft.  
- ✅ Rate limiting mitigates brute force attacks.

**Packages Used:**
| Package | Purpose |
|----------|----------|
| `jsonwebtoken` | Token creation & validation |
| `bcrypt` | Secure password & refresh token hashing |
| `express-rate-limit` | Prevent abuse |
| `joi` | Request data validation |
| `passport-google-oauth20` | Google OAuth integration |

---

### **Sprint 3 — Wallet & User Management**

**Goal:** Implement secure virtual wallets linked to each user.

**Features Implemented:**
- Wallet creation (`POST /wallets`)
- Link wallet to user ID
- Double-entry ledger system (for accuracy)
- Redis caching for wallet balances
- GraphQL + REST endpoints for balance/history
- PDF/CSV statement generation
- Integration tests with Auth service

**Endpoints:**
| Endpoint | Method | Description |
|-----------|---------|-------------|
| `/wallets` | POST | Create new wallet |
| `/wallets/:id` | GET | Get wallet details |
| `/wallets/statement` | GET | Download statement |

**Why Redis:**  
Caching wallet balances reduces load on MongoDB and makes reads instant.

**Why Double-entry ledger:**  
Ensures **transactional integrity** — balances are always consistent even if a transaction fails midway.

---

### **Sprint 4 — Transactions & Payments**

**Goal:** Reliable, event-driven transaction flow using Kafka.

**Architecture:**
- User initiates transfer → API publishes event (`transfer.requested`)  
- Kafka consumer (Transaction Service) processes event  
- Validates sender/receiver balances  
- Updates ledger → emits `transfer.completed` or `transfer.failed`  
- Idempotency ensures no double transfers  
- Prometheus tracks transaction latency, success/failure rate

**Endpoints:**
| Endpoint | Method | Description |
|-----------|---------|-------------|
| `/transactions/transfer` | POST | Initiate user-to-user transfer |
| `/transactions/history` | GET | Transaction history |

**Why Kafka:**  
- Handles **high concurrency** transfers.  
- Prevents data inconsistency during spikes.  
- Ensures asynchronous retries & failure recovery.

**Metrics:**
- ✅ TPS (Transactions Per Second)  
- ✅ Average Latency  
- ✅ Failure/Retry Counts  

---

### **Sprint 5 — Notifications & Analytics**

**Goal:** Notify users in real-time & provide insights for admins.

**Features:**
- Notification service consumes Kafka events
- Sends Email, Push, or Webhook updates
- Integrated with SendGrid / Firebase Cloud Messaging
- Analytics aggregates:
  - Daily transaction volume
  - Active users
  - Failed transactions
- Prometheus + Grafana dashboard visualization

**Why:**  
- Improves user engagement and admin visibility.  
- Real-time alerts boost trust and transparency.

---

## ⚙️ Core Features Summary

| Category | Features |
|-----------|-----------|
| **Security** | JWT, refresh tokens, OAuth, RBAC, bcrypt, rate-limiting |
| **Banking** | Wallet creation, transfers, ledger, statements |
| **Caching** | Redis balance caching |
| **Event-driven** | Kafka producers/consumers for reliability |
| **Analytics** | Prometheus + Grafana for observability |
| **Notifications** | Real-time via Kafka → Email/Push |
| **Code Quality** | ESLint, Prettier, Husky, TypeScript strict mode |
| **Scalability** | Microservices + Docker architecture |

---

## 🧰 Development & Setup

### Prerequisites
- Node.js 18+
- MongoDB
- Redis
- Kafka
- Docker (for containerized run)

### Steps
```bash
# 1. Clone repo
git clone https://github.com/yourusername/fintech-banking-platform.git

# 2. Install dependencies
cd services/auth-service && npm install
cd ../wallet-service && npm install
# ...repeat for each service

# 3. Run each service
npm run dev
```

> Use `docker-compose up` to spin up all services (MongoDB, Redis, Kafka, and microservices) at once.

---

## 🧩 Key Learnings & Professional Practices

✅ **Microservice Separation:**  
Every service has its own database and runs independently — improves fault tolerance.  

✅ **Domain-Driven Design:**  
Each service represents a **bounded context** (Auth, Wallet, Transaction).  

✅ **Event-Driven Architecture:**  
Kafka enables asynchronous, reliable message passing — crucial for fintech reliability.  

✅ **Observability First:**  
Metrics and logging aren’t afterthoughts; they’re built-in.  

✅ **Security by Design:**  
Tokens, encryption, validation, and rate-limiting implemented from day one.  

✅ **Professional Folder Structure:**  
Mirrors how top fintechs and enterprise Node.js teams organize their backends.

---

## 📈 Future Improvements

- Add AWS (ECS, Lambda, SES) for deployment & security.
- Kubernetes orchestration for scalability.
- OpenAPI (Swagger) documentation.
- Automated CI/CD pipelines with GitHub Actions.
- Integration with external bank APIs.

---

## 👨‍💻 Author

**Oluwapelumi Olamilekan**  
Software Engineer | Mobile & Web | AI Enthusiast  
💼 [LinkedIn](https://linkedin.com/in/oluwapelumi-olamilekan)  
💻 [GitHub](https://github.com/Emmauel98)
