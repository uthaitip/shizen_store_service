import { useState, useMemo, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useFetch } from "../../../lib/apiFetch";
import { roleApi, authApi, cmsUserApi } from "../../../lib/api";
import BaseInputField from "../../../components/base/BaseInputField";
import BaseInputDropdown from "../../../components/base/BaseInputDropdown";
import BaseImageUpload from "../../../components/base/BaseImageUpload";
import ThaiAddressInput, {
  ThaiAddressValue,
  EMPTY_ADDRESS,
} from "../../../components/base/ThaiAddressInput";

function calcAge(birthDate: string): number | null {
  if (!birthDate) return null;
  const diff = Date.now() - new Date(birthDate).getTime();
  const age = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
  return age >= 0 ? age : null;
}

export default function CreateUser() {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;

  const { data: rolesData } = useFetch(() => roleApi.list());
  const roles = (rolesData?.data ?? []).map((r) => ({
    _id: r._id,
    name: r.name,
  }));

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [roleId, setRoleId] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [currentAvatar, setCurrentAvatar] = useState("");

  const [address, setAddress] = useState<ThaiAddressValue>(EMPTY_ADDRESS);

  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [initLoading, setInitLoading] = useState(isEdit);

  const age = useMemo(() => calcAge(birthDate), [birthDate]);

  useEffect(() => {
    if (!id) return;
    setInitLoading(true);
    cmsUserApi
      .get(id)
      .then((user) => {
        const parts = user.name.split(" ");
        setFirstName(parts[0] ?? "");
        setLastName(parts.slice(1).join(" "));
        setEmail(user.email);
        setRoleId(user.role._id);
        setPhone(user.phone ?? "");
        setBirthDate(user.birthDate ? user.birthDate.slice(0, 10) : "");
        setCurrentAvatar(user.avatar ?? "");

        const addr = user.addresses?.[0];
        if (addr) {
          setAddress({
            houseNo: addr.houseNo ?? "",
            moo: addr.moo ?? "",
            village: addr.village ?? "",
            subdistrictId: null,
            subdistrict: addr.subdistrict ?? "",
            districtId: null,
            district: addr.district ?? "",
            provinceId: null,
            province: addr.province ?? "",
            zipCode: addr.zipCode ?? "",
          });
        }
      })
      .catch(() => setError("ไม่พบข้อมูลผู้ใช้"))
      .finally(() => setInitLoading(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();

      const addressPayload = {
        houseNo: address.houseNo || undefined,
        moo: address.moo || undefined,
        village: address.village || undefined,
        subdistrict: address.subdistrict || undefined,
        district: address.district || undefined,
        province: address.province || undefined,
        zipCode: address.zipCode || undefined,
      };
      const hasAddress = Object.values(addressPayload).some(Boolean);

      let userId = id;

      if (isEdit) {
        await cmsUserApi.update(id!, {
          name: fullName || undefined,
          email: email || undefined,
          phone,
          birthDate: birthDate || undefined,
          role: roleId || undefined,
          password: password || undefined,
          address: hasAddress ? addressPayload : undefined,
        });
      } else {
        const { user } = await authApi.register(
          fullName,
          email,
          password,
          roleId || undefined,
          phone || undefined,
          birthDate || undefined,
          hasAddress ? addressPayload : undefined,
        );
        userId = user._id;
      }

      if (avatarFile && userId) {
        try {
          const form = new FormData();
          form.append("avatar", avatarFile);
          await cmsUserApi.updateAvatar(userId, form);
        } catch {
          /* avatar failure is non-fatal */
        }
      }

      navigate("/cms/users");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "เกิดข้อผิดพลาด";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (initLoading) {
    return (
      <div className="min-h-full flex items-center justify-center">
        <i className="ti ti-loader-2 animate-spin text-2xl text-ink-muted" />
      </div>
    );
  }

  return (
    <div className="min-h-full flex flex-col">
      {/* Header */}
      <div className="px-8 pt-7 pb-5 bg-white border-b-[0.5px] border-shizen-border flex items-center gap-4 flex-shrink-0">
        <button
          onClick={() => navigate("/cms/users")}
          className="w-8 h-8 flex items-center justify-center bg-transparent border-none cursor-pointer text-ink-muted hover:text-ink transition-colors"
        >
          <i className="ti ti-arrow-left text-base" />
        </button>
        <div>
          <p className="text-xs tracking-widest uppercase text-primary m-0 mb-1">
            CMS · Users
          </p>
          <h1 className="font-shippori text-2xl text-ink m-0">
            {isEdit ? "แก้ไขผู้ใช้" : "เพิ่มผู้ใช้ใหม่"}
          </h1>
        </div>
      </div>

      {/* Content */}
      <form onSubmit={handleSubmit} className="flex-1 p-8 flex flex-col gap-6">
        {/* Section: ข้อมูลส่วนตัว */}
        <div className="bg-white border-[0.5px] border-shizen-border">
          <div className="px-6 py-4 border-b-[0.5px] border-shizen-border">
            <p className="text-xs  uppercase text-ink-muted m-0">
              ข้อมูลส่วนตัว
            </p>
          </div>
          <div className="p-6 flex flex-col gap-5">
            <BaseImageUpload
              label="รูปโปรไฟล์"
              value={avatarFile}
              onChange={setAvatarFile}
              currentUrl={currentAvatar}
            />

            <div className="grid grid-cols-2 gap-5">
              <BaseInputField
                field={{
                  key: "firstName",
                  label: "ชื่อ",
                  required: true,
                  placeholder: "สมชาย",
                }}
                value={firstName}
                onChange={setFirstName}
                autoFocus
              />
              <BaseInputField
                field={{
                  key: "lastName",
                  label: "นามสกุล",
                  required: true,
                  placeholder: "ดีมาก",
                }}
                value={lastName}
                onChange={setLastName}
              />
              <BaseInputField
                field={{
                  key: "email",
                  label: "อีเมล",
                  type: "email",
                  required: true,
                  placeholder: "user@example.com",
                }}
                value={email}
                onChange={setEmail}
              />
              <BaseInputDropdown
                field={{
                  key: "role",
                  label: "บทบาท",
                  placeholder: "เลือกบทบาท (ค่าเริ่มต้น: customer)",
                  options: roles.map((r) => ({ value: r._id, label: r.name })),
                }}
                value={roleId}
                onChange={(v) => setRoleId(String(v))}
              />
              <BaseInputField
                field={{
                  key: "phone",
                  label: "เบอร์โทรศัพท์",
                  type: "tel",
                  placeholder: "08X-XXX-XXXX",
                }}
                value={phone}
                onChange={setPhone}
              />
              <div className="flex gap-3">
                <div className="flex-1">
                  <BaseInputField
                    field={{
                      key: "birthDate",
                      label: "วันเดือนปีเกิด",
                      type: "date",
                      max: new Date().toISOString().split("T")[0],
                    }}
                    value={birthDate}
                    onChange={setBirthDate}
                  />
                </div>
                <div className="w-[90px]">
                  <label className="block text-xs  uppercase text-ink-muted mb-1.5">
                    อายุ
                  </label>
                  <div className="w-full px-[12px] py-[8px] text-xs text-ink bg-shizen-border border-[0.5px] border-shizen-border flex items-center">
                    {age !== null ? (
                      `${age} ปี`
                    ) : (
                      <span className="text-ink-muted">—</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section: ที่อยู่ */}
        <div className="bg-white border-[0.5px] border-shizen-border">
          <div className="px-6 py-4 border-b-[0.5px] border-shizen-border">
            <p className="text-xs  uppercase text-ink-muted m-0">ที่อยู่</p>
          </div>
          <div className="p-6">
            <ThaiAddressInput value={address} onChange={setAddress} />
          </div>
        </div>

        {/* Section: ความปลอดภัย */}
        <div className="bg-white border-[0.5px] border-shizen-border">
          <div className="px-6 py-4 border-b-[0.5px] border-shizen-border">
            <p className="text-xs  uppercase text-ink-muted m-0">
              ความปลอดภัย
            </p>
          </div>
          <div className="p-6 grid grid-cols-2 gap-5">
            <BaseInputField
              field={{
                key: "password",
                label: isEdit ? "รหัสผ่านใหม่" : "รหัสผ่าน",
                type: "password",
                required: !isEdit,
                placeholder: isEdit
                  ? "ปล่อยว่างถ้าไม่ต้องการเปลี่ยน"
                  : "อย่างน้อย 6 ตัวอักษร",
              }}
              value={password}
              onChange={setPassword}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-[10px] text-xs  uppercase bg-ink text-washi border-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading
              ? isEdit
                ? "กำลังบันทึก..."
                : "กำลังสร้าง..."
              : isEdit
                ? "บันทึก"
                : "สร้างบัญชี"}
          </button>
          <button
            type="button"
            onClick={() => navigate("/cms/users")}
            className="px-6 py-[10px] text-xs bg-transparent text-ink-muted cursor-pointer border-[0.5px] border-shizen-border"
          >
            ยกเลิก
          </button>
          {error && <p className="text-xs text-red-600 m-0">{error}</p>}
        </div>
      </form>
    </div>
  );
}
