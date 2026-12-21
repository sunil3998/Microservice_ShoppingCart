import { memo, type ReactNode } from 'react';
import { Button as BsButton, type ButtonProps as BsButtonProps, Spinner } from 'react-bootstrap';

export interface ButtonProps extends BsButtonProps {
  readonly children: ReactNode;
  readonly isLoading?: boolean;
}

export const Button = memo(function Button({
  children,
  variant = 'primary',
  isLoading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <BsButton
      type={type}
      variant={variant}
      disabled={disabled || isLoading}
      className={className}
      {...rest}
    >
      {isLoading && (
        <Spinner
          as="span"
          animation="border"
          size="sm"
          role="status"
          aria-hidden="true"
          className="me-2"
        />
      )}
      {children}
    </BsButton>
  );
});
