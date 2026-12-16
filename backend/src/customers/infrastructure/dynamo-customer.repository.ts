import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { type Customer } from '../domain/customer.entity';
import { type CustomerRepositoryPort } from '../domain/customer.repository.port';

@Injectable()
export class DynamoCustomerRepository implements CustomerRepositoryPort {
  private readonly tableName: string;

  constructor(
    private readonly docClient: DynamoDBDocumentClient,
    configService: ConfigService,
  ) {
    this.tableName =
      configService.get<string>('DYNAMODB_CUSTOMERS_TABLE') ??
      'w-tech-store-customers';
  }

  async findById(id: string): Promise<Customer | null> {
    const response = await this.docClient.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { id },
      }),
    );
    return (response.Item as Customer | undefined) ?? null;
  }

  async findByEmail(email: string): Promise<Customer | null> {
    const response = await this.docClient.send(
      new QueryCommand({
        TableName: this.tableName,
        IndexName: 'EmailIndex',
        KeyConditionExpression: 'email = :email',
        ExpressionAttributeValues: {
          ':email': email,
        },
        Limit: 1,
      }),
    );
    const items = response.Items as Customer[] | undefined;
    return items?.[0] ?? null;
  }

  async create(customer: Customer): Promise<Customer> {
    await this.docClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: customer,
      }),
    );
    return customer;
  }
}
