import { Injectable } from '@nestjs/common';
import {
  createDomainError,
  type DomainError,
} from '../../shared/domain/domain-error';
import { fail, ok, type Result } from '../../shared/domain/result';
import { type Customer } from '../domain/customer.entity';
import { CustomerRepositoryPort } from '../domain/customer.repository.port';

@Injectable()
export class GetCustomerByIdUseCase {
  constructor(private readonly customerRepository: CustomerRepositoryPort) {}

  async execute(id: string): Promise<Result<Customer, DomainError>> {
    if (!id.trim()) {
      return fail(createDomainError('VALIDATION_ERROR', 'Customer ID is required'));
    }

    const customer = await this.customerRepository.findById(id);
    if (!customer) {
      return fail(createDomainError('NOT_FOUND', `Customer ${id} not found`));
    }

    return ok(customer);
  }
}
