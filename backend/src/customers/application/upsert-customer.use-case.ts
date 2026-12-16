import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { type DomainError } from '../../shared/domain/domain-error';
import { ok, type Result } from '../../shared/domain/result';
import { type Customer } from '../domain/customer.entity';
import { CustomerRepositoryPort } from '../domain/customer.repository.port';

export interface UpsertCustomerInput {
  readonly fullName: string;
  readonly email: string;
  readonly phone: string;
}

@Injectable()
export class UpsertCustomerUseCase {
  constructor(private readonly customerRepository: CustomerRepositoryPort) {}

  async execute(
    input: UpsertCustomerInput,
  ): Promise<Result<Customer, DomainError>> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const existing = await this.customerRepository.findByEmail(normalizedEmail);

    if (existing) {
      return ok(existing);
    }

    const customer: Customer = {
      id: `cust-${randomUUID()}`,
      fullName: input.fullName.trim(),
      email: normalizedEmail,
      phone: input.phone.trim(),
      createdAt: new Date().toISOString(),
    };

    const created = await this.customerRepository.create(customer);
    return ok(created);
  }
}
