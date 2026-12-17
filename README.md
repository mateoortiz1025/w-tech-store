# W Tech Store

FullStack e-commerce checkout application built with **React + Redux Toolkit + Tailwind CSS** on the frontend and **NestJS + TypeScript** (Hexagonal Architecture & Railway Oriented Programming) on the backend, powered by **AWS Serverless** (`Lambda`, `API Gateway`, `DynamoDB`, `S3`, `CloudFront`).

---

## Project Structure

```text
w-tech-store/
├── backend/         # NestJS API (Hexagonal Architecture + ROP + Jest)
├── frontend/        # React SPA (Redux Toolkit + Tailwind CSS + Jest)
├── infra/           # AWS Infrastructure as Code (IaC)
├── docs/            # Architecture diagrams
├── docker-compose.yml
└── README.md
```

---

## Architecture (Hexagonal & Railway Oriented Programming)

The backend follows **Hexagonal Architecture (Ports & Adapters)** per feature module (`domain/`, `application/`, `infrastructure/`), combined with **Railway Oriented Programming (ROP)** (`Result<T, DomainError>`) for deterministic error handling across checkout use cases:

![Railway Oriented Programming - Checkout Flow](docs/rop-checkout-diagram.jpg)

---

## Data Model (DynamoDB)

All monetary amounts in our domain and database are stored as **integers in Colombian Pesos (COP)** (e.g. `389000`). The payment gateway adapter converts COP to cents (`* 100`) only when communicating with the external payment provider.

| Table | Partition Key | GSI | Main Attributes |
| --- | --- | --- | --- |
| `Products` | `id` | — | `name`, `description`, `price`, `stock`, `imageUrl`, `createdAt` |
| `Customers` | `id` | `EmailIndex` (`email`) | `fullName`, `email`, `phone`, `createdAt` |
| `Transactions` | `id` | — | `reference`, `productId`, `customerId`, `quantity`, `productAmount`, `baseFee`, `deliveryFee`, `totalAmount`, `currency`, `status`, `statusMessage`, `externalTransactionId`, `cardBrand`, `cardLastFour`, `createdAt`, `updatedAt` |
| `Deliveries` | `id` | `TransactionIndex` (`transactionId`) | `transactionId`, `customerId`, `productId`, `address`, `city`, `department`, `postalCode`, `status`, `createdAt` |

---

## Local Development

### 1. Start DynamoDB Local
```bash
docker compose up -d
```

### 2. Configure & Run Backend
```bash
cp backend/.env.example backend/.env
cd backend
npm install
npm run db:seed
npm run start:dev
```

### 3. Configure & Run Frontend
```bash
cp frontend/.env.example frontend/.env
cd frontend
npm install
npm run dev
```

### 4. Run Unit Tests & Coverage
```bash
cd backend && npm run test:cov
cd frontend && npm run test:cov
```

---

## API Documentation (Swagger)

* **Local Swagger UI:** `http://localhost:3000/api/docs`
* **Public Swagger UI (AWS):** _Pending deployment (Phase 3)_

### Backend Endpoints (`/api/v1`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/health` | API health check |
| `GET` | `/api/v1/products` | List all products and available stock |
| `GET` | `/api/v1/products/:id` | Get a single product by ID |
| `POST` | `/api/v1/customers` | Create a customer or reuse existing by email |
| `GET` | `/api/v1/customers/:id` | Get customer details by ID |
| `GET` | `/api/v1/deliveries/transaction/:transactionId` | Get delivery details and status by transaction ID |
| `GET` | `/api/v1/transactions/fees` | Get base fee and delivery fee configuration (COP) |
| `POST` | `/api/v1/transactions` | Create a `PENDING` transaction and delivery |
| `GET` | `/api/v1/transactions/:id` | Get transaction status and details |
| `POST` | `/api/v1/transactions/:id/pay` | Process card payment via gateway, assign delivery, update stock |

---

## Test Coverage (Jest)

* **Backend:** 22 test suites, 87 unit tests passing (**82.36%** statement coverage).
* **Frontend:** 10 test suites, 27 unit tests passing (**82.09%** statement coverage).

> Live AWS URLs and public Swagger UI URL will be added once deployed in Phase 3.
