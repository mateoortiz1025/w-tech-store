import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { createDynamoDbDocumentClient } from './dynamodb.module';

describe('createDynamoDbDocumentClient', () => {
  it('creates a client configured for local DynamoDB when endpoint is provided', async () => {
    const docClient = createDynamoDbDocumentClient(
      'us-east-1',
      'http://localhost:8000',
    );

    expect(docClient).toBeInstanceOf(DynamoDBDocumentClient);
    const resolvedEndpoint = await docClient.config.endpoint?.();
    expect(resolvedEndpoint?.hostname).toBe('localhost');
    expect(resolvedEndpoint?.port).toBe(8000);
  });

  it('creates a client without custom endpoint for AWS production', () => {
    const docClient = createDynamoDbDocumentClient('us-east-1');

    expect(docClient).toBeInstanceOf(DynamoDBDocumentClient);
    expect(docClient.config.endpoint).toBeUndefined();
  });
});
