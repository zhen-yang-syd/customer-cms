'use client';

import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

export interface Column<T> {
  key: keyof T;
  header: string;
  sortable?: boolean;
  render?: (value: T[keyof T], row: T) => React.ReactNode;
  className?: string;
}

interface ShadowTableProps<T> {
  title?: string;
  subtitle?: string;
  data: T[];
  columns: Column<T>[];
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onRowClick?: (row: T) => void;
  getRowStatus?: (row: T) => 'success' | 'error' | 'warning' | null;
}

type SortDirection = 'asc' | 'desc' | null;

export function ShadowTable<T>({
  title,
  subtitle,
  data,
  columns,
  size = 'md',
  className,
  onRowClick,
  getRowStatus
}: ShadowTableProps<T>) {
  const [sortConfig, setSortConfig] = useState<{
    key: keyof T | null;
    direction: SortDirection;
  }>({ key: null, direction: null });

  const handleSort = (key: keyof T) => {
    let direction: SortDirection = 'asc';
    
    if (sortConfig.key === key) {
      if (sortConfig.direction === 'asc') {
        direction = 'desc';
      } else if (sortConfig.direction === 'desc') {
        direction = null;
      }
    }
    
    setSortConfig({ key: direction ? key : null, direction });
  };

  const sortedData = [...data].sort((a, b) => {
    if (!sortConfig.key || !sortConfig.direction) return 0;

    const aValue = a[sortConfig.key];
    const bValue = b[sortConfig.key];

    if (aValue === bValue) return 0;

    const isAsc = sortConfig.direction === 'asc';
    
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return isAsc ? aValue - bValue : bValue - aValue;
    }
    
    const aString = String(aValue).toLowerCase();
    const bString = String(bValue).toLowerCase();
    
    if (aString < bString) return isAsc ? -1 : 1;
    if (aString > bString) return isAsc ? 1 : -1;
    
    return 0;
  });

  const sizeClasses = {
    sm: 'shadow-table-sm',
    md: '',
    lg: 'shadow-table-lg'
  };

  return (
    <div className={cn('shadow-table-container', className)}>
      {title && (
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          {subtitle && (
            <p className="text-sm text-gray-600 mt-1">{subtitle}</p>
          )}
        </div>
      )}
      
      <div className="overflow-x-auto">
        <Table className={cn('shadow-table', sizeClasses[size])}>
          <TableHeader className="shadow-table-header">
            <TableRow>
              {columns.map((column) => (
                <TableHead
                  key={String(column.key)}
                  className={cn(
                    'shadow-table-header-cell',
                    column.sortable && 'cursor-pointer hover:bg-gray-50',
                    column.className
                  )}
                  onClick={column.sortable ? () => handleSort(column.key) : undefined}
                >
                  {column.header}
                  {column.sortable && sortConfig.key === column.key && (
                    <span className="ml-1">
                      {sortConfig.direction === 'asc' ? '↑' : '↓'}
                    </span>
                  )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="shadow-table-body">
            {sortedData.map((row, index) => {
              const rowStatus = getRowStatus?.(row);
              return (
                <TableRow
                  key={index}
                  className={cn(
                    'shadow-table-row',
                    rowStatus && rowStatus,
                    onRowClick && 'cursor-pointer'
                  )}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {columns.map((column) => (
                    <TableCell
                      key={String(column.key)}
                      className={cn('shadow-table-cell', column.className)}
                    >
                      {column.render 
                        ? column.render(row[column.key], row)
                        : String(row[column.key] || '')
                      }
                    </TableCell>
                  ))}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
