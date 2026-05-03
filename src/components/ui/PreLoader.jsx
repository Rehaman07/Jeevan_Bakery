import { motion } from 'framer-motion';

const PreLoader = () => {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.45, ease: 'easeInOut' }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-cream"
      role="status"
      aria-live="polite"
      aria-label="Loading Jeevan Bakery"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(217,107,43,0.16),transparent_34%)]" />
      <div className="relative flex flex-col items-center px-6 text-center">
        <motion.div
          initial={{ scale: 0.86, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="relative mb-6"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'linear' }}
            className="absolute -inset-3 rounded-full border-2 border-primary/15 border-t-primary"
          />
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-primary/20 bg-white p-1 shadow-2xl shadow-primary/25">
            <img
              src="/logo.png"
              alt=""
              className="h-full w-full rounded-xl object-cover"
            />
          </div>
        </motion.div>

        <motion.p
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.12, duration: 0.35 }}
          className="font-heading text-3xl font-bold text-dark"
        >
          Jeevan Bakery
        </motion.p>
        <motion.p
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.35 }}
          className="mt-2 text-sm font-semibold uppercase tracking-[0.22em] text-primary"
        >
          Freshly baked
        </motion.p>

        <div className="mt-8 h-1.5 w-48 overflow-hidden rounded-full bg-primary/15">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 1.15, repeat: Infinity, ease: 'easeInOut' }}
            className="h-full w-1/2 rounded-full bg-gradient-to-r from-primary via-gold to-secondary"
          />
        </div>
      </div>
    </motion.div>
  );
};

export default PreLoader;
