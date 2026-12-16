import { DynamoDBClient, type DynamoDBClientConfig } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DYNAMODB_DOCUMENT_CLIENT } from './dynamodb.tokens';

/**
 * Builds a DynamoDBDocumentClient for local Docker DynamoDB or AWS IAM Role in production.
 */
export function createDynamoDbDocumentClient(
  region: string,
  endpoint?: string,
): DynamoDBDocumentClient {
  const clientConfig: DynamoDBClientConfig = { region };

  if (endpoint) {
    clientConfig.endpoint = endpoint;
    clientConfig.credentials = {
      accessKeyId: 'local',
      secretAccessKey: 'local',
    };
  }

  const client = new DynamoDBClient(clientConfig);
  return DynamoDBDocumentClient.from(client, {
    marshallOptions: {
      removeUndefinedValues: true,
    },
  });
}

@Global()
@Module({
  providers: [
    {
      provide: DYNAMODB_DOCUMENT_CLIENT,
      inject: [ConfigService],
      useFactory: (configService: ConfigService): DynamoDBDocumentClient => {
        const region = configService.get<string>('AWS_REGION') ?? 'us-east-1';
        const endpoint = configService.get<string>('DYNAMODB_ENDPOINT');
        return createDynamoDbDocumentClient(region, endpoint);
      },
    },
  ],
  exports: [DYNAMODB_DOCUMENT_CLIENT],
})
export class DynamoDbModule {}
