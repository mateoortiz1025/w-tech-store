import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { UpsertCustomerUseCase } from '../../customers/application/upsert-customer.use-case';
import {
  DELIVERY_STATUS,
  type Delivery,
} from '../../deliveries/domain/delivery.entity';
import { DeliveryRepositoryPort } from '../../deliveries/domain/delivery.repository.port';
import { ProductRepositoryPort } from '../../products/domain/product.repository.port';
import {
  createDomainError,
  type DomainError,
} from '../../shared/domain/domain-error';
import { fail, flatMapAsync, ok, type Result } from '../../shared/domain/result';
import {
  TRANSACTION_STATUS,
  type Transaction,
} from '../domain/transaction.entity';
import { TransactionRepositoryPort } from '../domain/transaction.repository.port';

export interface CreateTransactionInput {
  readonly productId: string;
  readonly quantity: number;
  readonly customer: {
    readonly fullName: string;
    readonly email: string;
    readonly phone: string;
  };
  readonly delivery: {
    readonly address: string;
    readonly city: string;
    readonly department: string;
    readonly postalCode?: string;
  };
}

export interface CreateTransactionOutput {
  readonly transaction: Transaction;
  readonly delivery: Delivery;
}

@Injectable()
export class CreateTransactionUseCase {
  private readonly baseFee: number;
  private readonly deliveryFee: number;

  constructor(
    private readonly productRepository: ProductRepositoryPort,
    private readonly upsertCustomerUseCase: UpsertCustomerUseCase,
    private readonly transactionRepository: TransactionRepositoryPort,
    private readonly deliveryRepository: DeliveryRepositoryPort,
    configService: ConfigService,
  ) {
    this.baseFee = Number(configService.get<string>('BASE_FEE') ?? 3500);
    this.deliveryFee = Number(
      configService.get<string>('DELIVERY_FEE') ?? 10000,
    );
  }

  getFees(): { baseFee: number; deliveryFee: number; currency: 'COP' } {
    return {
      baseFee: this.baseFee,
      deliveryFee: this.deliveryFee,
      currency: 'COP',
    };
  }

  async execute(
    input: CreateTransactionInput,
  ): Promise<Result<CreateTransactionOutput, DomainError>> {
    if (input.quantity < 1) {
      return fail(
        createDomainError('VALIDATION_ERROR', 'Quantity must be at least 1'),
      );
    }

    const product = await this.productRepository.findById(input.productId);
    if (!product) {
      return fail(
        createDomainError('NOT_FOUND', `Product ${input.productId} not found`),
      );
    }

    if (product.stock < input.quantity) {
      return fail(
        createDomainError('CONFLICT', 'Insufficient stock available'),
      );
    }

    const customerResult = await this.upsertCustomerUseCase.execute(
      input.customer,
    );

    return flatMapAsync(customerResult, async (customer) => {
      const now = new Date().toISOString();
      const transactionId = `tx-${randomUUID()}`;
      const productAmount = product.price * input.quantity;
      const totalAmount = productAmount + this.baseFee + this.deliveryFee;

      const transaction: Transaction = {
        id: transactionId,
        reference: `WTS-${Date.now()}-${randomUUID().slice(0, 8).toUpperCase()}`,
        productId: product.id,
        customerId: customer.id,
        quantity: input.quantity,
        productAmount,
        baseFee: this.baseFee,
        deliveryFee: this.deliveryFee,
        totalAmount,
        currency: 'COP',
        status: TRANSACTION_STATUS.PENDING,
        createdAt: now,
        updatedAt: now,
      };

      const delivery: Delivery = {
        id: `deliv-${randomUUID()}`,
        transactionId,
        customerId: customer.id,
        productId: product.id,
        address: input.delivery.address.trim(),
        city: input.delivery.city.trim(),
        department: input.delivery.department.trim(),
        postalCode: input.delivery.postalCode?.trim(),
        status: DELIVERY_STATUS.PENDING,
        createdAt: now,
      };

      const [savedTransaction, savedDelivery] = await Promise.all([
        this.transactionRepository.create(transaction),
        this.deliveryRepository.create(delivery),
      ]);

      return ok({
        transaction: savedTransaction,
        delivery: savedDelivery,
      });
    });
  }
}
