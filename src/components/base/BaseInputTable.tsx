import { useState } from "react";

export interface TableColumnDef {
  key: string;
  label: string;
  type?: "text" | "number";
  placeholder?: string;
  width?: number | string;
  required?: boolean;
  readonly?: boolean;
}

export interface TableFieldDef {
  key: string;
  label: string;
  columns: TableColumnDef[];
  addLabel?: string;
  minRows?: number;
  maxRows?: number;
  error?: string;
}

export type TableRow = Record<string, string | number>;

interface Props {
  field: TableFieldDef;
  value: TableRow[];
  onChange: (rows: TableRow[]) => void;
}

function emptyRow(columns: TableColumnDef[]): TableRow {
  return Object.fromEntries(
    columns.map((c) => [c.key, c.type === "number" ? 0 : ""]),
  );
}

export default function BaseInputTable({ field, value, onChange }: Props) {
  const [focusCell, setFocusCell] = useState<string | null>(null);

  const rows =
    value.length > 0
      ? value
      : field.minRows
        ? Array.from({ length: field.minRows }, () => emptyRow(field.columns))
        : [];

  const updateCell = (rowIdx: number, colKey: string, cellValue: string) => {
    const next = rows.map((r, i) =>
      i === rowIdx ? { ...r, [colKey]: cellValue } : r,
    );
    onChange(next);
  };

  const addRow = () => {
    if (field.maxRows && rows.length >= field.maxRows) return;
    onChange([...rows, emptyRow(field.columns)]);
  };

  const removeRow = (idx: number) => {
    if (field.minRows && rows.length <= field.minRows) return;
    onChange(rows.filter((_, i) => i !== idx));
  };

  return (
    <div>
      <label className="block text-xs  uppercase text-ink-muted mb-1.5">
        {field.label}
      </label>

      <div
        className="border border-shizen-border overflow-hidden"
        style={{ borderWidth: "0.5px" }}
      >
        {/* Header */}
        <div
          className="flex bg-washi border-b border-shizen-border"
          style={{ borderBottomWidth: "0.5px" }}
        >
          {field.columns.map((col) => (
            <div
              key={col.key}
              className="px-[10px] py-[7px] text-xs tracking-widest uppercase text-ink-muted border-r border-shizen-border"
              style={{
                flex: col.width ? `0 0 ${col.width}` : 1,
                borderRightWidth: "0.5px",
              }}
            >
              {col.label}
              {col.required && <span className="text-red-600 ml-[2px]">*</span>}
            </div>
          ))}
          {/* delete col placeholder */}
          <div className="w-8 shrink-0" />
        </div>

        {/* Rows */}
        {rows.length === 0 ? (
          <div className="px-[12px] py-[20px] text-center text-xs text-ink-muted">
            ยังไม่มีรายการ — กด "{field.addLabel ?? "เพิ่มแถว"}"
          </div>
        ) : (
          rows.map((row, rowIdx) => (
            <div
              key={rowIdx}
              className="flex bg-white"
              style={{
                borderBottom:
                  rowIdx < rows.length - 1
                    ? "0.5px solid var(--border)"
                    : "none",
              }}
            >
              {field.columns.map((col) => {
                const cellId = `${rowIdx}-${col.key}`;
                const isFocused = focusCell === cellId;
                return (
                  <div
                    key={col.key}
                    className="border-r border-shizen-border"
                    style={{
                      flex: col.width ? `0 0 ${col.width}` : 1,
                      borderRightWidth: "0.5px",
                      outline: isFocused ? "1px solid var(--gold)" : "none",
                      outlineOffset: -1,
                    }}
                  >
                    <input
                      type={col.type ?? "text"}
                      value={String(row[col.key] ?? "")}
                      placeholder={col.placeholder}
                      readOnly={col.readonly}
                      className="w-full px-[8px] py-[6px] text-xs border-none bg-transparent text-ink outline-none"
                      onChange={(e) =>
                        updateCell(rowIdx, col.key, e.target.value)
                      }
                      onFocus={() => setFocusCell(cellId)}
                      onBlur={() => setFocusCell(null)}
                    />
                  </div>
                );
              })}

              {/* Delete button */}
              <div className="w-8 shrink-0 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => removeRow(rowIdx)}
                  disabled={!!(field.minRows && rows.length <= field.minRows)}
                  className={`bg-transparent border-none cursor-pointer text-ink-muted p-1 flex items-center hover:text-red-600 transition-colors ${field.minRows && rows.length <= field.minRows ? "opacity-30" : ""}`}
                >
                  <i className="ti ti-x text-xs" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add row */}
      {(!field.maxRows || rows.length < field.maxRows) && (
        <button
          type="button"
          onClick={addRow}
          className="mt-2 flex items-center gap-[5px] bg-transparent border-none cursor-pointer text-xs tracking-widest text-ink-muted py-1 px-0 hover:text-ink transition-colors"
        >
          <i className="ti ti-plus text-xs" />
          {field.addLabel ?? "เพิ่มแถว"}
        </button>
      )}

      {field.error && (
        <span className="text-xs text-red-600 mt-1 block">
          {field.error}
        </span>
      )}
    </div>
  );
}
