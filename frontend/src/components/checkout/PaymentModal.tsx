import { X } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { COLOMBIA_DEPARTMENTS } from '../../data/colombiaLocations';
import {
  type CardBrand,
  type CustomerForm,
  type DeliveryForm,
  type Product,
} from '../../types/checkout.types';
import { detectCardBrand, normalizeCardDigits } from '../../utils/card';
import { formatCop } from '../../utils/currency';
import {
  type FieldErrorKey,
  type FieldErrors,
  validateCardNumberField,
  validateEmailField,
  validatePaymentForm,
} from '../../utils/paymentValidation';
import { CreditCardFields } from './CreditCardFields';
import { DeliveryFields } from './DeliveryFields';

export interface CardSensitivePayload {
  readonly number: string;
  readonly cvc: string;
  readonly expMonth: string;
  readonly expYear: string;
  readonly cardHolder: string;
  readonly installments: number;
}

interface PaymentModalProps {
  readonly product: Product;
  readonly quantity: number;
  readonly initialCustomer: CustomerForm;
  readonly initialDelivery: DeliveryForm;
  readonly onClose: () => void;
  readonly onSubmit: (data: {
    customer: CustomerForm;
    delivery: DeliveryForm;
    cardBrand: CardBrand;
    cardLastFour: string;
    cardPayload: CardSensitivePayload;
  }) => void;
}

export function PaymentModal({
  product,
  quantity,
  initialCustomer,
  initialDelivery,
  onClose,
  onSubmit,
}: PaymentModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expMonth, setExpMonth] = useState('');
  const [expYear, setExpYear] = useState('');
  const [cvc, setCvc] = useState('');
  const [installments, setInstallments] = useState(1);

  const [fullName, setFullName] = useState(initialCustomer.fullName);
  const [email, setEmail] = useState(initialCustomer.email);
  const [phone, setPhone] = useState(initialCustomer.phone);

  const [department, setDepartment] = useState(
    initialDelivery.department || COLOMBIA_DEPARTMENTS[2].name,
  );
  const [city, setCity] = useState(
    initialDelivery.city || COLOMBIA_DEPARTMENTS[2].cities[0],
  );
  const [address, setAddress] = useState(initialDelivery.address);
  const [postalCode, setPostalCode] = useState(initialDelivery.postalCode);

  const [errors, setErrors] = useState<FieldErrors>({});

  const brand = detectCardBrand(cardNumber);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }

    const handleCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    dialog.addEventListener('cancel', handleCancel);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      if (typeof dialog.close === 'function' && dialog.open) {
        dialog.close();
      }
    };
  }, [onClose]);

  const clearError = (field: FieldErrorKey) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleDepartmentChange = (newDept: string) => {
    setDepartment(newDept);
    const deptObj = COLOMBIA_DEPARTMENTS.find((d) => d.name === newDept);
    if (deptObj && deptObj.cities.length > 0) {
      setCity(deptObj.cities[0]);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors = validatePaymentForm({
      cardNumber,
      cardHolder,
      expMonth,
      expYear,
      cvc,
      fullName,
      email,
      phone,
      address,
    });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const digits = normalizeCardDigits(cardNumber);
    setErrors({});
    onSubmit({
      customer: {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
      },
      delivery: {
        address: address.trim(),
        city,
        department,
        postalCode: postalCode.trim(),
      },
      cardBrand: brand,
      cardLastFour: digits.slice(-4),
      cardPayload: {
        number: digits,
        cvc: cvc.trim(),
        expMonth: expMonth.trim().padStart(2, '0'),
        expYear: expYear.trim(),
        cardHolder: cardHolder.trim().toUpperCase(),
        installments,
      },
    });
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="payment-modal-title"
      className="m-auto w-[calc(100%-1rem)] max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl open:flex open:max-h-[85dvh] open:flex-col sm:w-[calc(100%-2rem)] sm:open:max-h-[90dvh]"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4">
        <div>
          <h1 id="payment-modal-title" className="text-base font-bold text-slate-900">
            Datos de Pago y Envío
          </h1>
          <p className="text-xs text-slate-500">
            {product.name}{' '}
            <span className="whitespace-nowrap font-medium text-slate-700">
              ({quantity} u. · {formatCop(product.price * quantity)})
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar modal"
          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-1 flex-col overflow-hidden"
      >
        <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 sm:p-5">
          <CreditCardFields
            cardNumber={cardNumber}
            cardHolder={cardHolder}
            expMonth={expMonth}
            expYear={expYear}
            cvc={cvc}
            installments={installments}
            brand={brand}
            errors={errors}
            onClearError={clearError}
            onCardNumberChange={setCardNumber}
            onCardNumberBlur={() => {
              const msg = validateCardNumberField(cardNumber);
              if (msg) setErrors((prev) => ({ ...prev, cardNumber: msg }));
            }}
            onCardHolderChange={setCardHolder}
            onExpMonthChange={setExpMonth}
            onExpYearChange={setExpYear}
            onCvcChange={setCvc}
            onInstallmentsChange={setInstallments}
          />

          <DeliveryFields
            fullName={fullName}
            email={email}
            phone={phone}
            department={department}
            city={city}
            address={address}
            postalCode={postalCode}
            errors={errors}
            onClearError={clearError}
            onFullNameChange={setFullName}
            onEmailChange={setEmail}
            onEmailBlur={() => {
              const trimmed = email.trim();
              if (trimmed !== email) setEmail(trimmed);
              const msg = validateEmailField(trimmed);
              if (msg) setErrors((prev) => ({ ...prev, email: msg }));
            }}
            onPhoneChange={setPhone}
            onDepartmentChange={handleDepartmentChange}
            onCityChange={setCity}
            onAddressChange={setAddress}
            onPostalCodeChange={setPostalCode}
          />
        </div>

        <div className="flex shrink-0 gap-3 border-t border-slate-100 bg-white px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="flex-1 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Continuar
          </button>
        </div>
      </form>
    </dialog>
  );
}
