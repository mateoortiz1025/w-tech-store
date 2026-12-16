import { type Customer } from './customer.entity';

export abstract class CustomerRepositoryPort {
  abstract findById(id: string): Promise<Customer | null>;
  abstract findByEmail(email: string): Promise<Customer | null>;
  abstract create(customer: Customer): Promise<Customer>;
}
