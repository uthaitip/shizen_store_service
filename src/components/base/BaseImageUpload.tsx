import { useRef } from "react";

interface Props {
  label?: string;
  value: File | null;
  onChange: (file: File | null) => void;
  currentUrl?: string;
}

export default function BaseImageUpload({
  label,
  value,
  onChange,
  currentUrl,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const preview = value ? URL.createObjectURL(value) : currentUrl || null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    onChange(file);
    e.target.value = "";
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-xs  uppercase text-ink-muted mb-1.5">
          {label}
        </label>
      )}

      <div className="flex items-center gap-4">
        {/* Preview circle */}
        <div
          className="w-16 h-16 rounded-full shrink-0 overflow-hidden bg-shizen-border border border-shizen-border flex items-center justify-center cursor-pointer"
          style={{ borderWidth: "0.5px" }}
          onClick={() => inputRef.current?.click()}
        >
          {preview ? (
            <img
              src={preview}
              alt="avatar"
              className="w-full h-full object-cover"
            />
          ) : (
            <i className="ti ti-user text-2xl text-ink-muted" />
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="px-4 py-[7px] text-xs tracking-widest uppercase bg-transparent cursor-pointer text-ink border border-shizen-border"
            style={{ borderWidth: "0.5px" }}
          >
            <i className="ti ti-upload text-xs mr-1.5" />
            {value ? "เปลี่ยนรูป" : "อัพโหลดรูป"}
          </button>
          {value && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-ink-muted truncate max-w-[160px]">
                {value.name}
              </span>
              <button
                type="button"
                onClick={() => onChange(null)}
                className="text-ink-muted hover:text-red-600 bg-transparent border-none cursor-pointer p-0"
              >
                <i className="ti ti-x text-xs" />
              </button>
            </div>
          )}
          <p className="text-xs text-ink-muted m-0">
            JPG, PNG, WEBP · สูงสุด 5MB
          </p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        className="hidden"
        onChange={handleChange}
      />
    </div>
  );
}
