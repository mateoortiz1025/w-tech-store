import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  ScanCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  createDomainError,
  type DomainError,
} from '../../shared/domain/domain-error';
import { fail, ok, type Result } from '../../shared/domain/result';
import { type Product } from '../domain/product.entity';
import { type ProductRepositoryPort } from '../domain/product.repository.port';

@Injectable()
export class DynamoProductRepository implements ProductRepositoryPort {
  private readonly tableName: string;

  constructor(
    private readonly docClient: DynamoDBDocumentClient,
    configService: ConfigService,
  ) {
    this.tableName =
      configService.get<string>('DYNAMODB_PRODUCTS_TABLE') ??
      'w-tech-store-products';
  }

  async findAll(): Promise<Product[]> {
    const response = await this.docClient.send(
      new ScanCommand({ TableName: this.tableName }),
    );
    return (response.Items as Product[] | undefined) ?? [];
  }

  async findById(id: string): Promise<Product | null> {
    const response = await this.docClient.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { id },
      }),
    );
    return (response.Item as Product | undefined) ?? null;
  }

  async decrementStock(
    id: string,
    quantity: number,
  ): Promise<Result<Product, DomainError>> {
    try {
      const response = await this.docClient.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: { id },
          UpdateExpression: 'SET stock = stock - :qty',
          ConditionExpression: 'attribute_exists(id) AND stock >= :qty',
          ExpressionAttributeValues: {
            ':qty': quantity,
          },
          ReturnValues: 'ALL_NEW',
        }),
      );

      return ok(response.Attributes as Product);
    } catch (error) {
      if (error instanceof ConditionalCheckFailedException) {
        return fail(
          createDomainError(
            'CONFLICT',
            'Insufficient stock or product not found',
          ),
        );
      }
      throw error;
    }
  }
}
