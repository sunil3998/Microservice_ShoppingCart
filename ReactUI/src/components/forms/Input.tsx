import { forwardRef, type InputHTMLAttributes } from 'react';
import { Form } from 'react-bootstrap';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'value'> {
  readonly id?: string;
  readonly name: string;
  readonly label?: string;
  readonly error?: string;
  readonly value?: string | number | string[];
  readonly className?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    name,
    label,
    error,
    type = 'text',
    placeholder = '',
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
      <Form.Control
        ref={ref}
        name={name}
        type={type}
        placeholder={placeholder}
        aria-label={label || placeholder || name}
        isInvalid={Boolean(error)}
        {...rest}
      />
      {error && (
        <Form.Control.Feedback type="invalid" role="alert">
          {error}
        </Form.Control.Feedback>
      )}
    </Form.Group>
  );
});
