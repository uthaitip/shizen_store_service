import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authApi } from "../../lib/api";
import { useAuthStore } from "../../store/authStore";
import BaseInputField from "../../components/base/BaseInputField";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const set = (field: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) {
      setError("รหัสผ่านไม่ตรงกัน");
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.register(form.name, form.email, form.password);
      login(res.user, res.token);
      navigate("/");
    } catch (err: any) {
      setError(
        err.response?.data?.message ?? "สมัครสมาชิกไม่สำเร็จ กรุณาลองใหม่",
      );
    } finally {
      setLoading(false);
    }
  };

  const passwordMismatch = !!form.confirm && form.confirm !== form.password;

  return (
    <div className="min-h-screen flex">
      {/* ── Left panel — dark ink ── */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-14 bg-ink">
        <Link to="/" className="flex items-baseline gap-1.5">
          <span className="font-shippori text-2xl font-semibold text-primary">
            自然
          </span>
          <span className="text-sm font-medium  uppercase text-washi">
            Shizen
          </span>
        </Link>

        <div>
          <p className="text-xs tracking-widest uppercase mb-5 text-primary">
            はじめまして · Hello
          </p>
          <h2 className="font-shippori text-4xl lg:text-5xl leading-snug mb-4 text-washi">
            เริ่มต้น
            <br />
            การเดินทาง
          </h2>
          <p className="text-sm leading-relaxed max-w-xs text-ink-muted">
            สร้างบัญชีเพื่อเข้าถึงงานหัตถกรรมญี่ปุ่นที่คัดสรร
            และสัมผัสประสบการณ์การช้อปแบบ Wabi-Sabi
          </p>
        </div>

        <p className="text-xs tracking-wide text-ink-muted">
          © 2025 自然 Shizen. All rights reserved.
        </p>
      </div>

      {/* ── Right panel — washi ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-washi">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="lg:hidden mb-10 flex items-baseline gap-1.5">
            <span className="font-shippori text-2xl font-semibold text-primary">
              自然
            </span>
            <span className="text-sm font-medium  uppercase text-ink">
              Shizen
            </span>
          </div>

          <h1 className="font-shippori text-3xl mb-1 text-ink">สมัครสมาชิก</h1>
          <p className="text-sm mb-8 text-ink-muted">
            กรอกข้อมูลเพื่อเริ่มต้นใช้งาน
          </p>

          {error && (
            <div className="flex items-center gap-2 border border-red-200 bg-red-50 text-red-600 text-sm px-4 py-3 mb-6">
              <svg
                className="w-4 h-4 shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <BaseInputField
              field={{
                key: "name",
                label: "Full Name",
                type: "text",
                placeholder: "ชื่อ-นามสกุล",
                required: true,
              }}
              value={form.name}
              onChange={set("name")}
            />

            <BaseInputField
              field={{
                key: "email",
                label: "Email",
                type: "email",
                placeholder: "you@example.com",
                required: true,
              }}
              value={form.email}
              onChange={set("email")}
            />

            <BaseInputField
              field={{
                key: "password",
                label: "Password",
                type: showPassword ? "text" : "password",
                placeholder: "อย่างน้อย 8 ตัวอักษร",
                required: true,
                suffixIcon: showPassword ? "ti-eye-off" : "ti-eye",
              }}
              value={form.password}
              onChange={set("password")}
              onSuffixClick={() => setShowPassword((v) => !v)}
            />

            <BaseInputField
              field={{
                key: "confirm",
                label: "Confirm Password",
                type: showPassword ? "text" : "password",
                placeholder: "••••••••",
                required: true,
                error: passwordMismatch ? "รหัสผ่านไม่ตรงกัน" : undefined,
              }}
              value={form.confirm}
              onChange={set("confirm")}
            />

            <button
              type="submit"
              disabled={loading || passwordMismatch}
              className="w-full text-xs  uppercase py-3 flex items-center justify-center gap-2 transition-colors duration-200 bg-ink text-washi hover:bg-ink-soft disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {loading && (
                <svg
                  className="animate-spin w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  />
                </svg>
              )}
              {loading ? "กำลังสมัครสมาชิก..." : "สมัครสมาชิก"}
            </button>
          </form>

          <p className="mt-8 text-center text-xs tracking-wide text-ink-muted">
            มีบัญชีอยู่แล้ว?{" "}
            <Link to="/login" className="font-medium text-primary">
              เข้าสู่ระบบ
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
