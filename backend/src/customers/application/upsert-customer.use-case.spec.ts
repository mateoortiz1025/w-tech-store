import { ok } from '../../shared/domain/result';
import { type Customer } from '../domain/customer.entity';
import { type CustomerRepositoryPort } from '../domain/customer.repository.port';
import { UpsertCustomerUseCase } from './upsert-customer.use-case';

describe('UpsertCustomerUseCase', () => {
  const existingCustomer: Customer = {
    id: 'cust-1',
    fullName: 'Mateo Ortiz',
    email: 'mateo@example.com',
    phone: '3001234567',
    createdAt: '2026-12-16T00:00:00.000Z',
  };

  let repoMock: jest.Mocked<CustomerRepositoryPort>;
  let useCase: UpsertCustomerUseCase;

  beforeEach(() => {
    repoMock = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      create: jest.fn(),
    };
    useCase = new UpsertCustomerUseCase(repoMock);
  });

  it('returns existing customer when email already exists', async () => {
    repoMock.findByEmail.mockResolvedValue(existingCustomer);

    const result = await useCase.execute({
      fullName: 'Mateo Ortiz',
      email: ' MATEO@Example.com ',
      phone: '3001234567',
    });

    expect(result).toEqual(ok(existingCustomer));
    expect(repoMock.findByEmail).toHaveBeenCalledWith('mateo@example.com');
    expect(repoMock.create).not.toHaveBeenCalled();
  });

  it('creates a new customer when email does not exist', async () => {
    repoMock.findByEmail.mockResolvedValue(null);
    repoMock.create.mockImplementation(async (c) => c);

    const result = await useCase.execute({
      fullName: '  Laura Gomez ',
      email: 'Laura@Example.com',
      phone: ' 3109876543 ',
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.id).toMatch(/^cust-/);
      expect(result.value.fullName).toBe('Laura Gomez');
      expect(result.value.email).toBe('laura@example.com');
      expect(result.value.phone).toBe('3109876543');
    }
    expect(repoMock.create).toHaveBeenCalledTimes(1);
  });
});
