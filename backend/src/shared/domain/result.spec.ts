import { createDomainError } from './domain-error';
import { fail, flatMap, flatMapAsync, map, match, ok } from './result';

describe('ROP Result', () => {
  it('creates an ok result', () => {
    const result = ok(42);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toBe(42);
    }
  });

  it('creates a fail result', () => {
    const error = createDomainError('NOT_FOUND', 'Product not found');
    const result = fail(error);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toEqual(error);
    }
  });

  describe('map', () => {
    it('transforms value when on success track', () => {
      const result = map(ok(10), (n) => n * 2);

      expect(result).toEqual(ok(20));
    });

    it('bypasses transformation when on failure track', () => {
      const error = createDomainError('VALIDATION_ERROR', 'Invalid amount');
      const fn = jest.fn((n: number) => n * 2);

      const result = map(fail(error), fn);

      expect(result).toEqual(fail(error));
      expect(fn).not.toHaveBeenCalled();
    });
  });

  describe('flatMap', () => {
    it('chains next Result when on success track', () => {
      const result = flatMap(ok(5), (n) =>
        n > 0 ? ok(n + 1) : fail(createDomainError('VALIDATION_ERROR', 'Must be positive')),
      );

      expect(result).toEqual(ok(6));
    });

    it('short-circuits when already on failure track', () => {
      const error = createDomainError('CONFLICT', 'Insufficient stock');
      const fn = jest.fn((n: number) => ok(n + 1));

      const result = flatMap(fail(error), fn);

      expect(result).toEqual(fail(error));
      expect(fn).not.toHaveBeenCalled();
    });
  });

  describe('flatMapAsync', () => {
    it('chains async Result when on success track', async () => {
      const result = await flatMapAsync(ok('prod-1'), async (id) =>
        Promise.resolve(ok({ id, stock: 3 })),
      );

      expect(result).toEqual(ok({ id: 'prod-1', stock: 3 }));
    });

    it('short-circuits async step when on failure track', async () => {
      const error = createDomainError('NOT_FOUND', 'Missing');
      const fn = jest.fn(async () => Promise.resolve(ok('never')));

      const result = await flatMapAsync(fail(error), fn);

      expect(result).toEqual(fail(error));
      expect(fn).not.toHaveBeenCalled();
    });
  });

  describe('match', () => {
    it('calls onOk for success result', () => {
      const output = match(ok('approved'), {
        onOk: (val) => `status:${val}`,
        onErr: (err) => `error:${err}`,
      });

      expect(output).toBe('status:approved');
    });

    it('calls onErr for failure result', () => {
      const error = createDomainError('PAYMENT_FAILED', 'Declined');
      const output = match(fail(error), {
        onOk: (val) => `status:${val}`,
        onErr: (err) => `error:${err.message}`,
      });

      expect(output).toBe('error:Declined');
    });
  });
});
