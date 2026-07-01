import { Suspense, useState, useEffect } from "react";
import {
  Link,
  NavLink,
  Navigate,
  Outlet,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { menuApi, type MenuItem } from "../../lib/api";
import PageLoader from "../../components/layout/PageLoader";
import GlobalLoader from "../../components/base/GlobalLoader";

const DEFAULT_NAV = [
  { icon: "ti-layout-dashboard", label: "แดชบอร์ด", to: "/cms", children: [] },
  { icon: "ti-package", label: "ออเดอร์", to: "/cms/orders", children: [] },
  { icon: "ti-tag", label: "สินค้า", to: "/cms/products", children: [] },
  { icon: "ti-users", label: "ผู้ใช้", to: "/cms/users", children: [] },
  { icon: "ti-shield-lock", label: "บทบาท", to: "/cms/roles", children: [] },
  { icon: "ti-layout", label: "หน้าร้าน", to: "/cms/storefront", children: [] },
  {
    icon: "ti-category",
    label: "หมวดหมู่",
    to: "/cms/settings/category",
    children: [],
  },
  {
    icon: "ti-truck",
    label: "การจัดส่ง",
    to: "/cms/settings/shipping",
    children: [],
  },
  {
    icon: "ti-credit-card",
    label: "ชำระเงิน",
    to: "/cms/settings/payment",
    children: [],
  },
  { icon: "ti-menu-2", label: "เมนู", to: "/cms/settings/menu", children: [] },
  {
    icon: "ti-shield-check",
    label: "สิทธิ์เมนู",
    to: "/cms/settings/permissions",
    children: [],
  },
];

const ICON_MAP: Record<string, string> = {
  "/cms": "ti-layout-dashboard",
  "/cms/orders": "ti-package",
  "/cms/products": "ti-tag",
  "/cms/users": "ti-users",
  "/cms/roles": "ti-shield-lock",
  "/cms/storefront": "ti-layout",
  "/cms/settings/category": "ti-category",
  "/cms/settings/shipping": "ti-truck",
  "/cms/settings/payment": "ti-credit-card",
  "/cms/settings/menu": "ti-menu-2",
  "/cms/settings/permissions": "ti-shield-check",
};

type NavNode = { icon: string; label: string; to: string; children: NavNode[] };

function toNavNode(item: MenuItem): NavNode {
  return {
    icon: ICON_MAP[item.to] ?? "ti-point",
    label: item.label,
    to: item.to,
    children: (item.children ?? []).filter((c) => c.visible).map(toNavNode),
  };
}

function SideNavItem({ item, pathname }: { item: NavNode; pathname: string }) {
  const hasChildren = item.children.length > 0;
  const childActive = item.children.some((c) => pathname.startsWith(c.to));
  const [open, setOpen] = useState(childActive);

  const activeParentCls = "bg-primary/10 text-primary font-semibold";
  const idleCls =
    "bg-transparent text-ink-muted hover:bg-gray-100 hover:text-ink";

  if (hasChildren) {
    return (
      <div className="px-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`flex items-center w-full gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors border-none cursor-pointer text-left ${childActive ? activeParentCls : idleCls}`}
        >
          <i className={`ti ${item.icon} text-base w-5 shrink-0`} />
          <span className="flex-1 line-clamp-1">{item.label}</span>
          <i
            className={`ti ti-chevron-right text-xs shrink-0 transition-transform duration-200 ${open ? "rotate-90" : ""}`}
          />
        </button>

        <ul
          className={`mt-1 mb-1 pl-3 ml-4 border-l border-shizen-border space-y-0.5 ${open ? "" : "hidden"}`}
        >
          {item.children.map((child) => (
            <li key={child.to}>
              <NavLink
                to={child.to}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-[7px] rounded-lg text-sm no-underline transition-colors line-clamp-1
                  ${isActive ? "text-primary font-semibold bg-primary/10" : "text-ink-muted hover:bg-gray-100 hover:text-ink"}`
                }
              >
                <i className="ti ti-chevron-right text-xs shrink-0" />
                <span className="line-clamp-1">{child.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="px-3">
      <NavLink
        to={item.to}
        end={item.to === "/cms"}
        className={({ isActive }) =>
          `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm no-underline transition-colors
          ${isActive ? "bg-primary/10 text-primary font-semibold" : "text-ink-muted hover:bg-gray-100 hover:text-ink"}`
        }
      >
        <i className={`ti ${item.icon} text-base w-5 shrink-0`} />
        <span className="line-clamp-1">{item.label}</span>
      </NavLink>
    </div>
  );
}

export default function CmsLayout() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(location.pathname)}`}
        replace
      />
    );
  }

  const hasAdminAccess = (user.role?.permissions?.length ?? 0) > 0;
  if (!hasAdminAccess) {
    return <Navigate to="/" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const [navTree, setNavTree] = useState<NavNode[]>(DEFAULT_NAV);

  useEffect(() => {
    menuApi
      .getAll()
      .then((all) => {
        const roleMenuIds = new Set(
          (user?.role?.menus ?? []).map((m) => String(m._id)),
        );
        const hasRoleMenus = roleMenuIds.size > 0;

        const roots = all
          .filter((m) => !m.parent && m.visible)
          .filter((m) => !hasRoleMenus || roleMenuIds.has(String(m._id)))
          .map(toNavNode);

        const unique = Array.from(new Map(roots.map((n) => [n.to, n])).values());
        setNavTree(unique.length > 0 ? unique : DEFAULT_NAV);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="flex min-h-screen bg-washi">
      {/* ── Sidebar ── */}
      <aside className="fixed left-0 top-0 bottom-0 w-56 bg-white border-r border-shizen-border flex flex-col z-20">
        {/* Logo */}
        <div className="px-5 pt-5 pb-4 border-b border-shizen-border">
          <Link to="/" className="no-underline block">
            <p className="font-shippori text-base font-semibold text-ink tracking-wider m-0">
              自<span className="text-primary">然</span>
              <span className="font-[Inter,sans-serif] text-xs font-medium  ml-[6px]">
                Shizen
              </span>
            </p>
          </Link>
          <div className="flex items-center gap-[6px] mt-[6px]">
            <span className="text-xs  uppercase px-[6px] py-[2px] bg-ink text-primary font-semibold">
              CMS
            </span>
            <span className="text-xs text-ink-muted tracking-widest">
              Owner Panel
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto pt-3 pb-2 space-y-0.5">
          {navTree.map((item) => (
            <SideNavItem
              key={item.to}
              item={item}
              pathname={location.pathname}
            />
          ))}

          <div className="h-[0.5px] bg-shizen-border my-3 mx-5" />

          <Link
            to="/"
            className="flex items-center gap-[10px] px-5 py-[10px] text-xs text-ink-muted no-underline hover:text-ink transition-colors"
          >
            <i className="ti ti-arrow-left text-sm w-[18px] shrink-0" />
            กลับหน้าร้าน
          </Link>
        </nav>

        {/* User + logout */}
        <div className="border-t border-shizen-border px-5 py-[14px]">
          <div className="flex items-center gap-[9px] mb-[10px]">
            <div className="w-[30px] h-[30px] rounded-full bg-primary flex items-center justify-center text-white text-xs font-semibold shrink-0">
              {user.initials}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-medium text-ink m-0 whitespace-nowrap overflow-hidden text-ellipsis">
                {user.name}
              </p>
              <p className="text-xs tracking-widest uppercase text-primary m-0">
                Admin
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full bg-transparent border-none cursor-pointer text-xs text-ink-muted p-0 hover:text-[#993C1D] transition-colors"
          >
            <i className="ti ti-logout text-sm" />
            ออกจากระบบ
          </button>
        </div>
      </aside>

      <GlobalLoader />

      {/* ── Main content ── */}
      <main className="ml-56 flex-1 min-w-0 min-h-screen">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
