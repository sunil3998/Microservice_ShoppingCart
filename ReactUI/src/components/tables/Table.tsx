import { type ReactNode } from 'react';
import { Table as BsTable } from 'react-bootstrap';

export interface TableColumn<T extends object> {
  readonly key: string;
  readonly header: string;
  readonly className?: string;
  readonly render?: (row: T) => ReactNode;
}

export interface TableProps<T extends object> {
  readonly columns: readonly TableColumn<T>[];
  readonly rows: readonly T[];
  readonly keyField?: keyof T;
  readonly emptyMessage?: string;
}

export function Table<T extends object>({
  columns,
  rows,
  keyField,
  emptyMessage = 'No records found.',
}: TableProps<T>) {
  return (
    <div className="table-responsive bg-white rounded shadow-sm">
      <BsTable hover className="align-middle mb-0">
        <thead className="table-light">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className={col.className || ''}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="text-center py-4 text-muted">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, index) => {
              const rowKey = keyField ? String(row[keyField] ?? index) : String(index);
              const record = row as Record<string, unknown>;
              return (
                <tr key={rowKey}>
                  {columns.map((col) => (
                    <td key={col.key} className={col.className || ''}>
                      {col.render ? col.render(row) : String(record[col.key] ?? '')}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </BsTable>
    </div>
  );
}
