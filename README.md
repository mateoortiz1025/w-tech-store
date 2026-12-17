# W Tech Store

FullStack e-commerce checkout application built with **React + Redux Toolkit + Tailwind CSS** on the frontend and **NestJS + TypeScript** (Hexagonal Architecture & Railway Oriented Programming) on the backend, deployed **100% Serverless on AWS** (`Lambda`, `API Gateway`, `DynamoDB`, `S3`, `CloudFront`).

---

## Live Production Deployment (AWS)

| Service | Public URL | Details |
| --- | --- | --- |
| **Frontend SPA** | https://d6fwgogcd1n63.cloudfront.net | React + Redux Toolkit hosted on private S3 behind CloudFront OAC (HTTPS) |
| **Backend API** | https://cr5xi6t51m.execute-api.us-east-1.amazonaws.com/api/v1 | NestJS bundled for AWS Lambda (`nodejs24.x`) behind API Gateway HTTP API |
| **Swagger UI** | https://cr5xi6t51m.execute-api.us-east-1.amazonaws.com/api/docs | Interactive OpenAPI documentation |

### Deploy to AWS (SAM + S3 + CloudFront)

1. **Build and deploy backend + DynamoDB + S3 + CloudFront stack:**
```bash
sam build --template-file infra/template.yaml
sam deploy \
  --stack-name w-tech-store-prod \
  --region us-east-1 \
  --capabilities CAPABILITY_IAM \
  --resolve-s3 \
  --parameter-overrides \
    StageName=prod \
    PaymentApiUrl="<GATEWAY_URL>" \
    PaymentPublicKey="<PUBLIC_KEY>" \
    PaymentPrivateKey="<PRIVATE_KEY>" \
    PaymentIntegrityKey="<INTEGRITY_KEY>"
```

2. **Seed production catalog (`Products` table):**
```bash
cd backend
SEED_TARGET=aws AWS_REGION=us-east-1 DYNAMODB_PRODUCTS_TABLE=w-tech-store-prod-products npm run db:seed
```

3. **Build and publish frontend to S3 + invalidate CloudFront cache:**
```bash
cd frontend
VITE_API_BASE_URL=https://cr5xi6t51m.execute-api.us-east-1.amazonaws.com/api/v1 npm run build
aws s3 sync dist s3://<FRONTEND_BUCKET_NAME> --delete --region us-east-1
aws cloudfront create-invalidation --distribution-id <CLOUDFRONT_DISTRIBUTION_ID> --paths "/*"
```

---

## Project Structure

```text
w-tech-store/
├── backend/         # NestJS API (Hexagonal Architecture + ROP + Lambda + Jest)
├── frontend/        # React SPA (Redux Toolkit + Tailwind CSS + Jest)
├── infra/           # AWS SAM Infrastructure as Code (template.yaml)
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

* **Public Swagger UI (AWS):** https://cr5xi6t51m.execute-api.us-east-1.amazonaws.com/api/docs
* **Local Swagger UI:** `http://localhost:3000/api/docs`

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
* **Frontend:** 10 test suites, 28 unit tests passing (**82.09%** statement coverage).

---

<p align="center">
  Desarrollado con ❤️ por <strong>Mateo Ortiz</strong>
</p>
