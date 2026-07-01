import { useState, useEffect, useRef, useCallback } from "react";
import { geoApi, GeoProvince, GeoAmphoe, GeoTambon } from "../../lib/api";

function useDebounced<A extends unknown[]>(
  fn: (...args: A) => void,
  ms: number,
) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  return useCallback(
    (...args: A) => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => fn(...args), ms);
    },
    [fn, ms],
  );
}

export interface ThaiAddressValue {
  houseNo: string;
  moo: string;
  village: string;
  provinceId: number | null;
  province: string;
  districtId: number | null;
  district: string;
  subdistrictId: number | null;
  subdistrict: string;
  zipCode: string;
}

export const EMPTY_ADDRESS: ThaiAddressValue = {
  houseNo: "",
  moo: "",
  village: "",
  provinceId: null,
  province: "",
  districtId: null,
  district: "",
  subdistrictId: null,
  subdistrict: "",
  zipCode: "",
};

interface ComboProps {
  label: string;
  placeholder: string;
  value: string;
  options: { id: number; nameTh: string }[];
  disabled?: boolean;
  loading?: boolean;
  onSearch: (q: string) => void;
  onSelect: (id: number, name: string) => void;
  onClear: () => void;
}

function Combobox({
  label,
  placeholder,
  value,
  options,
  disabled,
  loading,
  onSearch,
  onSelect,
  onClear,
}: ComboProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  const debouncedSearch = useDebounced(onSearch, 300);

  useEffect(() => {
    if (!value) setQuery("");
  }, [value]);

  useEffect(() => {
    const handleOut = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        if (query && !value) setQuery("");
      }
    };
    document.addEventListener("mousedown", handleOut);
    return () => document.removeEventListener("mousedown", handleOut);
  }, [query, value]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setQuery(q);
    debouncedSearch(q);
    setOpen(true);
  };

  const handleFocus = () => {
    if (!value) onSearch(query);
    setOpen(true);
  };

  const handleSelect = (id: number, name: string) => {
    setQuery("");
    setOpen(false);
    onSelect(id, name);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setQuery("");
    setOpen(false);
    onClear();
  };

  const displayText = value || query;

  return (
    <div className="w-full" ref={ref}>
      <label className="block text-xs  uppercase text-ink-muted mb-1.5">
        {label}
      </label>
      <div className="relative">
        <input
          type="text"
          value={displayText}
          placeholder={disabled ? "—" : placeholder}
          disabled={disabled}
          onFocus={handleFocus}
          onChange={handleInput}
          className={[
            "w-full text-xs outline-none border transition-[border-color] duration-150",
            "focus:border-primary focus:ring-1 focus:ring-primary px-[12px] py-[8px] pr-[30px]",
            disabled
              ? "bg-shizen-border cursor-not-allowed text-ink-muted"
              : "bg-washi text-ink",
            "border-shizen-border",
          ].join(" ")}
          style={{ borderWidth: "0.5px" }}
        />

        {value ? (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-[8px] top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink bg-transparent border-none cursor-pointer p-0"
          >
            <i className="ti ti-x text-xs" />
          </button>
        ) : loading ? (
          <i className="ti ti-loader-2 absolute right-[8px] top-1/2 -translate-y-1/2 text-xs text-ink-muted pointer-events-none animate-spin" />
        ) : (
          <i className="ti ti-chevron-down absolute right-[8px] top-1/2 -translate-y-1/2 text-xs text-ink-muted pointer-events-none" />
        )}

        {open && (
          <div
            className="absolute top-full left-0 right-0 z-30 bg-white border border-shizen-border border-t-0 max-h-[200px] overflow-y-auto shadow-lg"
            style={{ borderWidth: "0.5px" }}
          >
            {loading ? (
              <div className="px-[12px] py-[10px] text-xs text-ink-muted">
                กำลังโหลด...
              </div>
            ) : options.length === 0 ? (
              <div className="px-[12px] py-[10px] text-xs text-ink-muted">
                ไม่พบข้อมูล
              </div>
            ) : (
              options.map((o) => (
                <div
                  key={o.id}
                  onMouseDown={() => handleSelect(o.id, o.nameTh)}
                  className="px-[12px] py-[8px] text-xs cursor-pointer hover:bg-washi text-ink border-b border-shizen-border"
                  style={{ borderBottomWidth: "0.5px" }}
                >
                  {o.nameTh}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

interface TambonComboProps {
  value: ThaiAddressValue;
  onSelect: (t: GeoTambon) => void;
  onClear: () => void;
}

function TambonCombo({ value, onSelect, onClear }: TambonComboProps) {
  const [options, setOptions] = useState<GeoTambon[]>([]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!value.subdistrict) setQuery("");
  }, [value.subdistrict]);

  useEffect(() => {
    const handleOut = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        if (query && !value.subdistrict) setQuery("");
      }
    };
    document.addEventListener("mousedown", handleOut);
    return () => document.removeEventListener("mousedown", handleOut);
  }, [query, value.subdistrict]);

  const search = useCallback(
    async (q: string) => {
      if (!q && !value.districtId && !value.provinceId) {
        setOptions([]);
        return;
      }
      setLoading(true);
      try {
        const r = await geoApi.tambons({
          search: q || undefined,
          amphoeId: value.districtId ?? undefined,
          provinceId: value.provinceId ?? undefined,
        });
        setOptions(r.data);
      } finally {
        setLoading(false);
      }
    },
    [value.districtId, value.provinceId],
  );

  const debouncedSearch = useDebounced(search, 350);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setQuery(q);
    setLoading(true);
    debouncedSearch(q);
    setOpen(true);
  };

  const handleFocus = () => {
    search(query);
    setOpen(true);
  };

  const handleSelect = (t: GeoTambon) => {
    setQuery("");
    setOpen(false);
    onSelect(t);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setQuery("");
    setOpen(false);
    onClear();
  };

  const displayText = value.subdistrict || query;

  return (
    <div className="w-full" ref={ref}>
      <label className="block text-xs  uppercase text-ink-muted mb-1.5">
        ตำบล / แขวง
      </label>
      <div className="relative">
        <input
          type="text"
          value={displayText}
          placeholder="พิมพ์ชื่อตำบล / แขวง..."
          onFocus={handleFocus}
          onChange={handleInput}
          className="w-full text-xs text-ink bg-washi outline-none border border-shizen-border focus:border-primary focus:ring-1 focus:ring-primary px-[12px] py-[8px] pr-[30px] transition-[border-color] duration-150"
          style={{ borderWidth: "0.5px" }}
        />

        {value.subdistrict ? (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-[8px] top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink bg-transparent border-none cursor-pointer p-0"
          >
            <i className="ti ti-x text-xs" />
          </button>
        ) : loading ? (
          <i className="ti ti-loader-2 absolute right-[8px] top-1/2 -translate-y-1/2 text-xs text-ink-muted pointer-events-none animate-spin" />
        ) : (
          <i className="ti ti-search absolute right-[8px] top-1/2 -translate-y-1/2 text-xs text-ink-muted pointer-events-none" />
        )}

        {open && (
          <div
            className="absolute top-full left-0 right-0 z-30 bg-white border border-shizen-border border-t-0 max-h-[220px] overflow-y-auto shadow-lg"
            style={{ borderWidth: "0.5px", minWidth: "280px" }}
          >
            {loading ? (
              <div className="px-[12px] py-[10px] text-xs text-ink-muted">
                กำลังค้นหา...
              </div>
            ) : options.length === 0 ? (
              <div className="px-[12px] py-[10px] text-xs text-ink-muted">
                {query.length < 1 ? "พิมพ์เพื่อค้นหาตำบล" : "ไม่พบตำบลที่ค้นหา"}
              </div>
            ) : (
              options.map((t) => (
                <div
                  key={t.id}
                  onMouseDown={() => handleSelect(t)}
                  className="px-[12px] py-[8px] cursor-pointer hover:bg-washi border-b border-shizen-border"
                  style={{ borderBottomWidth: "0.5px" }}
                >
                  <span className="text-xs text-ink">{t.nameTh}</span>
                  <span className="text-xs text-ink-muted ml-2">
                    {t.amphoeName} · {t.provinceName}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

interface Props {
  value: ThaiAddressValue;
  onChange: (v: ThaiAddressValue) => void;
}

export default function ThaiAddressInput({ value, onChange }: Props) {
  const [provinces, setProvinces] = useState<GeoProvince[]>([]);
  const [amphoes, setAmphoes] = useState<GeoAmphoe[]>([]);
  const [loadingA, setLoadingA] = useState(false);

  const searchProvinces = useCallback(async (q: string) => {
    const r = await geoApi.provinces(q ? { search: q } : undefined);
    setProvinces(r.data);
  }, []);

  const searchAmphoes = useCallback(
    async (q: string) => {
      if (!value.provinceId) return;
      const r = await geoApi.amphoes(
        value.provinceId,
        q ? { search: q } : undefined,
      );
      setAmphoes(r.data);
    },
    [value.provinceId],
  );

  useEffect(() => {
    if (!value.provinceId) {
      setAmphoes([]);
      return;
    }
    setLoadingA(true);
    geoApi
      .amphoes(value.provinceId)
      .then((r) => setAmphoes(r.data))
      .finally(() => setLoadingA(false));
  }, [value.provinceId]);

  const set = (patch: Partial<ThaiAddressValue>) =>
    onChange({ ...value, ...patch });

  const selectProvince = (id: number, name: string) =>
    onChange({
      ...value,
      provinceId: id,
      province: name,
      districtId: null,
      district: "",
      subdistrictId: null,
      subdistrict: "",
      zipCode: "",
    });

  const clearProvince = () =>
    onChange({
      ...value,
      provinceId: null,
      province: "",
      districtId: null,
      district: "",
      subdistrictId: null,
      subdistrict: "",
      zipCode: "",
    });

  const selectDistrict = (id: number, name: string) =>
    onChange({
      ...value,
      districtId: id,
      district: name,
      subdistrictId: null,
      subdistrict: "",
      zipCode: "",
    });

  const clearDistrict = () =>
    set({
      districtId: null,
      district: "",
      subdistrictId: null,
      subdistrict: "",
      zipCode: "",
    });

  const selectTambon = (t: GeoTambon) =>
    onChange({
      ...value,
      subdistrictId: t.id,
      subdistrict: t.nameTh,
      districtId: t.amphoeId,
      district: t.amphoeName,
      provinceId: t.provinceId,
      province: t.provinceName,
      zipCode: t.zipCode,
    });

  const clearTambon = () =>
    set({ subdistrictId: null, subdistrict: "", zipCode: "" });

  return (
    <div className="flex flex-col gap-5">
      {/* Row 1: บ้านเลขที่ หมู่ที่ หมู่บ้าน */}
      <div className="grid grid-cols-3 gap-5">
        {(
          [
            { key: "houseNo", label: "บ้านเลขที่", placeholder: "123/4" },
            { key: "moo", label: "หมู่ที่", placeholder: "5" },
            { key: "village", label: "หมู่บ้าน", placeholder: "ชื่อหมู่บ้าน" },
          ] as const
        ).map(({ key, label, placeholder }) => (
          <div key={key} className="w-full">
            <label className="block text-xs  uppercase text-ink-muted mb-1.5">
              {label}
            </label>
            <input
              type="text"
              value={value[key]}
              placeholder={placeholder}
              onChange={(e) => set({ [key]: e.target.value })}
              className="w-full text-xs text-ink bg-washi outline-none border border-shizen-border focus:border-primary focus:ring-1 focus:ring-primary px-[12px] py-[8px] transition-[border-color] duration-150"
              style={{ borderWidth: "0.5px" }}
            />
          </div>
        ))}
      </div>

      {/* Row 2: ตำบล อำเภอ */}
      <div className="grid grid-cols-2 gap-5">
        <TambonCombo
          value={value}
          onSelect={selectTambon}
          onClear={clearTambon}
        />
        <Combobox
          label="อำเภอ / เขต"
          placeholder="พิมพ์ชื่ออำเภอ..."
          value={value.district}
          options={amphoes}
          disabled={!value.provinceId}
          loading={loadingA}
          onSearch={searchAmphoes}
          onSelect={selectDistrict}
          onClear={clearDistrict}
        />
      </div>

      {/* Row 3: จังหวัด รหัสไปรษณีย์ */}
      <div className="grid grid-cols-2 gap-5">
        <Combobox
          label="จังหวัด"
          placeholder="พิมพ์ชื่อจังหวัด..."
          value={value.province}
          options={provinces}
          onSearch={searchProvinces}
          onSelect={selectProvince}
          onClear={clearProvince}
        />
        <div className="w-full">
          <label className="block text-xs  uppercase text-ink-muted mb-1.5">
            รหัสไปรษณีย์
          </label>
          <input
            type="text"
            value={value.zipCode}
            readOnly
            placeholder="กรอกอัตโนมัติ"
            className="w-full text-xs text-ink bg-shizen-border outline-none border border-shizen-border px-[12px] py-[8px] cursor-not-allowed"
            style={{ borderWidth: "0.5px" }}
          />
        </div>
      </div>
    </div>
  );
}
