import { fireEvent, render, screen } from '@testing-library/react';
import { type Delivery, type Transaction } from '../../types/checkout.types';
import { PaymentResultModal } from './PaymentResultModal';

describe('PaymentResultModal', () => {
  const baseTransaction: Transaction = {
    id: 'tx-1',
    reference: 'WTS-12345',
    productId: 'prod-1',
    customerId: 'cust-1',
    quantity: 1,
    productAmount: 389000,
    baseFee: 3500,
    deliveryFee: 10000,
    totalAmount: 402500,
    currency: 'COP',
    status: 'APPROVED',
    statusMessage: 'Transaction approved',
    cardBrand: 'VISA',
    cardLastFour: '4242',
    createdAt: '2026-12-16T00:00:00.000Z',
    updatedAt: '2026-12-16T00:00:00.000Z',
  };

  const sampleDelivery: Delivery = {
    id: 'deliv-1',
    transactionId: 'tx-1',
    customerId: 'cust-1',
    productId: 'prod-1',
    address: 'Calle 100 # 15-20',
    city: 'Bogotá',
    department: 'Cundinamarca',
    status: 'ASSIGNED',
    createdAt: '2026-12-16T00:00:00.000Z',
  };

  it('renders APPROVED state with delivery assignment and returns to store', () => {
    const onBackToStore = jest.fn();
    render(
      <PaymentResultModal
        transaction={baseTransaction}
        delivery={sampleDelivery}
        onBackToStore={onBackToStore}
      />,
    );

    expect(screen.getByText('¡Pago Aprobado!')).toBeInTheDocument();
    expect(screen.getByText('WTS-12345')).toBeInTheDocument();
    expect(screen.getByText(/Envío asignado \(ASSIGNED\)/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Volver a la tienda/i }));
    expect(onBackToStore).toHaveBeenCalledTimes(1);
  });

  it('renders DECLINED state without delivery assignment', () => {
    render(
      <PaymentResultModal
        transaction={{
          ...baseTransaction,
          status: 'DECLINED',
          statusMessage: 'Insufficient funds',
        }}
        delivery={null}
        onBackToStore={jest.fn()}
      />,
    );

    expect(screen.getByText('Pago No Aprobado')).toBeInTheDocument();
    expect(screen.getByText('Insufficient funds')).toBeInTheDocument();
    expect(screen.queryByText(/Envío asignado/)).not.toBeInTheDocument();
  });
});
