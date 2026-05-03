import { motion } from 'framer-motion';

const Badge = ({ children, variant = 'primary', className = '' }) => {
  const variants = {
    primary: 'bg-primary text-white',
    secondary: 'bg-secondary text-white',
    gold: 'bg-gold text-dark',
    success: 'bg-emerald-500 text-white',
    new: 'bg-gradient-to-r from-primary to-secondary text-white',
    discount: 'bg-secondary text-white',
  };

  return (
    <motion.span
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide uppercase ${variants[variant]} ${className}`}
    >
      {children}
    </motion.span>
  );
};

export default Badge;
