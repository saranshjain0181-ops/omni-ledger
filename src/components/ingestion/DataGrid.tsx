'use client'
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
import { ArrowUpDown, ArrowUp, ArrowDown, Edit2 } from 'lucide-react';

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
  { id: '1', category: 'Product Revenue', q1: 1250000, q2: 1450000, q3: 1600000, q4: 1950000, total: 6250000 },
  { id: '2', category: 'Services Revenue', q1: 300000, q2: 320000, q3: 350000, q4: 400000, total: 1370000 },
  { id: '3', category: 'Total Revenue', q1: 1550000, q2: 1770000, q3: 1950000, q4: 2350000, total: 7620000 },
  { id: '4', category: 'Cost of Goods Sold', q1: 450000, q2: 500000, q3: 550000, q4: 650000, total: 2150000 },
  { id: '5', category: 'Gross Profit', q1: 1100000, q2: 1270000, q3: 1400000, q4: 1700000, total: 5470000 },
  { id: '6', category: 'R&D Expenses', q1: 350000, q2: 380000, q3: 400000, q4: 450000, total: 1580000 },
  { id: '7', category: 'Sales & Marketing', q1: 400000, q2: 450000, q3: 480000, q4: 550000, total: 1880000 },
  { id: '8', category: 'General & Admin', q1: 200000, q2: 210000, q3: 220000, q4: 250000, total: 880000 },
  { id: '9', category: 'Total Operating Expenses', q1: 950000, q2: 1040000, q3: 1100000, q4: 1250000, total: 4340000 },
  { id: '10', category: 'Operating Income (EBIT)', q1: 150000, q2: 230000, q3: 300000, q4: 450000, total: 1130000 },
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
  const [editingCell, setEditingCell] = useState<{rowId: string, columnId: string} | null>(null);

  const handleUpdate = (rowId: string, columnId: keyof PnLItem, value: string) => {
    setData(old =>
      old.map((row) => {
        if (row.id === rowId) {
          const numValue = Number(value.replace(/[^0-9.-]+/g, ""));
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
      cell: info => {
        const value = info.getValue() as number;
        const isEditing = editingCell?.rowId === info.row.original.id && editingCell?.columnId === id;
        
        return isEditing && !isTotal ? (
          <input
            autoFocus
            className="bg-slate-800 text-white px-2 py-1 rounded border border-azure-500 outline-none w-32 font-mono text-right"
            defaultValue={value}
            onBlur={(e) => handleUpdate(info.row.original.id, id, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleUpdate(info.row.original.id, id, e.currentTarget.value);
              if (e.key === 'Escape') setEditingCell(null);
            }}
          />
        ) : (
          <div 
            className={`font-mono text-right group flex justify-end items-center gap-2 ${!isTotal ? 'cursor-pointer hover:text-azure-300' : 'font-bold'}`}
            onClick={() => !isTotal && setEditingCell({ rowId: info.row.original.id, columnId: id as string })}
          >
            {!isTotal && <Edit2 size={12} className="opacity-0 group-hover:opacity-100 text-azure-500 transition-opacity" />}
            {formatCurrency(value)}
          </div>
        );
      },
    });
  };

  const columns = [
    columnHelper.accessor('category', {
      header: () => <span className="font-semibold text-slate-200">Category</span>,
      cell: info => <span className="font-medium text-slate-100">{info.getValue()}</span>,
    }),
    createEditableColumn('q1', 'Q1'),
    createEditableColumn('q2', 'Q2'),
    createEditableColumn('q3', 'Q3'),
    createEditableColumn('q4', 'Q4'),
    createEditableColumn('total', 'FY Total', true),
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
    <div className="glass-panel p-6 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">P&L Master Ledger</h2>
          <p className="text-slate-400 text-sm mt-1">FY 2026 Projections • Editable Canvas</p>
        </div>
      </div>
      
      <div className="overflow-x-auto rounded-xl border border-white/10 bg-slate-900/50">
        <table className="w-full text-left border-collapse">
          <thead>
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id} className="border-b border-white/10 bg-white/5">
                {headerGroup.headers.map(header => (
                  <th key={header.id} className="p-4 text-sm text-slate-300 font-medium select-none cursor-pointer hover:bg-white/5 transition-colors" onClick={header.column.getToggleSortingHandler()}>
                    <div className={`flex items-center ${header.column.id !== 'category' ? 'justify-end' : ''}`}>
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {{
                        asc: <ArrowUp size={14} className="ml-1 text-emerald-400" />,
                        desc: <ArrowDown size={14} className="ml-1 text-coral-400" />,
                      }[header.column.getIsSorted() as string] ?? (
                        <ArrowUpDown size={14} className="ml-1 opacity-20" />
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row, i) => (
              <motion.tr 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                key={row.id} 
                className={`border-b border-white/5 hover:bg-white/10 transition-colors group ${
                  row.original.category.includes('Total') || row.original.category.includes('Income') || row.original.category.includes('Profit')
                    ? 'bg-azure-900/10 font-semibold' 
                    : ''
                }`}
              >
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id} className="p-4 text-sm text-slate-200">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
