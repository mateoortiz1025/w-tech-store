import { createDomainError } from '../../shared/domain/domain-error';
import { fail, ok } from '../../shared/domain/result';
import { type Customer } from '../domain/customer.entity';
import { type CustomerRepositoryPort } from '../domain/customer.repository.port';
import { GetCustomerByIdUseCase } from './get-customer-by-id.use-case';

describe('GetCustomerByIdUseCase', () => {
  const sampleCustomer: Customer = {
    id: 'cust-1',
    fullName: 'Mateo Ortiz',
    email: 'mateo@example.com',
    phone: '3001234567',
    createdAt: '2026-12-16T00:00:00.000Z',
  };

  let repoMock: jest.Mocked<CustomerRepositoryPort>;
  let useCase: GetCustomerByIdUseCase;

  beforeEach(() => {
    repoMock = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      create: jest.fn(),
    };
    useCase = new GetCustomerByIdUseCase(repoMock);
  });

  it('returns customer when found', async () => {
    repoMock.findById.mockResolvedValue(sampleCustomer);

    const result = await useCase.execute('cust-1');

    expect(result).toEqual(ok(sampleCustomer));
  });

  it('returns VALIDATION_ERROR when id is blank', async () => {
    const result = await useCase.execute('  ');

    expect(result).toEqual(
      fail(createDomainError('VALIDATION_ERROR', 'Customer ID is required')),
    );
  });

  it('returns NOT_FOUND when customer does not exist', async () => {
    repoMock.findById.mockResolvedValue(null);

    const result = await useCase.execute('cust-missing');

    expect(result).toEqual(
      fail(createDomainError('NOT_FOUND', 'Customer cust-missing not found')),
    );
  });
});
