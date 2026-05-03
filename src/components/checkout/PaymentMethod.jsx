import { motion } from 'framer-motion';
import { Banknote, Smartphone } from 'lucide-react';

const methods = [
  {
    id: 'cod',
    label: 'Cash on Delivery',
    description: 'Pay when you receive',
    icon: Banknote,
  },
  {
    id: 'upi',
    label: 'Razorpay',
    description: 'UPI, cards, wallets, netbanking',
    icon: Smartphone,
  },
];

const PaymentMethod = ({ paymentMethod, onChange }) => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="premium-panel rounded-3xl p-4 sm:p-5 space-y-4"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Step 3
        </p>
        <h3 className="font-heading text-xl font-bold text-dark">
          Payment Method
        </h3>
      </div>

      <div className="space-y-2">
        {methods.map((method) => {
          const isActive = paymentMethod === method.id;
          return (
            <motion.button
              key={method.id}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onChange(method.id)}
              className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all duration-200 text-left ${
                isActive
                  ? 'selected-card'
                  : 'border-primary/10 bg-white hover:border-primary/30'
              }`}
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                  isActive
                    ? 'selected-card-icon'
                    : 'bg-cream text-dark-light/45'
                }`}
              >
                <method.icon size={20} />
              </div>

              <div className="flex-1">
                <p className={`text-sm font-semibold ${isActive ? 'selected-card-title' : 'text-dark'}`}>
                  {method.label}
                </p>
                <p className="text-[11px] text-dark-light/55">{method.description}</p>
              </div>

              {/* Radio indicator */}
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                  isActive ? 'selected-radio' : 'border-primary/20'
                }`}
              >
                {isActive && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="selected-radio-dot w-2.5 h-2.5 rounded-full"
                  />
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.section>
  );
};

export default PaymentMethod;
