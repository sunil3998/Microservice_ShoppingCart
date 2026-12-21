import { memo, type ReactNode } from 'react';
import { Offcanvas as BsOffcanvas, type OffcanvasProps } from 'react-bootstrap';

export interface OffCanvasProps {
  readonly show: boolean;
  readonly onHide: () => void;
  readonly title?: string;
  readonly placement?: OffcanvasProps['placement'];
  readonly children: ReactNode;
}

export const OffCanvas = memo(function OffCanvas({
  show,
  onHide,
  title,
  placement = 'start',
  children,
}: OffCanvasProps) {
  return (
    <BsOffcanvas show={show} onHide={onHide} placement={placement}>
      {title && (
        <BsOffcanvas.Header closeButton>
          <BsOffcanvas.Title>{title}</BsOffcanvas.Title>
        </BsOffcanvas.Header>
      )}
      <BsOffcanvas.Body>{children}</BsOffcanvas.Body>
    </BsOffcanvas>
  );
});
