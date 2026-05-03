import { motion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';

const QuantitySelector = ({ quantity, onIncrease, onDecrease, size = 'md' }) => {
  const sizeClasses = {
    sm: 'h-7 w-7 text-sm',
    md: 'h-9 w-9 text-base',
    lg: 'h-11 w-11 text-lg',
  };

  const textSize = {
    sm: 'text-sm w-8',
    md: 'text-base w-10',
    lg: 'text-lg w-12',
  };

  return (
    <div className="flex items-center gap-1">
      <motion.button
        whileTap={{ scale: 0.85 }}
        onClick={onDecrease}
        className={`${sizeClasses[size]} flex items-center justify-center rounded-full bg-white text-primary border border-primary/10 hover:bg-primary hover:text-white transition-colors duration-200`}
        aria-label="Decrease quantity"
      >
        <Minus size={size === 'sm' ? 14 : size === 'md' ? 16 : 18} />
      </motion.button>

      <span className={`${textSize[size]} text-center font-semibold text-dark`}>
        {quantity}
      </span>

      <motion.button
        whileTap={{ scale: 0.85 }}
        onClick={onIncrease}
        className={`${sizeClasses[size]} flex items-center justify-center rounded-full bg-primary text-white hover:bg-primary-dark transition-colors duration-200`}
        aria-label="Increase quantity"
      >
        <Plus size={size === 'sm' ? 14 : size === 'md' ? 16 : 18} />
      </motion.button>
    </div>
  );
};

export default QuantitySelector;
