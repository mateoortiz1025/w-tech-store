import {
  CreateTableCommand,
  type CreateTableCommandInput,
  DynamoDBClient,
  ListTablesCommand,
} from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';

try {
  process.loadEnvFile();
} catch {
  // .env is optional if variables are provided by the environment
}

const isAwsTarget = process.env.SEED_TARGET === 'aws';
const region = process.env.AWS_REGION ?? 'us-east-1';
const endpoint = isAwsTarget
  ? undefined
  : (process.env.DYNAMODB_ENDPOINT ?? 'http://localhost:8000');

const productsTable =
  process.env.DYNAMODB_PRODUCTS_TABLE ?? 'w-tech-store-products';
const customersTable =
  process.env.DYNAMODB_CUSTOMERS_TABLE ?? 'w-tech-store-customers';
const transactionsTable =
  process.env.DYNAMODB_TRANSACTIONS_TABLE ?? 'w-tech-store-transactions';
const deliveriesTable =
  process.env.DYNAMODB_DELIVERIES_TABLE ?? 'w-tech-store-deliveries';

const TABLES: CreateTableCommandInput[] = [
  {
    TableName: productsTable,
    KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
    AttributeDefinitions: [{ AttributeName: 'id', AttributeType: 'S' }],
    ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 },
  },
  {
    TableName: customersTable,
    KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
    AttributeDefinitions: [
      { AttributeName: 'id', AttributeType: 'S' },
      { AttributeName: 'email', AttributeType: 'S' },
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'EmailIndex',
        KeySchema: [{ AttributeName: 'email', KeyType: 'HASH' }],
        Projection: { ProjectionType: 'ALL' },
        ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 },
      },
    ],
    ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 },
  },
  {
    TableName: transactionsTable,
    KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
    AttributeDefinitions: [{ AttributeName: 'id', AttributeType: 'S' }],
    ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 },
  },
  {
    TableName: deliveriesTable,
    KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
    AttributeDefinitions: [
      { AttributeName: 'id', AttributeType: 'S' },
      { AttributeName: 'transactionId', AttributeType: 'S' },
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'TransactionIndex',
        KeySchema: [{ AttributeName: 'transactionId', KeyType: 'HASH' }],
        Projection: { ProjectionType: 'ALL' },
        ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 },
      },
    ],
    ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 },
  },
];

const SEED_PRODUCTS = [
  {
    id: 'prod-keyboard-01',
    name: 'Teclado Mecánico Inalámbrico Keychron K2 Pro',
    description:
      'Teclado mecánico compacto 75% con switches táctiles intercambiables, retroiluminación y marco de aluminio.',
    price: 389000,
    stock: 12,
    imageUrl: '/images/products/keyboard.svg',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-mouse-02',
    name: 'Mouse Ergonómico Logitech MX Master 3S',
    description:
      'Mouse inalámbrico de alta precisión con sensor óptico de 8000 DPI, clics silenciosos y rueda MagSpeed.',
    price: 429000,
    stock: 8,
    imageUrl: '/images/products/mouse.svg',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-headphones-03',
    name: 'Audífonos Sony WH-1000XM5 Studio',
    description:
      'Audífonos inalámbricos con cancelación de ruido líder en la industria y batería de hasta 30 horas.',
    price: 1290000,
    stock: 5,
    imageUrl: '/images/products/headphones.svg',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prod-hub-04',
    name: 'Hub USB-C 7 en 1 Anker',
    description:
      'Adaptador compacto de aluminio con salida HDMI 4K, carga rápida Power Delivery 100W y lector de tarjetas SD.',
    price: 185000,
    stock: 15,
    imageUrl: '/images/products/usb-hub.svg',
    createdAt: new Date().toISOString(),
  },
];

async function seed(): Promise<void> {
  const client = isAwsTarget
    ? new DynamoDBClient({ region })
    : new DynamoDBClient({
        region,
        endpoint,
        credentials: { accessKeyId: 'local', secretAccessKey: 'local' },
      });
  const docClient = DynamoDBDocumentClient.from(client);

  if (!isAwsTarget) {
    const existing = await client.send(new ListTablesCommand({}));
    const existingSet = new Set(existing.TableNames ?? []);

    for (const table of TABLES) {
      if (!existingSet.has(table.TableName!)) {
        await client.send(new CreateTableCommand(table));
        console.log(`Created table: ${table.TableName}`);
      } else {
        console.log(`Table already exists: ${table.TableName}`);
      }
    }
  }

  for (const product of SEED_PRODUCTS) {
    try {
      await docClient.send(
        new PutCommand({
          TableName: productsTable,
          Item: product,
          ConditionExpression: 'attribute_not_exists(id)',
        }),
      );
      console.log(`Seeded product: ${product.name}`);
    } catch {
      console.log(`Product already exists: ${product.id}`);
    }
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
