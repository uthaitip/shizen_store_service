import { type ReactNode } from "react";
import Pagination from "../ui/Pagination";

export interface Column<T> {
  key: string;
  label: string;
  width?: string | number;
  align?: "left" | "center" | "right";
  sortKey?: string;
  render: (row: T, index: number) => ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  emptyText?: string;
  onRowClick?: (row: T) => void;
  selectedKey?: string;
  sortBy?: string;
  sortDir?: "asc" | "desc";
  onSort?: (key: string) => void;
  page?: number;
  total?: number;
  pageSize?: number;
  onPageChange?: (p: number) => void;
}

export default function DataTable<T>({
  columns,
  data,
  rowKey,
  loading = false,
  emptyText = "ไม่มีข้อมูล",
  onRowClick,
  selectedKey,
  sortBy,
  sortDir,
  onSort,
  page,
  total,
  pageSize,
  onPageChange,
}: DataTableProps<T>) {
  const gridTemplate = columns
    .map((c) =>
      c.width
        ? typeof c.width === "number"
          ? `${c.width}px`
          : c.width
        : "1fr",
    )
    .join(" ");

  const showPagination =
    page !== undefined &&
    total !== undefined &&
    pageSize !== undefined &&
    onPageChange !== undefined;

  const alignClass = (align?: "left" | "center" | "right") =>
    align === "right"
      ? "text-right"
      : align === "center"
        ? "text-center"
        : "text-left";

  return (
    <div>
      <div
        className="bg-white border border-shizen-border"
        style={{ borderWidth: "0.5px" }}
      >
        {/* Head */}
        <div
          className="grid px-[18px] py-[10px] bg-washi border-b border-shizen-border"
          style={{
            gridTemplateColumns: gridTemplate,
            borderBottomWidth: "0.5px",
          }}
        >
          {columns.map((col) => {
            const sortable = !!col.sortKey && !!onSort;
            const active = col.sortKey === sortBy;
            return (
              <span
                key={col.key}
                onClick={() => sortable && onSort!(col.sortKey!)}
                className={[
                  "text-sm  uppercase text-ink-muted overflow-hidden text-ellipsis whitespace-nowrap min-w-0",
                  alignClass(col.align),
                  sortable ? "cursor-pointer select-none hover:text-ink" : "",
                ].join(" ")}
              >
                {col.label}
                {sortable &&
                  (active ? (
                    <i
                      className={`ti ti-chevron-${sortDir === "asc" ? "up" : "down"} text-xs text-ink ml-0.5`}
                    />
                  ) : (
                    <i className="ti ti-selector text-xs text-shizen-border ml-0.5" />
                  ))}
              </span>
            );
          })}
        </div>

        {/* Body */}
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-8">
            <div className="w-4 h-4 rounded-full border-2 border-shizen-border border-t-ink animate-spin flex-shrink-0" />
            <span className="text-xs text-ink-muted tracking-wider">
              กำลังโหลด...
            </span>
          </div>
        ) : data.length === 0 ? (
          <p className="text-center p-8 text-sm text-ink-muted m-0">
            {emptyText}
          </p>
        ) : (
          data.map((row, i) => {
            const key = rowKey(row);
            const isSelected = selectedKey === key;
            return (
              <div
                key={key}
                onClick={() => onRowClick?.(row)}
                className={[
                  "grid items-center px-[18px] py-[13px] transition-colors duration-100",
                  onRowClick ? "cursor-pointer" : "",
                  isSelected
                    ? "bg-washi"
                    : onRowClick
                      ? "bg-white hover:bg-washi"
                      : "bg-white",
                  isSelected
                    ? "border-l-2 border-l-primary"
                    : "border-l-2 border-l-transparent",
                ].join(" ")}
                style={{
                  gridTemplateColumns: gridTemplate,
                  borderBottom:
                    i < data.length - 1
                      ? "0.5px solid var(--border)"
                      : undefined,
                }}
              >
                {columns.map((col) => (
                  <div
                    key={col.key}
                    className={`overflow-hidden text-ellipsis whitespace-nowrap min-w-0 ${alignClass(col.align)}`}
                  >
                    {col.render(row, i)}
                  </div>
                ))}
              </div>
            );
          })
        )}
      </div>

      {showPagination && (
        <Pagination
          page={page!}
          total={total!}
          pageSize={pageSize!}
          onChange={onPageChange!}
          alwaysShow
        />
      )}
    </div>
  );
}
