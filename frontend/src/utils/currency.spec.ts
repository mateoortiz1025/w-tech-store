import { formatCop } from './currency';

describe('formatCop', () => {
  it('formats Colombian pesos without decimals', () => {
    const formatted = formatCop(389000);
    expect(formatted).toContain('389.000');
  });
});
