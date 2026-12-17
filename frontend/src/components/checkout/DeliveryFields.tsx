import { ChevronDown } from 'lucide-react';
import { COLOMBIA_DEPARTMENTS } from '../../data/colombiaLocations';
import {
  type FieldErrorKey,
  type FieldErrors,
  getFieldInputClass,
} from '../../utils/paymentValidation';

interface DeliveryFieldsProps {
  readonly fullName: string;
  readonly email: string;
  readonly phone: string;
  readonly department: string;
  readonly city: string;
  readonly address: string;
  readonly postalCode: string;
  readonly errors: FieldErrors;
  readonly onClearError: (field: FieldErrorKey) => void;
  readonly onFullNameChange: (value: string) => void;
  readonly onEmailChange: (value: string) => void;
  readonly onEmailBlur: () => void;
  readonly onPhoneChange: (value: string) => void;
  readonly onDepartmentChange: (value: string) => void;
  readonly onCityChange: (value: string) => void;
  readonly onAddressChange: (value: string) => void;
  readonly onPostalCodeChange: (value: string) => void;
}

export function DeliveryFields({
  fullName,
  email,
  phone,
  department,
  city,
  address,
  postalCode,
  errors,
  onClearError,
  onFullNameChange,
  onEmailChange,
  onEmailBlur,
  onPhoneChange,
  onDepartmentChange,
  onCityChange,
  onAddressChange,
  onPostalCodeChange,
}: DeliveryFieldsProps) {
  const selectedDepartment =
    COLOMBIA_DEPARTMENTS.find((d) => d.name === department) ??
    COLOMBIA_DEPARTMENTS[0];

  return (
    <fieldset className="space-y-3 border-t border-slate-100 pt-4">
      <legend className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
        Contacto y Envío
      </legend>

      <div>
        <label htmlFor="cust-name" className="mb-1 block text-xs font-medium text-slate-700">
          Nombre completo
        </label>
        <input
          id="cust-name"
          type="text"
          autoComplete="name"
          placeholder="Tu nombre y apellido"
          value={fullName}
          onChange={(e) => {
            onClearError('fullName');
            onFullNameChange(e.target.value.replaceAll(/[0-9]/g, ''));
          }}
          className={getFieldInputClass(Boolean(errors.fullName))}
        />
        {errors.fullName && (
          <p role="alert" className="mt-1 text-xs text-rose-600">
            {errors.fullName}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="cust-email" className="mb-1 block text-xs font-medium text-slate-700">
            Correo electrónico
          </label>
          <input
            id="cust-email"
            type="email"
            autoComplete="email"
            placeholder="correo@ejemplo.com"
            value={email}
            onChange={(e) => {
              onClearError('email');
              onEmailChange(e.target.value);
            }}
            onBlur={onEmailBlur}
            className={getFieldInputClass(Boolean(errors.email))}
          />
          {errors.email && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {errors.email}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="cust-phone" className="mb-1 block text-xs font-medium text-slate-700">
            Teléfono
          </label>
          <input
            id="cust-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            maxLength={10}
            placeholder="3001234567"
            value={phone}
            onChange={(e) => {
              onClearError('phone');
              onPhoneChange(e.target.value.replaceAll(/\D/g, '').slice(0, 10));
            }}
            className={getFieldInputClass(Boolean(errors.phone))}
          />
          {errors.phone && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {errors.phone}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="deliv-dept" className="mb-1 block text-xs font-medium text-slate-700">
            Departamento
          </label>
          <div className="relative flex items-center">
            <select
              id="deliv-dept"
              value={department}
              onChange={(e) => onDepartmentChange(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-300 bg-white py-2.5 pr-10 pl-3.5 text-base sm:text-sm focus:border-slate-900 focus:outline-none"
            >
              {COLOMBIA_DEPARTMENTS.map((dept) => (
                <option key={dept.name} value={dept.name}>
                  {dept.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-slate-500" aria-hidden="true" />
          </div>
        </div>
        <div>
          <label htmlFor="deliv-city" className="mb-1 block text-xs font-medium text-slate-700">
            Ciudad / Municipio
          </label>
          <div className="relative flex items-center">
            <select
              id="deliv-city"
              value={city}
              onChange={(e) => onCityChange(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-300 bg-white py-2.5 pr-10 pl-3.5 text-base sm:text-sm focus:border-slate-900 focus:outline-none"
            >
              {selectedDepartment.cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-slate-500" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label htmlFor="deliv-address" className="mb-1 block text-xs font-medium text-slate-700">
            Dirección de entrega
          </label>
          <input
            id="deliv-address"
            type="text"
            autoComplete="street-address"
            placeholder="Calle, carrera, número y apartamento"
            value={address}
            onChange={(e) => {
              onClearError('address');
              onAddressChange(e.target.value);
            }}
            className={getFieldInputClass(Boolean(errors.address))}
          />
          {errors.address && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {errors.address}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="deliv-postal" className="mb-1 block text-xs font-medium text-slate-700">
            Cód. Postal (opc.)
          </label>
          <input
            id="deliv-postal"
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={10}
            placeholder="Opcional"
            value={postalCode}
            onChange={(e) => onPostalCodeChange(e.target.value.replaceAll(/\D/g, ''))}
            className={getFieldInputClass(false)}
          />
        </div>
      </div>
    </fieldset>
  );
}
