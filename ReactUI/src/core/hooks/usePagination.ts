import { useCallback, useMemo, useState } from 'react';

export interface UsePaginationResult<T> {
  readonly currentPage: number;
  readonly pageSize: number;
  readonly totalItems: number;
  readonly totalPages: number;
  readonly paginatedItems: readonly T[];
  readonly goToPage: (page: number) => void;
  readonly setPageSize: (size: number) => void;
  readonly resetPage: () => void;
}

export function usePagination<T>(
  items: readonly T[] = [],
  initialPageSize = 12,
): UsePaginationResult<T> {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(initialPageSize);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedItems = useMemo<readonly T[]>(() => {
    const startIndex = (safePage - 1) * pageSize;
    return items.slice(startIndex, startIndex + pageSize);
  }, [items, safePage, pageSize]);

  const goToPage = useCallback(
    (page: number) => {
      const next = Math.max(1, Math.min(page, totalPages));
      setCurrentPage(next);
    },
    [totalPages],
  );

  const resetPage = useCallback(() => setCurrentPage(1), []);

  return {
    currentPage: safePage,
    pageSize,
    totalItems,
    totalPages,
    paginatedItems,
    goToPage,
    setPageSize,
    resetPage,
  };
}
