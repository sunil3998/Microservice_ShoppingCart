import { memo } from 'react';
import { Pagination as BsPagination } from 'react-bootstrap';

export interface PaginationProps {
  readonly currentPage: number;
  readonly totalPages: number;
  readonly onPageChange: (page: number) => void;
}

export const Pagination = memo(function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = Array.from({ length: totalPages }, (_, idx) => idx + 1);

  return (
    <BsPagination className="justify-content-center my-4" aria-label="Pagination navigation">
      <BsPagination.Prev
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
      />
      {pages.map((page) => (
        <BsPagination.Item
          key={page}
          active={page === currentPage}
          onClick={() => onPageChange(page)}
        >
          {page}
        </BsPagination.Item>
      ))}
      <BsPagination.Next
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      />
    </BsPagination>
  );
});
