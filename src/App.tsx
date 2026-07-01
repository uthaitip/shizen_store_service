import { lazy, Suspense } from 'react'
import { Routes, Route, Outlet } from 'react-router-dom'
import Navbar from './components/layout/Navbar'
import CartDrawer from './components/layout/CartDrawer'
import PrivateRoute from './components/layout/PrivateRoute'
import PageLoader from './components/layout/PageLoader'
import { useStorefrontInit } from './hooks/useStorefrontInit'
import { useAuthInit } from './hooks/useAuthInit'

const Home        = lazy(() => import('./pages/Home'))
const ProductList = lazy(() => import('./pages/products/ProductList'))
const ProductDetail = lazy(() => import('./pages/products/ProductDetail'))
const Cart        = lazy(() => import('./pages/cart/Cart'))
const Checkout    = lazy(() => import('./pages/cart/Checkout'))
const Orders      = lazy(() => import('./pages/orders/Orders'))
const Login       = lazy(() => import('./pages/auth/Login'))
const Register    = lazy(() => import('./pages/auth/Register'))
const About       = lazy(() => import('./pages/About'))
const Collections  = lazy(() => import('./pages/Collections'))
const CmsLayout    = lazy(() => import('./pages/cms/CmsLayout'))
const CmsDashboard = lazy(() => import('./pages/cms/Dashboard'))
const CmsOrders    = lazy(() => import('./pages/cms/Orders'))
const CmsProducts  = lazy(() => import('./pages/cms/Products'))
const CmsUsers      = lazy(() => import('./pages/cms/Users'))
const CmsCreateUser = lazy(() => import('./pages/cms/users/CreateUser'))
const CmsRoles       = lazy(() => import('./pages/cms/Roles'))
const CmsStorefront       = lazy(() => import('./pages/cms/CmsStorefront'))
const CmsSettingsCategory = lazy(() => import('./pages/cms/settings/CategorySettings'))
const CmsSettingsShipping = lazy(() => import('./pages/cms/settings/ShippingSettings'))
const CmsSettingsPayment  = lazy(() => import('./pages/cms/settings/PaymentSettings'))
const CmsMenuSettings     = lazy(() => import('./pages/cms/settings/MenuSettings'))
const CmsRoleMenuMatrix   = lazy(() => import('./pages/cms/settings/RoleMenuMatrix'))

function HomeLayout() {
  const { loading } = useStorefrontInit()
  return (
    <div className="min-h-screen bg-washi">
      <Navbar />
      <CartDrawer />
      {loading ? <PageLoader /> : <Outlet />}
    </div>
  )
}

function MainLayout() {
  return (
    <div className="min-h-screen bg-washi">
      <Navbar />
      <CartDrawer />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Outlet />
      </main>
    </div>
  )
}

function AuthLayout() {
  return (
    <div className="min-h-screen bg-washi">
      <Outlet />
    </div>
  )
}

export default function App() {
  useAuthInit()

  return (
    <Suspense fallback={<PageLoader />}>
    <Routes>
      <Route element={<HomeLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/collections" element={<Collections />} />
      </Route>

      <Route element={<MainLayout />}>
        <Route path="/products" element={<ProductList />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route element={<PrivateRoute />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
        </Route>
      </Route>

      <Route element={<CmsLayout />}>
        <Route path="/cms" element={<CmsDashboard />} />
        <Route path="/cms/orders" element={<CmsOrders />} />
        <Route path="/cms/products" element={<CmsProducts />} />
        <Route path="/cms/users" element={<CmsUsers />} />
        <Route path="/cms/users/create" element={<CmsCreateUser />} />
        <Route path="/cms/users/:id/edit" element={<CmsCreateUser />} />
        <Route path="/cms/roles" element={<CmsRoles />} />
        <Route path="/cms/storefront" element={<CmsStorefront />} />
        <Route path="/cms/settings/category" element={<CmsSettingsCategory />} />
        <Route path="/cms/settings/shipping" element={<CmsSettingsShipping />} />
        <Route path="/cms/settings/payment"  element={<CmsSettingsPayment />} />
        <Route path="/cms/settings/menu"        element={<CmsMenuSettings />} />
        <Route path="/cms/settings/permissions" element={<CmsRoleMenuMatrix />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>
    </Routes>
    </Suspense>
  )
}
