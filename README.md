# W Tech Store

FullStack e-commerce checkout application built with **React + Redux Toolkit + Tailwind CSS** on the frontend and **NestJS + TypeScript** (Hexagonal Architecture & Railway Oriented Programming) on the backend, powered by **AWS Serverless** (`Lambda`, `API Gateway`, `DynamoDB`, `S3`, `CloudFront`).

---

## Project Structure

```text
w-tech-store/
├── backend/         # NestJS API (Hexagonal Architecture + ROP + Jest)
├── frontend/        # React SPA (Redux Toolkit + Tailwind CSS + Jest)
├── infra/           # AWS Infrastructure as Code (IaC)
├── docker-compose.yml
└── README.md
```

---

## Data Model (DynamoDB)

All monetary amounts in our domain and database are stored as **integers in Colombian Pesos (COP)** (e.g. `389000`). The payment gateway adapter converts COP to cents (`* 100`) only when communicating with the external payment provider.

| Table | Partition Key | GSI | Main Attributes |
| --- | --- | --- | --- |
| `Products` | `id` | — | `name`, `description`, `price`, `stock`, `imageUrl`, `createdAt` |
| `Customers` | `id` | `EmailIndex` (`email`) | `fullName`, `email`, `phone`, `createdAt` |
| `Transactions` | `id` | — | `reference`, `productId`, `customerId`, `quantity`, `productAmount`, `baseFee`, `deliveryFee`, `totalAmount`, `status`, `statusMessage`, `externalTransactionId`, `cardBrand`, `cardLastFour`, `createdAt`, `updatedAt` |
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

### 3. Run Unit Tests & Coverage
```bash
cd backend
npm run test:cov
```

---

## API Documentation (Swagger)

* **Local Swagger UI:** `http://localhost:3000/api/docs`
* **Public Swagger UI (AWS):** _Pending deployment (Phase 3)_

> Frontend setup, full endpoint specifications, Jest coverage reports (>80%), and live AWS URLs will be updated progressively as each module is completed.
