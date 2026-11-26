'use client';

import React, { useState } from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  SortingState,
} from '@tanstack/react-table';
import { motion } from 'framer-motion';
import { ArrowUpDown, ArrowUp, ArrowDown, Edit2, Plus, Sparkles, Download } from 'lucide-react';

type PnLItem = {
  id: string;
  category: string;
  q1: number;
  q2: number;
  q3: number;
  q4: number;
  total: number;
};

const defaultData: PnLItem[] = [
  { id: '1', category: 'Enterprise Platform Subscriptions', q1: 5400000, q2: 6200000, q3: 7100000, q4: 8100000, total: 26800000 },
  { id: '2', category: 'Professional Services & Setup', q1: 450000, q2: 480000, q3: 520000, q4: 550000, total: 2000000 },
  { id: '3', category: 'Total Operating Revenue', q1: 5850000, q2: 6680000, q3: 7620000, q4: 8650000, total: 28800000 },
  { id: '4', category: 'Hosting & GPU Compute COGS', q1: 1260000, q2: 1440000, q3: 1640000, q4: 1860000, total: 6200000 },
  { id: '5', category: 'Gross Profit', q1: 4590000, q2: 5240000, q3: 5980000, q4: 6790000, total: 22600000 },
  { id: '6', category: 'R&D / Quantitative Engineering', q1: 1450000, q2: 1600000, q3: 1750000, q4: 1900000, total: 6700000 },
  { id: '7', category: 'Sales & Marketing Outbound', q1: 1800000, q2: 2050000, q3: 2300000, q4: 2600000, total: 8750000 },
  { id: '8', category: 'General & Administrative', q1: 580000, q2: 620000, q3: 670000, q4: 710000, total: 2580000 },
  { id: '9', category: 'Total Operating Overhead', q1: 3830000, q2: 4270000, q3: 4720000, q4: 5210000, total: 18030000 },
  { id: '10', category: 'Operating Income (EBITDA)', q1: 760000, q2: 970000, q3: 1260000, q4: 1580000, total: 4570000 },
];

const columnHelper = createColumnHelper<PnLItem>();

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

export default function DataGrid() {
  const [data, setData] = useState(() => [...defaultData]);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [editingCell, setEditingCell] = useState<{ rowId: string; columnId: string } | null>(null);

  const handleUpdate = (rowId: string, columnId: keyof PnLItem, value: string) => {
    setData((old) =>
      old.map((row) => {
        if (row.id === rowId) {
          const numValue = Number(value.replace(/[^0-9.-]+/g, ''));
          const updatedRow = { ...row, [columnId]: isNaN(numValue) ? row[columnId] : numValue };
          if (columnId !== 'category' && columnId !== 'total') {
            updatedRow.total = updatedRow.q1 + updatedRow.q2 + updatedRow.q3 + updatedRow.q4;
          }
          return updatedRow;
        }
        return row;
      })
    );
    setEditingCell(null);
  };

  const createEditableColumn = (id: keyof PnLItem, header: string, isTotal = false) => {
    return columnHelper.accessor(id as any, {
      header: () => <span>{header}</span>,
      cell: (info) => {
        const value = info.getValue() as number;
        const isEditing = editingCell?.rowId === info.row.original.id && editingCell?.columnId === id;

        return isEditing && !isTotal ? (
          <input
            autoFocus
            className="bg-white text-slate-800 px-2 py-1 rounded-lg border-2 border-emerald-400 outline-none w-28 font-mono text-right shadow-sm text-xs font-bold"
            defaultValue={value}
            onBlur={(e) => handleUpdate(info.row.original.id, id, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleUpdate(info.row.original.id, id, e.currentTarget.value);
              if (e.key === 'Escape') setEditingCell(null);
            }}
          />
        ) : (
          <div
            className={`font-mono text-right group flex justify-end items-center gap-1.5 ${
              !isTotal ? 'cursor-pointer hover:text-emerald-600' : 'font-extrabold text-slate-900'
            }`}
            onClick={() => !isTotal && setEditingCell({ rowId: info.row.original.id, columnId: id as string })}
          >
            {!isTotal && (
              <Edit2 size={11} className="opacity-0 group-hover:opacity-100 text-emerald-500 transition-opacity" />
            )}
            <span className={isTotal ? 'text-emerald-700 font-bold' : 'text-slate-700 font-semibold text-xs'}>
              {formatCurrency(value)}
            </span>
          </div>
        );
      },
    });
  };

  const columns = [
    columnHelper.accessor('category', {
      header: () => <span className="font-bold text-slate-600">Financial Line Item</span>,
      cell: (info) => (
        <span
          className={`font-semibold text-xs ${
            info.getValue().includes('Total') || info.getValue().includes('Income') || info.getValue().includes('Profit')
              ? 'text-emerald-900 font-bold'
              : 'text-slate-700'
          }`}
        >
          {info.getValue()}
        </span>
      ),
    }),
    createEditableColumn('q1', 'Q1 2026'),
    createEditableColumn('q2', 'Q2 2026'),
    createEditableColumn('q3', 'Q3 2026'),
    createEditableColumn('q4', 'Q4 2026 (Est)'),
    createEditableColumn('total', 'FY 2026 Total', true),
  ];

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2">
        <div>
          <h3 className="text-xl font-bold text-slate-800">Master Financial Statement Grid</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            TanStack Table with inline real-time cell editing & dynamic total recalculation
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200">
            Double-click cells to edit
          </span>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/60 shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b border-slate-200/80 bg-slate-50/80">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="p-3.5 text-xs text-slate-600 font-bold select-none cursor-pointer hover:bg-slate-100/60 transition-colors"
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <div className={`flex items-center ${header.column.id !== 'category' ? 'justify-end' : ''}`}>
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {{
                        asc: <ArrowUp size={13} className="ml-1 text-emerald-600" />,
                        desc: <ArrowDown size={13} className="ml-1 text-coral-deep" />,
                      }[header.column.getIsSorted() as string] ?? (
                        <ArrowUpDown size={13} className="ml-1 opacity-25" />
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row, i) => {
              const isHighlight =
                row.original.category.includes('Total') ||
                row.original.category.includes('Income') ||
                row.original.category.includes('Profit');

              return (
                <motion.tr
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.02 }}
                  key={row.id}
                  className={`border-b border-slate-100 hover:bg-emerald-50/50 transition-colors ${
                    isHighlight ? 'bg-emerald-500/10 font-bold' : ''
                  }`}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="p-3.5 text-xs">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
