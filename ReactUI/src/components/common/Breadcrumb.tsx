import { memo } from 'react';
import { Breadcrumb as BsBreadcrumb } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export interface BreadcrumbItem {
  readonly label: string;
  readonly to?: string;
}

export interface BreadcrumbProps {
  readonly items: readonly BreadcrumbItem[];
}

export const Breadcrumb = memo(function Breadcrumb({ items = [] }: BreadcrumbProps) {
  if (items.length === 0) return null;

  return (
    <BsBreadcrumb className="small mb-3">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <BsBreadcrumb.Item
            key={item.label}
            active={isLast}
            linkAs={isLast || !item.to ? 'span' : Link}
            linkProps={isLast || !item.to ? undefined : { to: item.to }}
          >
            {item.label}
          </BsBreadcrumb.Item>
        );
      })}
    </BsBreadcrumb>
  );
});
