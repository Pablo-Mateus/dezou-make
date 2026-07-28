import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CatalogPage } from './pages/CatalogPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { AppHeader } from './components/AppHeader';
import { AppFooter } from './components/AppFooter';
import { ProductsPage } from './pages/ProductsPage';

import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { CheckoutSuccessPage } from './pages/CheckoutSuccessPage';
import { PromotionPage } from './pages/PromotionPage';
import { PoliciesPage } from './pages/PoliciesPage';

function App() {
  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen">
        <AppHeader />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<CatalogPage />} />
            <Route path="/promocoes" element={<PromotionPage />} />
            <Route path="/produtos" element={<ProductsPage />} />
            <Route path="/produto/:id" element={<ProductDetailsPage />} />
            <Route path="/politicas" element={<PoliciesPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/checkout/success" element={<CheckoutSuccessPage />} />
            <Route path="/checkout/pending" element={<CheckoutSuccessPage />} />
            <Route path="/checkout/failure" element={<CheckoutSuccessPage />} />

            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="produtos" element={<AdminProductsPage />} />
              <Route path="pedidos" element={<AdminOrdersPage />} />
              <Route path="configuracoes" element={<AdminSettingsPage />} />
            </Route>
          </Routes>
        </main>
        <AppFooter />
      </div>
    </BrowserRouter>
  );
}

export default App;
