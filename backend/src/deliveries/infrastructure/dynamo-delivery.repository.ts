import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  PutCommand,
  QueryCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  createDomainError,
  type DomainError,
} from '../../shared/domain/domain-error';
import { fail, ok, type Result } from '../../shared/domain/result';
import { type Delivery, type DeliveryStatus } from '../domain/delivery.entity';
import { type DeliveryRepositoryPort } from '../domain/delivery.repository.port';

@Injectable()
export class DynamoDeliveryRepository implements DeliveryRepositoryPort {
  private readonly tableName: string;

  constructor(
    private readonly docClient: DynamoDBDocumentClient,
    configService: ConfigService,
  ) {
    this.tableName =
      configService.get<string>('DYNAMODB_DELIVERIES_TABLE') ??
      'w-tech-store-deliveries';
  }

  async create(delivery: Delivery): Promise<Delivery> {
    await this.docClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: delivery,
      }),
    );
    return delivery;
  }

  async findByTransactionId(transactionId: string): Promise<Delivery | null> {
    const response = await this.docClient.send(
      new QueryCommand({
        TableName: this.tableName,
        IndexName: 'TransactionIndex',
        KeyConditionExpression: 'transactionId = :transactionId',
        ExpressionAttributeValues: {
          ':transactionId': transactionId,
        },
        Limit: 1,
      }),
    );
    const items = response.Items as Delivery[] | undefined;
    return items?.[0] ?? null;
  }

  async updateStatus(
    id: string,
    status: DeliveryStatus,
  ): Promise<Result<Delivery, DomainError>> {
    try {
      const response = await this.docClient.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: { id },
          UpdateExpression: 'SET #status = :status',
          ConditionExpression: 'attribute_exists(id)',
          ExpressionAttributeNames: {
            '#status': 'status',
          },
          ExpressionAttributeValues: {
            ':status': status,
          },
          ReturnValues: 'ALL_NEW',
        }),
      );

      return ok(response.Attributes as Delivery);
    } catch (error) {
      if (error instanceof ConditionalCheckFailedException) {
        return fail(createDomainError('NOT_FOUND', `Delivery ${id} not found`));
      }
      throw error;
    }
  }
}
