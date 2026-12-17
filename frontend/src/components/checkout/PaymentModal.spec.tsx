import { fireEvent, render, screen } from '@testing-library/react';
import { type Product } from '../../types/checkout.types';
import { PaymentModal } from './PaymentModal';

describe('PaymentModal', () => {
  const sampleProduct: Product = {
    id: 'prod-1',
    name: 'Teclado Mecánico',
    description: 'Teclado 75%',
    price: 389000,
    stock: 5,
    imageUrl: '/images/products/keyboard.svg',
    createdAt: '2026-12-16T00:00:00.000Z',
  };

  const emptyCustomer = { fullName: '', email: '', phone: '' };
  const emptyDelivery = {
    address: '',
    city: '',
    department: '',
    postalCode: '',
  };

  it('detects VISA and MasterCard logos live and submits valid form', () => {
    const onSubmit = jest.fn();
    render(
      <PaymentModal
        product={sampleProduct}
        quantity={1}
        initialCustomer={emptyCustomer}
        initialDelivery={emptyDelivery}
        onClose={jest.fn()}
        onSubmit={onSubmit}
      />,
    );

    const cardInput = screen.getByLabelText(/Número de tarjeta/i);
    fireEvent.change(cardInput, { target: { value: '5454' } });
    expect(screen.getByLabelText('MasterCard')).toBeInTheDocument();

    fireEvent.change(cardInput, { target: { value: '4242424242424242' } });
    expect(screen.getByLabelText('VISA')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Titular de la tarjeta/i), {
      target: { value: 'Mateo Ortiz' },
    });
    fireEvent.change(screen.getByLabelText(/Mes/i), { target: { value: '12' } });
    fireEvent.change(screen.getByLabelText(/Año/i), { target: { value: '30' } });
    fireEvent.change(screen.getByLabelText(/CVC/i), { target: { value: '123' } });
    fireEvent.change(screen.getByLabelText(/Nombre completo/i), {
      target: { value: 'Mateo Ortiz' },
    });
    fireEvent.change(screen.getByLabelText(/Correo electrónico/i), {
      target: { value: 'mateo@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Teléfono/i), {
      target: { value: '3001234567' },
    });
    fireEvent.change(screen.getByLabelText(/Dirección de entrega/i), {
      target: { value: 'Calle 100 # 15-20' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /Continuar/i }),
    );

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].cardBrand).toBe('VISA');
    expect(onSubmit.mock.calls[0][0].cardLastFour).toBe('4242');
  });

  it('shows validation error when card fails Luhn check', () => {
    const onSubmit = jest.fn();
    render(
      <PaymentModal
        product={sampleProduct}
        quantity={1}
        initialCustomer={emptyCustomer}
        initialDelivery={emptyDelivery}
        onClose={jest.fn()}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(screen.getByLabelText(/Número de tarjeta/i), {
      target: { value: '4242424242424243' },
    });
    fireEvent.change(screen.getByLabelText(/Titular de la tarjeta/i), {
      target: { value: 'Mateo Ortiz' },
    });
    fireEvent.change(screen.getByLabelText(/Mes/i), { target: { value: '12' } });
    fireEvent.change(screen.getByLabelText(/Año/i), { target: { value: '30' } });
    fireEvent.change(screen.getByLabelText(/CVC/i), { target: { value: '123' } });
    fireEvent.change(screen.getByLabelText(/Nombre completo/i), {
      target: { value: 'Mateo Ortiz' },
    });
    fireEvent.change(screen.getByLabelText(/Correo electrónico/i), {
      target: { value: 'mateo@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Teléfono/i), {
      target: { value: '3001234567' },
    });
    fireEvent.change(screen.getByLabelText(/Dirección de entrega/i), {
      target: { value: 'Calle 100 # 15-20' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /Continuar/i }),
    );

    expect(screen.getByRole('alert')).toHaveTextContent(/inválido/i);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('validates card number and email onBlur when non-empty', () => {
    render(
      <PaymentModal
        product={sampleProduct}
        quantity={1}
        initialCustomer={emptyCustomer}
        initialDelivery={emptyDelivery}
        onClose={jest.fn()}
        onSubmit={jest.fn()}
      />,
    );

    const cardInput = screen.getByLabelText(/Número de tarjeta/i);
    fireEvent.change(cardInput, { target: { value: '4242424242424243' } });
    fireEvent.blur(cardInput);

    const emailInput = screen.getByLabelText(/Correo electrónico/i);
    fireEvent.change(emailInput, { target: { value: 'correo-malo' } });
    fireEvent.blur(emailInput);

    expect(screen.getAllByRole('alert')).toHaveLength(2);
  });
});
