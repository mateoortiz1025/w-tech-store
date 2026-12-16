import { Injectable } from '@nestjs/common';
import { CustomerRepositoryPort } from '../../customers/domain/customer.repository.port';
import {
  DELIVERY_STATUS,
  type Delivery,
} from '../../deliveries/domain/delivery.entity';
import { DeliveryRepositoryPort } from '../../deliveries/domain/delivery.repository.port';
import { type Product } from '../../products/domain/product.entity';
import { ProductRepositoryPort } from '../../products/domain/product.repository.port';
import {
  createDomainError,
  type DomainError,
} from '../../shared/domain/domain-error';
import { fail, flatMapAsync, ok, type Result } from '../../shared/domain/result';
import {
  detectCardBrand,
  extractCardLastFour,
  isValidLuhn,
} from '../domain/card.utils';
import {
  type CardPaymentDetails,
  PaymentGatewayPort,
} from '../domain/payment-gateway.port';
import {
  TRANSACTION_STATUS,
  type Transaction,
} from '../domain/transaction.entity';
import { TransactionRepositoryPort } from '../domain/transaction.repository.port';

export interface PayTransactionInput {
  readonly transactionId: string;
  readonly card: CardPaymentDetails;
  readonly installments: number;
}

export interface PayTransactionOutput {
  readonly transaction: Transaction;
  readonly delivery: Delivery | null;
  readonly product: Product;
}

@Injectable()
export class PayTransactionUseCase {
  constructor(
    private readonly transactionRepository: TransactionRepositoryPort,
    private readonly customerRepository: CustomerRepositoryPort,
    private readonly productRepository: ProductRepositoryPort,
    private readonly deliveryRepository: DeliveryRepositoryPort,
    private readonly paymentGateway: PaymentGatewayPort,
  ) {}

  async execute(
    input: PayTransactionInput,
  ): Promise<Result<PayTransactionOutput, DomainError>> {
    if (!isValidLuhn(input.card.number)) {
      return fail(
        createDomainError('VALIDATION_ERROR', 'Invalid credit card number'),
      );
    }

    const transaction = await this.transactionRepository.findById(
      input.transactionId,
    );
    if (!transaction) {
      return fail(
        createDomainError(
          'NOT_FOUND',
          `Transaction ${input.transactionId} not found`,
        ),
      );
    }

    if (transaction.status !== TRANSACTION_STATUS.PENDING) {
      return fail(
        createDomainError(
          'CONFLICT',
          `Transaction ${input.transactionId} is already ${transaction.status}`,
        ),
      );
    }

    const [customer, product, delivery] = await Promise.all([
      this.customerRepository.findById(transaction.customerId),
      this.productRepository.findById(transaction.productId),
      this.deliveryRepository.findByTransactionId(transaction.id),
    ]);

    if (!customer) {
      return fail(
        createDomainError(
          'NOT_FOUND',
          `Customer ${transaction.customerId} not found`,
        ),
      );
    }

    if (!product) {
      return fail(
        createDomainError(
          'NOT_FOUND',
          `Product ${transaction.productId} not found`,
        ),
      );
    }

    if (product.stock < transaction.quantity) {
      return fail(
        createDomainError('CONFLICT', 'Insufficient stock available'),
      );
    }

    const gatewayResult = await this.paymentGateway.processCardPayment({
      reference: transaction.reference,
      amountInCop: transaction.totalAmount,
      currency: transaction.currency,
      customerEmail: customer.email,
      card: input.card,
      installments: input.installments,
    });

    const cardBrand = detectCardBrand(input.card.number);
    const cardLastFour = extractCardLastFour(input.card.number);

    return flatMapAsync(gatewayResult, async (payment) => {
      const updatedTxResult =
        await this.transactionRepository.updatePaymentResult({
          id: transaction.id,
          status: payment.status,
          statusMessage: payment.statusMessage,
          externalTransactionId: payment.externalTransactionId,
          cardBrand,
          cardLastFour,
          updatedAt: new Date().toISOString(),
        });

      return flatMapAsync(updatedTxResult, async (updatedTx) => {
        if (payment.status !== TRANSACTION_STATUS.APPROVED) {
          return ok({
            transaction: updatedTx,
            delivery,
            product,
          });
        }

        const stockResult = await this.productRepository.decrementStock(
          product.id,
          transaction.quantity,
        );

        return flatMapAsync(stockResult, async (updatedProduct) => {
          let updatedDelivery = delivery;
          if (delivery) {
            const deliveryResult = await this.deliveryRepository.updateStatus(
              delivery.id,
              DELIVERY_STATUS.ASSIGNED,
            );
            if (deliveryResult.ok) {
              updatedDelivery = deliveryResult.value;
            }
          }

          return ok({
            transaction: updatedTx,
            delivery: updatedDelivery,
            product: updatedProduct,
          });
        });
      });
    });
  }
}
