import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import CartDrawer from './components/cart/CartDrawer';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';

const Menu = lazy(() => import('./pages/Menu'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const MyOrders = lazy(() => import('./pages/MyOrders'));

const PageFallback = () => (
  <main className="min-h-[60vh] bg-cream pt-24 md:pt-28">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="h-8 w-44 rounded-xl bg-primary/10" />
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-56 rounded-2xl bg-white shadow-lg shadow-primary/5" />
        ))}
      </div>
    </div>
  </main>
);

function App() {
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    localStorage.removeItem('jeevan-theme');
  }, []);

  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-cream transition-colors duration-300">
          <Navbar />
          <CartDrawer />

          <div className="flex-1">
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/menu" element={<Menu />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                  path="/orders"
                  element={(
                    <ProtectedRoute>
                      <MyOrders />
                    </ProtectedRoute>
                  )}
                />
                <Route
                  path="/checkout"
                  element={(
                    <ProtectedRoute>
                      <Checkout />
                    </ProtectedRoute>
                  )}
                />
              </Routes>
            </Suspense>
          </div>

          <Footer />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
