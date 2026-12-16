import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'node:crypto';
import {
  createDomainError,
  type DomainError,
} from '../../shared/domain/domain-error';
import { fail, ok, type Result } from '../../shared/domain/result';
import { normalizeCardNumber } from '../domain/card.utils';
import {
  type GatewayTransactionStatus,
  PaymentGatewayPort,
  type ProcessCardPaymentInput,
  type ProcessCardPaymentOutput,
} from '../domain/payment-gateway.port';

interface GatewayMerchantResponse {
  data?: {
    presigned_acceptance?: {
      acceptance_token?: string;
    };
  };
}

interface GatewayCardTokenResponse {
  data?: {
    id?: string;
  };
  error?: {
    reason?: string;
  };
}

interface GatewayTransactionResponse {
  data?: {
    id?: string;
    status?: string;
    status_message?: string | null;
  };
  error?: {
    reason?: string;
  };
}

@Injectable()
export class SandboxPaymentGatewayAdapter implements PaymentGatewayPort {
  private readonly apiUrl: string;
  private readonly publicKey: string;
  private readonly privateKey: string;
  private readonly integrityKey: string;
  private readonly pollMaxAttempts: number;
  private readonly pollIntervalMs: number;

  constructor(configService: ConfigService) {
    this.apiUrl = (configService.get<string>('PAYMENT_API_URL') ?? '').replace(
      /\/+$/,
      '',
    );
    this.publicKey = configService.get<string>('PAYMENT_PUBLIC_KEY') ?? '';
    this.privateKey = configService.get<string>('PAYMENT_PRIVATE_KEY') ?? '';
    this.integrityKey =
      configService.get<string>('PAYMENT_INTEGRITY_KEY') ?? '';
    this.pollMaxAttempts = Number(
      configService.get<string>('PAYMENT_POLL_MAX_ATTEMPTS') ?? 3,
    );
    this.pollIntervalMs = Number(
      configService.get<string>('PAYMENT_POLL_INTERVAL_MS') ?? 800,
    );
  }

  async processCardPayment(
    input: ProcessCardPaymentInput,
  ): Promise<Result<ProcessCardPaymentOutput, DomainError>> {
    if (
      !this.apiUrl ||
      !this.publicKey ||
      !this.privateKey ||
      !this.integrityKey
    ) {
      return fail(
        createDomainError(
          'EXTERNAL_SERVICE_ERROR',
          'Payment gateway credentials are not configured',
        ),
      );
    }

    try {
      const acceptanceToken = await this.fetchAcceptanceToken();
      if (!acceptanceToken) {
        return fail(
          createDomainError(
            'EXTERNAL_SERVICE_ERROR',
            'Unable to obtain payment acceptance token',
          ),
        );
      }

      const cardToken = await this.tokenizeCard(input);
      if (!cardToken) {
        return fail(
          createDomainError(
            'PAYMENT_FAILED',
            'Unable to tokenize credit card',
          ),
        );
      }

      const amountInCents = Math.round(input.amountInCop * 100);
      const signature = this.buildIntegritySignature(
        input.reference,
        amountInCents,
        input.currency,
      );

      const createResponse = await fetch(`${this.apiUrl}/transactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.privateKey}`,
        },
        body: JSON.stringify({
          acceptance_token: acceptanceToken,
          amount_in_cents: amountInCents,
          currency: input.currency,
          signature,
          customer_email: input.customerEmail,
          reference: input.reference,
          payment_method: {
            type: 'CARD',
            token: cardToken,
            installments: input.installments,
          },
        }),
      });

      const txPayload =
        (await createResponse.json()) as GatewayTransactionResponse;

      if (!createResponse.ok || !txPayload.data?.id) {
        return ok({
          status: 'ERROR',
          statusMessage:
            txPayload.error?.reason ?? 'Payment gateway rejected the request',
        });
      }

      const finalData = await this.resolveFinalStatus(
        txPayload.data.id,
        txPayload.data.status,
        txPayload.data.status_message,
      );

      return ok(finalData);
    } catch {
      return fail(
        createDomainError(
          'EXTERNAL_SERVICE_ERROR',
          'Payment gateway communication failed',
        ),
      );
    }
  }

  private buildIntegritySignature(
    reference: string,
    amountInCents: number,
    currency: string,
  ): string {
    const raw = `${reference}${amountInCents}${currency}${this.integrityKey}`;
    return createHash('sha256').update(raw).digest('hex');
  }

  private async fetchAcceptanceToken(): Promise<string | null> {
    const response = await fetch(
      `${this.apiUrl}/merchants/${encodeURIComponent(this.publicKey)}`,
    );
    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as GatewayMerchantResponse;
    return payload.data?.presigned_acceptance?.acceptance_token ?? null;
  }

  private async tokenizeCard(
    input: ProcessCardPaymentInput,
  ): Promise<string | null> {
    const response = await fetch(`${this.apiUrl}/tokens/cards`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.publicKey}`,
      },
      body: JSON.stringify({
        number: normalizeCardNumber(input.card.number),
        cvc: input.card.cvc.trim(),
        exp_month: input.card.expMonth.trim(),
        exp_year: input.card.expYear.trim(),
        card_holder: input.card.cardHolder.trim(),
      }),
    });

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as GatewayCardTokenResponse;
    return payload.data?.id ?? null;
  }

  private async resolveFinalStatus(
    externalId: string,
    initialStatus?: string,
    initialMessage?: string | null,
  ): Promise<ProcessCardPaymentOutput> {
    let currentStatus = initialStatus ?? 'PENDING';
    let currentMessage = initialMessage ?? null;

    for (
      let attempt = 0;
      attempt < this.pollMaxAttempts && currentStatus === 'PENDING';
      attempt++
    ) {
      await new Promise((resolve) => setTimeout(resolve, this.pollIntervalMs));
      const pollResponse = await fetch(
        `${this.apiUrl}/transactions/${encodeURIComponent(externalId)}`,
        {
          headers: {
            Authorization: `Bearer ${this.privateKey}`,
          },
        },
      );

      if (!pollResponse.ok) {
        break;
      }

      const pollPayload =
        (await pollResponse.json()) as GatewayTransactionResponse;
      currentStatus = pollPayload.data?.status ?? currentStatus;
      currentMessage = pollPayload.data?.status_message ?? currentMessage;
    }

    const normalizedStatus = this.mapGatewayStatus(currentStatus);

    const defaultMessage =
      normalizedStatus === 'APPROVED'
        ? 'Transaction approved'
        : normalizedStatus === 'DECLINED'
          ? 'Transaction declined'
          : 'Payment confirmation timed out';

    return {
      status: normalizedStatus,
      externalTransactionId: externalId,
      statusMessage: currentMessage ?? defaultMessage,
    };
  }

  private mapGatewayStatus(status: string): GatewayTransactionStatus {
    if (status === 'APPROVED') return 'APPROVED';
    if (status === 'DECLINED' || status === 'VOIDED') return 'DECLINED';
    return 'ERROR';
  }
}
