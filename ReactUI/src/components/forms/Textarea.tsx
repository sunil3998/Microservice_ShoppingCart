import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { Form } from 'react-bootstrap';

export interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value'> {
  readonly id?: string;
  readonly name: string;
  readonly label?: string;
  readonly error?: string;
  readonly value?: string | number | string[];
  readonly className?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    id,
    name,
    label,
    error,
    rows = 3,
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
        as="textarea"
        rows={rows}
        name={name}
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
