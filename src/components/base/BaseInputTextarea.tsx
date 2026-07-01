export interface TextareaFieldDef {
  key: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  rows?: number;
  maxLength?: number;
  width?: "half" | "full";
  error?: string;
}

interface Props {
  field: TextareaFieldDef;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
}

export default function BaseInputTextarea({
  field,
  value,
  onChange,
  onBlur,
}: Props) {
  return (
    <div className={field.width === "half" ? "w-[49%]" : "w-full"}>
      <label
        htmlFor={field.key}
        className="block text-xs  uppercase text-ink-muted mb-1.5"
      >
        {field.label}
        {field.required && (
          <span className="text-red-600 font-bold ml-[3px]">*</span>
        )}
      </label>

      <textarea
        id={field.key}
        value={value}
        rows={field.rows ?? 3}
        placeholder={field.placeholder}
        disabled={field.disabled}
        readOnly={field.readonly}
        maxLength={field.maxLength}
        className={[
          "w-full px-[12px] py-[8px] text-sm text-ink outline-none resize-none border border-shizen-border font-[Inter,sans-serif]",
          field.error ? "border-red-300" : "border-shizen-border",
          field.disabled
            ? "bg-shizen-border cursor-not-allowed"
            : "bg-washi cursor-auto",
        ].join(" ")}
        style={{ borderWidth: "0.5px" }}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
      />

      {field.error && (
        <span className="text-xs text-red-600 mt-1 block">
          {field.error}
        </span>
      )}
    </div>
  );
}
