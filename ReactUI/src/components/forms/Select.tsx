import { forwardRef, type SelectHTMLAttributes } from 'react';
import { Form } from 'react-bootstrap';

export interface SelectOption {
  readonly value: string | number;
  readonly label: string;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  readonly id?: string;
  readonly name: string;
  readonly label?: string;
  readonly options: readonly SelectOption[];
  readonly error?: string;
  readonly placeholder?: string;
  readonly className?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    id,
    name,
    label,
    options = [],
    error,
    placeholder,
    className = '',
    required = false,
    ...rest
  },
  ref,
) {
  const controlId = id || name;

  return (
    <Form.Group className={`mb-3 ${className}`} controlId={controlId}>
      {label && (
        <Form.Label>
          {label}
          {required && <span className="text-danger ms-1">*</span>}
        </Form.Label>
      )}
      <Form.Select
        ref={ref}
        name={name}
        aria-label={label || name}
        isInvalid={Boolean(error)}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </Form.Select>
      {error && (
        <Form.Control.Feedback type="invalid" role="alert">
          {error}
        </Form.Control.Feedback>
      )}
    </Form.Group>
  );
});
