import serverlessExpress from '@codegenie/serverless-express';
import { NestFactory } from '@nestjs/core';
import { type Context } from 'aws-lambda';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

type AsyncLambdaHandler = (event: unknown, context: Context) => Promise<unknown>;

let cachedServer: AsyncLambdaHandler;

async function bootstrapServer(): Promise<AsyncLambdaHandler> {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  await app.init();

  const expressApp = app.getHttpAdapter().getInstance();
  return serverlessExpress({ app: expressApp }) as unknown as AsyncLambdaHandler;
}

export const handler = async (
  event: unknown,
  context: Context,
): Promise<unknown> => {
  cachedServer ??= await bootstrapServer();
  return cachedServer(event, context);
};
