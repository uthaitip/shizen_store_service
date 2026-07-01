import { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { useMenu } from "../../hooks/useMenu";
import { MenuItem } from "../../lib/api";
import UserMenu from "./UserMenu";
import AdminMenu from "./AdminMenu";
import CartButton from "./CartButton";

function NavDropdown({
  item,
  currentPath,
}: {
  item: MenuItem;
  currentPath: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const active = currentPath.startsWith(item.to);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-1 text-sm bg-transparent border-none cursor-pointer transition-colors duration-150 p-0 ${active ? "text-ink font-medium" : "text-ink-muted font-normal hover:text-ink"}`}
      >
        {item.label}
        <i
          className={`ti ti-chevron-down text-xs transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 min-w-[160px] bg-washi border border-shizen-border shadow-lg z-50">
          {item.children?.map((child) => {
            const childActive = currentPath.startsWith(child.to);
            return (
              <Link
                key={child._id}
                to={child.to}
                onClick={() => setOpen(false)}
                className={`block px-4 py-2.5 text-sm no-underline transition-colors hover:bg-white ${childActive ? "text-ink font-medium" : "text-ink-muted"}`}
              >
                {child.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navLinks = useMenu();

  const handleLogout = () => {
    logout();
    navigate("/");
    setMobileOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-washi/90 backdrop-blur-sm border-b border-shizen-border">
      <div className="max-w-[1280px] mx-auto px-12 h-16 flex items-center">
        <Link
          to="/"
          className="shrink-0 no-underline font-shippori text-sm font-semibold text-ink tracking-wide"
        >
          自<span className="text-primary">然</span>
          <span className="font-sarabun text-sm font-medium ml-2 ">Shizen</span>
        </Link>

        <div className="hidden md:flex flex-1 justify-center gap-9">
          {navLinks.map((item) => {
            const hasChildren = (item.children?.length ?? 0) > 0;
            if (hasChildren) {
              return (
                <NavDropdown
                  key={item._id}
                  item={item}
                  currentPath={location.pathname}
                />
              );
            }
            const active = location.pathname.startsWith(item.to);
            return (
              <Link
                key={item._id}
                to={item.to}
                className={`text-sm no-underline transition-colors duration-150 hover:text-ink ${active ? "text-ink font-medium" : "text-ink-muted font-normal"}`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3 ml-auto">
          {!isAuthenticated && (
            <Link
              to="/login"
              className="hidden md:block text-sm uppercase no-underline text-ink-muted hover:text-ink transition-colors duration-150"
            >
              เข้าสู่ระบบ
            </Link>
          )}

          <CartButton />

          {isAuthenticated && user && (
            <div className="hidden md:block">
              {(user.role?.permissions?.length ?? 0) > 0 ? (
                <AdminMenu user={user} />
              ) : (
                <UserMenu user={user} />
              )}
            </div>
          )}

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden bg-transparent border-none cursor-pointer text-ink p-1"
            aria-label="เปิดเมนู"
          >
            <i className={`ti ${mobileOpen ? "ti-x" : "ti-menu-2"} text-2xl`} />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="px-6 pt-4 pb-5 border-t border-shizen-border">
          <div className="flex flex-col gap-4">
            {navLinks.map((item) => {
              const active = location.pathname.startsWith(item.to);
              const hasChildren = (item.children?.length ?? 0) > 0;
              return (
                <div key={item._id}>
                  {hasChildren ? (
                    <>
                      <span
                        className={`text-sm ${active ? "text-ink font-medium" : "text-ink-muted"}`}
                      >
                        {item.label}
                      </span>
                      <div className="flex flex-col gap-3 mt-2 pl-4 border-l border-shizen-border">
                        {item.children?.map((child) => (
                          <Link
                            key={child._id}
                            to={child.to}
                            onClick={() => setMobileOpen(false)}
                            className={`text-sm no-underline ${location.pathname.startsWith(child.to) ? "text-ink font-medium" : "text-ink-muted"}`}
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    </>
                  ) : (
                    <Link
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={`text-sm no-underline ${active ? "text-ink font-medium" : "text-ink-muted font-normal"}`}
                    >
                      {item.label}
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-shizen-border">
            {isAuthenticated ? (
              <>
                <span className="text-sm font-medium text-ink">
                  {user?.name}
                </span>
                <Link
                  to="/orders"
                  onClick={() => setMobileOpen(false)}
                  className="text-sm tracking-widest uppercase no-underline text-ink-muted"
                >
                  คำสั่งซื้อ
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-left bg-transparent border-none cursor-pointer text-sm tracking-widest uppercase p-0 text-[#993C1D]"
                >
                  ออกจากระบบ
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="text-sm tracking-widest uppercase no-underline text-ink-muted"
              >
                เข้าสู่ระบบ
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
