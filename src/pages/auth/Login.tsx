import { useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { authApi } from "../../lib/api";
import { useAuthStore } from "../../store/authStore";
import BaseInputField from "../../components/base/BaseInputField";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/";

  const resolveNav = (permissions: string[] | undefined) => {
    const hasAdmin = (permissions?.length ?? 0) > 0;
    if (hasAdmin && redirectTo.startsWith("/cms")) return redirectTo;
    if (hasAdmin) return "/cms";
    return "/";
  };

  const handleMockLogin = async (role: "user" | "admin") => {
    setLoading(true);
    setError("");
    try {
      const creds =
        role === "admin"
          ? {
              email: import.meta.env.VITE_DEMO_ADMIN_EMAIL ?? "",
              password: import.meta.env.VITE_DEMO_ADMIN_PASSWORD ?? "",
            }
          : {
              email: import.meta.env.VITE_DEMO_USER_EMAIL ?? "",
              password: import.meta.env.VITE_DEMO_USER_PASSWORD ?? "",
            };
      const res = await authApi.login(creds.email, creds.password);
      login(res.user, res.token);
      navigate(resolveNav(res.user.role?.permissions));
    } catch {
      setError("ไม่สามารถเข้าสู่ระบบ mock ได้");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await authApi.login(email, password);
      login(res.user, res.token);
      navigate(resolveNav(res.user.role?.permissions));
    } catch {
      setError("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
    } finally {
      setLoading(false);
    }
  };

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
            おかえりなさい · Welcome Back
          </p>
          <h2 className="font-shippori text-4xl lg:text-5xl leading-snug mb-4 text-washi">
            ยินดีต้อนรับ
            <br />
            กลับมา
          </h2>
          <p className="text-sm leading-relaxed max-w-xs text-ink-muted">
            เข้าสู่ระบบเพื่อดูคำสั่งซื้อ ติดตามพัสดุ
            และค้นพบสินค้าใหม่จากคอลเลกชัน 2025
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

          <h1 className="font-shippori text-3xl mb-1 text-ink">เข้าสู่ระบบ</h1>
          <p className="text-sm mb-8 text-ink-muted">
            กรอกข้อมูลเพื่อเข้าถึงบัญชีของคุณ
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

          <form onSubmit={handleSubmit} className="space-y-5">
            <BaseInputField
              field={{
                key: "email",
                label: "Email",
                type: "email",
                placeholder: "you@example.com",
                required: true,
              }}
              value={email}
              onChange={setEmail}
            />

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs  uppercase text-ink-muted">
                  Password{" "}
                  <span className="text-red-600 font-bold ml-[3px]">*</span>
                </label>
                <a href="#" className="text-xs text-primary">
                  ลืมรหัสผ่าน?
                </a>
              </div>
              <BaseInputField
                field={{
                  key: "password",
                  type: showPassword ? "text" : "password",
                  placeholder: "••••••••",
                  required: true,
                  suffixIcon: showPassword ? "ti-eye-off" : "ti-eye",
                }}
                value={password}
                onChange={setPassword}
                onSuffixClick={() => setShowPassword((v) => !v)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full text-xs  uppercase py-3 flex items-center justify-center gap-2 transition-colors duration-200 bg-ink text-washi hover:bg-ink-soft disabled:opacity-50 disabled:cursor-not-allowed"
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
              {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
            </button>
          </form>

          <p className="mt-8 text-center text-xs tracking-wide text-ink-muted">
            ยังไม่มีบัญชี?{" "}
            <Link to="/register" className="font-medium text-primary">
              สมัครสมาชิก
            </Link>
          </p>

          {/* ── Dev mock login ── */}
          <div className="mt-8 pt-8 flex flex-col gap-2 border-t border-shizen-border">
            <p className="text-center text-xs  uppercase mb-1 text-shizen-border">
              Dev · Mock
            </p>
            <button
              type="button"
              onClick={() => handleMockLogin("user")}
              className="w-full py-2.5 text-xs  uppercase border border-shizen-border text-ink-muted transition-colors duration-200 hover:border-primary hover:text-primary"
            >
              ทดลองใช้งาน (User)
            </button>
            <button
              type="button"
              onClick={() => handleMockLogin("admin")}
              className="w-full py-2.5 text-xs  uppercase border border-shizen-border text-ink-muted transition-colors duration-200 hover:border-primary hover:text-primary"
            >
              ทดลองใช้งาน (Admin)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
