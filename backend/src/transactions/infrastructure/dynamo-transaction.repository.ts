import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  createDomainError,
  type DomainError,
} from '../../shared/domain/domain-error';
import { fail, ok, type Result } from '../../shared/domain/result';
import {
  TRANSACTION_STATUS,
  type Transaction,
} from '../domain/transaction.entity';
import {
  type TransactionRepositoryPort,
  type UpdateTransactionPaymentInput,
} from '../domain/transaction.repository.port';

@Injectable()
export class DynamoTransactionRepository implements TransactionRepositoryPort {
  private readonly tableName: string;

  constructor(
    private readonly docClient: DynamoDBDocumentClient,
    configService: ConfigService,
  ) {
    this.tableName =
      configService.get<string>('DYNAMODB_TRANSACTIONS_TABLE') ??
      'w-tech-store-transactions';
  }

  async create(transaction: Transaction): Promise<Transaction> {
    await this.docClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: transaction,
      }),
    );
    return transaction;
  }

  async findById(id: string): Promise<Transaction | null> {
    const response = await this.docClient.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { id },
      }),
    );
    return (response.Item as Transaction | undefined) ?? null;
  }

  async updatePaymentResult(
    input: UpdateTransactionPaymentInput,
  ): Promise<Result<Transaction, DomainError>> {
    const setExpressions = ['#status = :status', 'updatedAt = :updatedAt'];
    const expressionNames: Record<string, string> = { '#status': 'status' };
    const expressionValues: Record<string, unknown> = {
      ':status': input.status,
      ':updatedAt': input.updatedAt,
      ':pending': TRANSACTION_STATUS.PENDING,
    };

    if (input.statusMessage !== undefined) {
      setExpressions.push('statusMessage = :statusMessage');
      expressionValues[':statusMessage'] = input.statusMessage;
    }
    if (input.externalTransactionId !== undefined) {
      setExpressions.push('externalTransactionId = :externalTransactionId');
      expressionValues[':externalTransactionId'] = input.externalTransactionId;
    }
    if (input.cardBrand !== undefined) {
      setExpressions.push('cardBrand = :cardBrand');
      expressionValues[':cardBrand'] = input.cardBrand;
    }
    if (input.cardLastFour !== undefined) {
      setExpressions.push('cardLastFour = :cardLastFour');
      expressionValues[':cardLastFour'] = input.cardLastFour;
    }

    try {
      const response = await this.docClient.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: { id: input.id },
          UpdateExpression: `SET ${setExpressions.join(', ')}`,
          ConditionExpression: 'attribute_exists(id) AND #status = :pending',
          ExpressionAttributeNames: expressionNames,
          ExpressionAttributeValues: expressionValues,
          ReturnValues: 'ALL_NEW',
        }),
      );

      return ok(response.Attributes as Transaction);
    } catch (error) {
      if (error instanceof ConditionalCheckFailedException) {
        return fail(
          createDomainError(
            'CONFLICT',
            `Transaction ${input.id} not found or already processed`,
          ),
        );
      }
      throw error;
    }
  }
}
