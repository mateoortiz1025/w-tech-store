import { fireEvent, render, screen } from '@testing-library/react';
import { type Product } from '../../types/checkout.types';
import { SummaryBackdrop } from './SummaryBackdrop';

describe('SummaryBackdrop', () => {
  const sampleProduct: Product = {
    id: 'prod-1',
    name: 'Teclado Mecánico',
    description: 'Teclado 75%',
    price: 389000,
    stock: 5,
    imageUrl: '/images/products/keyboard.svg',
    createdAt: '2026-12-16T00:00:00.000Z',
  };

  const customer = {
    fullName: 'Mateo Ortiz',
    email: 'mateo@example.com',
    phone: '3001234567',
  };

  const delivery = {
    address: 'Calle 100 # 15-20',
    city: 'Bogotá',
    department: 'Cundinamarca',
    postalCode: '110111',
  };

  it('displays product amount, base fee, delivery fee and total', () => {
    const onConfirmPay = jest.fn();
    render(
      <SummaryBackdrop
        product={sampleProduct}
        quantity={1}
        baseFee={3500}
        deliveryFee={10000}
        customer={customer}
        delivery={delivery}
        cardBrand="VISA"
        cardLastFour="4242"
        hasCardInMemory={true}
        onEdit={jest.fn()}
        onConfirmPay={onConfirmPay}
      />,
    );

    expect(screen.getByText('Tarifa base')).toBeInTheDocument();
    expect(screen.getByText('Costo de envío')).toBeInTheDocument();
    expect(screen.getAllByText(/402\.500/)).toHaveLength(2);

    fireEvent.click(screen.getByRole('button', { name: /Confirmar y pagar/i }));
    expect(onConfirmPay).toHaveBeenCalledTimes(1);
  });

  it('disables pay button and warns user when card is not in memory after refresh', () => {
    render(
      <SummaryBackdrop
        product={sampleProduct}
        quantity={1}
        baseFee={3500}
        deliveryFee={10000}
        customer={customer}
        delivery={delivery}
        cardBrand="VISA"
        cardLastFour="4242"
        hasCardInMemory={false}
        onEdit={jest.fn()}
        onConfirmPay={jest.fn()}
      />,
    );

    expect(
      screen.getByText(/volver a ingresar tu número de tarjeta/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Confirmar y pagar/i }),
    ).toBeDisabled();
  });
});
