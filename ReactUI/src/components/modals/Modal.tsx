import { memo, type ReactNode } from 'react';
import { Modal as BsModal, type ModalProps as BsModalProps } from 'react-bootstrap';

export interface ModalProps {
  readonly show: boolean;
  readonly onHide: () => void;
  readonly title?: string;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
  readonly size?: BsModalProps['size'];
  readonly centered?: boolean;
}

export const Modal = memo(function Modal({
  show,
  onHide,
  title,
  children,
  footer,
  size,
  centered = true,
}: ModalProps) {
  return (
    <BsModal show={show} onHide={onHide} size={size} centered={centered}>
      {title && (
        <BsModal.Header closeButton>
          <BsModal.Title>{title}</BsModal.Title>
        </BsModal.Header>
      )}
      <BsModal.Body>{children}</BsModal.Body>
      {footer && <BsModal.Footer>{footer}</BsModal.Footer>}
    </BsModal>
  );
});
