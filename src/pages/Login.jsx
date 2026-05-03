import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LockKeyhole, LogIn, UserRound } from 'lucide-react';
import { getFriendlyErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/toast';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { showError } = useToast();
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const from = location.state?.from?.pathname || '/checkout';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await login(formData);
      navigate(from, { replace: true });
    } catch (authError) {
      const message = getFriendlyErrorMessage(authError, 'Unable to sign in. Please try again.');
      setError(message);
      showError(message, 'Sign in failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-cream pt-24 md:pt-28 pb-16">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col justify-center"
        >
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-primary">
            Welcome back
          </p>
          <h1 className="font-heading text-4xl font-bold text-dark md:text-5xl">
            Sign in before checkout
          </h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-dark-light/70 md:text-base">
            Keep your order details linked to your account and come back to track them securely.
          </p>
        </motion.section>

        <motion.form
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          onSubmit={handleSubmit}
          className="rounded-2xl border border-primary/10 bg-white p-6 shadow-xl shadow-primary/5 md:p-8"
        >
          <div className="mb-6">
            <h2 className="font-heading text-2xl font-bold text-dark">Login</h2>
            <p className="mt-1 text-sm text-dark-light/60">
              Use your username and password.
            </p>
          </div>

          <div className="space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-dark">Username</span>
              <div className="flex items-center gap-3 rounded-2xl border border-primary/10 bg-cream/60 px-4 py-3 focus-within:border-primary">
                <UserRound size={18} className="text-primary" />
                <input
                  value={formData.username}
                  onChange={(event) => setFormData((data) => ({ ...data, username: event.target.value }))}
                  className="w-full bg-transparent text-sm text-dark outline-none"
                  autoComplete="username"
                  required
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-dark">Password</span>
              <div className="flex items-center gap-3 rounded-2xl border border-primary/10 bg-cream/60 px-4 py-3 focus-within:border-primary">
                <LockKeyhole size={18} className="text-primary" />
                <input
                  type="password"
                  value={formData.password}
                  onChange={(event) => setFormData((data) => ({ ...data, password: event.target.value }))}
                  className="w-full bg-transparent text-sm text-dark outline-none"
                  autoComplete="current-password"
                  required
                />
              </div>
            </label>
          </div>

          {error && (
            <div className="mt-5 rounded-2xl border border-secondary/20 bg-secondary/10 px-4 py-3 text-sm font-medium text-secondary">
              {error}
            </div>
          )}

          <motion.button
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={isSubmitting}
            className="product-action-button mt-6 flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-70"
          >
            <LogIn size={18} className="text-white" />
            <span className="text-white">{isSubmitting ? 'Signing in...' : 'Sign in'}</span>
          </motion.button>

          <p className="mt-5 text-center text-sm text-dark-light/65">
            New here?{' '}
            <Link to="/register" state={{ from: location.state?.from }} className="font-bold text-primary hover:text-primary-dark">
              Create an account
            </Link>
          </p>
        </motion.form>
      </div>
    </main>
  );
};

export default Login;
