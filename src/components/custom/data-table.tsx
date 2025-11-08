"use client"

import * as React from "react"
import {
  ColumnDef,
  ColumnFiltersState,
  Row,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input";

import { DataTablePagination } from "./data-table-pagination";
import { DataTableViewOptions } from "./data-table-view-options";
import { DataTableBulkDelete } from "./data-table-bulk-delete";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  isPagination?: boolean
  paginationSize?: number
  filterKey?: string
  onDelete?: (rows: Row<TData>[]) => void;
  isPending?: boolean;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  isPagination,
  paginationSize = 10,
  filterKey,
  onDelete,
  isPending,
}: DataTableProps<TData, TValue>) {

  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: isPagination ? getPaginationRowModel() : undefined,
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,

    initialState: {
      pagination: {
        pageSize: paginationSize,
      },
    },

    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  })

  return (
    <div>
      <div className="flex justify-between my-4">
        {/* filtering */}
        <div className="flex items-center">
          {filterKey &&
            <Input
              placeholder={`Filter ${filterKey}...`}
              value={(table.getColumn(filterKey)?.getFilterValue() as string) ?? ""}
              onChange={(event) =>
                table.getColumn(filterKey)?.setFilterValue(event.target.value)
              }
              className="max-w-sm h-8"
            />
          }
        </div>
        <div className="space-x-2">
          {/* visibility toggle (only if there's something to toggle) */}
          {table.getAllColumns().some(col => col.getCanHide()) && (
            <DataTableViewOptions table={table} />
          )}
          {/* show only the delete function and  */}
          {(table.getFilteredSelectedRowModel().rows.length > 0 && onDelete) &&
          (
            <DataTableBulkDelete
              isPending={isPending}
              onDelete={onDelete}
              table={table}
              selectedCount={table.getFilteredSelectedRowModel().rows.length}
            />
          )}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border p-0.5">
        <Table>
          <TableHeader className="bg-card/80 sticky top-0 z-10" >
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}
                      className={`${header.column.columnDef.meta?.headerClass ?? ""}`}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}
                      className={`${cell.column.columnDef.meta?.cellClass ?? ""}`}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* pagination controls */}
      <div className="pt-2">
        <DataTablePagination
          table={table}
          isPagination={isPagination}
        />
      </div>
    </div>
  )
}
