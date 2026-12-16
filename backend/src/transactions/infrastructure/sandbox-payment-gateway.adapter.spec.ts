import { ConfigService } from '@nestjs/config';
import { createDomainError } from '../../shared/domain/domain-error';
import { fail, ok } from '../../shared/domain/result';
import { SandboxPaymentGatewayAdapter } from './sandbox-payment-gateway.adapter';

describe('SandboxPaymentGatewayAdapter', () => {
  const sampleInput = {
    reference: 'WTS-123',
    amountInCop: 402500,
    currency: 'COP' as const,
    customerEmail: 'mateo@example.com',
    card: {
      number: '4242424242424242',
      cvc: '123',
      expMonth: '12',
      expYear: '28',
      cardHolder: 'MATEO ORTIZ',
    },
    installments: 1,
  };

  let fetchSpy: jest.SpyInstance;
  let adapter: SandboxPaymentGatewayAdapter;

  beforeEach(() => {
    const configService = {
      get: jest.fn((key: string) => {
        const map: Record<string, string> = {
          PAYMENT_API_URL: 'https://sandbox.example.dev/v1',
          PAYMENT_PUBLIC_KEY: 'pub_test_123',
          PAYMENT_PRIVATE_KEY: 'prv_test_123',
          PAYMENT_INTEGRITY_KEY: 'int_test_123',
        };
        return map[key];
      }),
    } as unknown as ConfigService;

    adapter = new SandboxPaymentGatewayAdapter(configService);
    fetchSpy = jest.spyOn(globalThis, 'fetch');
  });

  afterEach(() => {
    fetchSpy.mockRestore();
  });

  it('returns EXTERNAL_SERVICE_ERROR when gateway credentials are missing', async () => {
    const emptyConfig = {
      get: jest.fn().mockReturnValue(undefined),
    } as unknown as ConfigService;
    const unconfigured = new SandboxPaymentGatewayAdapter(emptyConfig);

    const result = await unconfigured.processCardPayment(sampleInput);

    expect(result).toEqual(
      fail(
        createDomainError(
          'EXTERNAL_SERVICE_ERROR',
          'Payment gateway credentials are not configured',
        ),
      ),
    );
  });

  it('processes APPROVED card payment through acceptance, tokenization and transaction endpoints', async () => {
    fetchSpy
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: { presigned_acceptance: { acceptance_token: 'acc_123' } },
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { id: 'tok_123' } }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            id: 'ext_999',
            status: 'APPROVED',
            status_message: 'Transaction approved',
          },
        }),
      } as Response);

    const result = await adapter.processCardPayment(sampleInput);

    expect(result).toEqual(
      ok({
        status: 'APPROVED',
        externalTransactionId: 'ext_999',
        statusMessage: 'Transaction approved',
      }),
    );
    expect(fetchSpy).toHaveBeenCalledTimes(3);
  });

  it('returns PAYMENT_FAILED when card tokenization fails', async () => {
    fetchSpy
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: { presigned_acceptance: { acceptance_token: 'acc_123' } },
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: { reason: 'Invalid card' } }),
      } as Response);

    const result = await adapter.processCardPayment(sampleInput);

    expect(result).toEqual(
      fail(
        createDomainError('PAYMENT_FAILED', 'Unable to tokenize credit card'),
      ),
    );
  });

  it('polls transaction status when initial status is PENDING', async () => {
    fetchSpy
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: { presigned_acceptance: { acceptance_token: 'acc_123' } },
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { id: 'tok_123' } }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: { id: 'ext_999', status: 'PENDING', status_message: null },
        }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            id: 'ext_999',
            status: 'DECLINED',
            status_message: 'Card declined',
          },
        }),
      } as Response);

    const result = await adapter.processCardPayment(sampleInput);

    expect(result).toEqual(
      ok({
        status: 'DECLINED',
        externalTransactionId: 'ext_999',
        statusMessage: 'Card declined',
      }),
    );
    expect(fetchSpy).toHaveBeenCalledTimes(4);
  });
});
