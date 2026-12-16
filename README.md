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

All monetary amounts are stored as **integers in cents** (`amount_in_cents`) to avoid floating-point precision issues.

| Table | Partition Key | GSI | Main Attributes |
| --- | --- | --- | --- |
| `Products` | `id` | — | `name`, `description`, `price`, `stock`, `imageUrl`, `createdAt` |
| `Customers` | `id` | `EmailIndex` (`email`) | `fullName`, `email`, `phone`, `createdAt` |
| `Transactions` | `id` | — | `reference`, `productId`, `customerId`, `quantity`, `productAmount`, `baseFee`, `deliveryFee`, `totalAmount`, `status`, `statusMessage`, `externalTransactionId`, `cardBrand`, `cardLastFour`, `createdAt`, `updatedAt` |
| `Deliveries` | `id` | `TransactionIndex` (`transactionId`) | `transactionId`, `customerId`, `productId`, `address`, `city`, `department`, `postalCode`, `status`, `createdAt` |

---

## Local Development

> Documentation, API endpoints (Swagger / Postman), test coverage reports, and live AWS URLs will be updated progressively as each module is completed.
