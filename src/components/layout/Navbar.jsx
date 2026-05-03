import { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Menu, X, Home, UtensilsCrossed, LogIn, LogOut, UserPlus, UserRound, ReceiptText } from 'lucide-react';
import useCartStore from '../../store/cartStore';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const openCart = useCartStore((state) => state.openCart);
  const totalItems = useCartStore((state) => state.items.reduce((total, item) => total + item.quantity, 0));
  const { isAuthenticated, logout, user } = useAuth();

  const isHomeTop = location.pathname === '/' && !scrolled;
  const logoMarkClass = isHomeTop
    ? 'bg-white/95 border-white/70 shadow-lg shadow-black/20'
    : 'bg-white border-primary/25 shadow-lg shadow-primary/10';

  useEffect(() => {
    let frameId = 0;

    const handleScroll = () => {
      if (frameId) return;

      frameId = window.requestAnimationFrame(() => {
        frameId = 0;
        setScrolled(window.scrollY > 20);
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const navLinks = useMemo(() => [
    { to: '/', label: 'Home', icon: Home },
    { to: '/menu', label: 'Menu', icon: UtensilsCrossed },
    ...(isAuthenticated ? [{ to: '/orders', label: 'My Orders', icon: ReceiptText }] : []),
  ], [isAuthenticated]);

  const authLinks = useMemo(() => (
    isAuthenticated
      ? [{ label: user?.first_name || user?.username || 'Account', icon: UserRound, isAccount: true }]
      : [
        { to: '/login', label: 'Login', icon: LogIn },
        { to: '/register', label: 'Register', icon: UserPlus },
      ]
  ), [isAuthenticated, user?.first_name, user?.username]);

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'glass shadow-lg shadow-black/5'
            : isHomeTop
              ? 'hero-navbar'
              : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 group">
              <motion.div
                whileHover={{ rotate: 12 }}
                className={`w-10 h-10 md:w-12 md:h-12 overflow-hidden rounded-xl border p-0.5 flex items-center justify-center ${logoMarkClass}`}
              >
                <img
                  src="/logo.png"
                  alt=""
                  className="h-full w-full rounded-[10px] object-cover"
                />
              </motion.div>
              <div className="hidden sm:block">
                <h1 className={`font-heading text-lg md:text-xl font-bold leading-tight ${
                  isHomeTop ? 'hero-brand-title' : 'text-dark'
                }`}>
                  Jeevan
                </h1>
                <p className={`text-[10px] md:text-xs font-semibold tracking-wider uppercase -mt-1 ${
                  isHomeTop ? 'hero-brand-subtitle' : 'text-primary'
                }`}>
                  Bakery & Fastfoods
                </p>
              </div>
            </Link>

            {/* Desktop Nav Links */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`relative px-4 py-2 rounded-xl text-sm font-medium transition-colors duration-200 ${
                      isActive
                        ? isHomeTop ? 'hero-nav-link-active' : 'text-primary'
                        : isHomeTop ? 'hero-nav-link' : 'text-dark-light hover:text-primary'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeNav"
                        className={`absolute inset-0 rounded-xl ${
                          isHomeTop ? 'hero-nav-active-bg' : 'bg-primary/10'
                        }`}
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                      />
                    )}
                    <span className="relative flex items-center gap-1.5">
                      <link.icon size={16} />
                      {link.label}
                    </span>
                  </Link>
                );
              })}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              <div className="hidden md:flex items-center gap-1">
                {authLinks.map((link) => {
                  if (link.isAccount) {
                    return (
                      <div key="account" className="flex items-center gap-2">
                        <span className={`max-w-32 truncate px-3 py-2 text-sm font-semibold ${
                          isHomeTop ? 'hero-nav-link' : 'text-dark-light'
                        }`}>
                          {link.label}
                        </span>
                        <motion.button
                          whileTap={{ scale: 0.92 }}
                          onClick={logout}
                          className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/15 bg-white text-primary shadow-sm transition-colors hover:bg-primary hover:text-white"
                          aria-label="Sign out"
                          title="Sign out"
                        >
                          <LogOut size={17} />
                        </motion.button>
                      </div>
                    );
                  }

                  const isActive = location.pathname === link.to;
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={`relative px-4 py-2 rounded-xl text-sm font-medium transition-colors duration-200 ${
                        isActive
                          ? isHomeTop ? 'hero-nav-link-active' : 'text-primary'
                          : isHomeTop ? 'hero-nav-link' : 'text-dark-light hover:text-primary'
                      }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="activeAuthNav"
                          className={`absolute inset-0 rounded-xl ${
                            isHomeTop ? 'hero-nav-active-bg' : 'bg-primary/10'
                          }`}
                          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        />
                      )}
                      <span className="relative flex items-center gap-1.5">
                        <link.icon size={16} />
                        {link.label}
                      </span>
                    </Link>
                  );
                })}
              </div>

              {/* Cart Button */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={openCart}
                className="relative w-10 h-10 flex items-center justify-center rounded-xl border border-[#B93628] bg-[#E4553F] text-white shadow-lg shadow-[#E4553F]/25 transition-colors hover:bg-[#B93628]"
                aria-label="Open cart"
                id="cart-button"
              >
                <ShoppingBag size={18} strokeWidth={2.5} />
                <AnimatePresence>
                  {totalItems > 0 && (
                    <motion.span
                      key={totalItems}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-secondary text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-md"
                    >
                      {totalItems > 9 ? '9+' : totalItems}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              {/* Mobile Menu Toggle */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className={`md:hidden w-10 h-10 flex items-center justify-center rounded-xl transition-colors ${
                  isHomeTop
                    ? 'hero-cart-button'
                    : 'bg-cream text-dark'
                }`}
                aria-label="Toggle mobile menu"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/40 z-40 md:hidden"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed top-0 right-0 w-72 h-full bg-white z-50 md:hidden shadow-2xl"
            >
              <div className="p-6 pt-20 space-y-2">
                {navLinks.map((link) => {
                  const isActive = location.pathname === link.to;
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                        isActive
                          ? 'bg-primary/10 text-primary'
                          : 'text-gray-600 hover:bg-cream'
                      }`}
                    >
                      <link.icon size={20} />
                      {link.label}
                    </Link>
                  );
                })}

                <div className="my-3 h-px bg-primary/10" />

                {isAuthenticated ? (
                  <>
                    <div className="flex items-center gap-3 px-4 py-3 text-base font-medium text-dark">
                      <UserRound size={20} className="text-primary" />
                      <span className="truncate">{user?.first_name || user?.username || 'Account'}</span>
                    </div>
                    <button
                      onClick={() => {
                        logout();
                        setMobileMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-base font-medium text-gray-600 transition-colors hover:bg-cream"
                    >
                      <LogOut size={20} />
                      Logout
                    </button>
                  </>
                ) : (
                  authLinks.map((link) => {
                    const isActive = location.pathname === link.to;
                    return (
                      <Link
                        key={link.to}
                        to={link.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                          isActive
                            ? 'bg-primary/10 text-primary'
                            : 'text-gray-600 hover:bg-cream'
                        }`}
                      >
                        <link.icon size={20} />
                        {link.label}
                      </Link>
                    );
                  })
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
