import { motion } from 'framer-motion';
import { Truck, Store } from 'lucide-react';

const DeliveryToggle = ({ deliveryType, onChange }) => {
  const options = [
    { id: 'delivery', label: 'Delivery', icon: Truck, description: 'To your doorstep' },
    { id: 'pickup', label: 'Pickup', icon: Store, description: 'From our store' },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="premium-panel rounded-3xl p-4 sm:p-5 space-y-4"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Step 1
        </p>
        <h3 className="font-heading text-xl font-bold text-dark">
          Order Type
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {options.map((option) => {
          const isActive = deliveryType === option.id;
          return (
            <motion.button
              key={option.id}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onChange(option.id)}
              className={`relative min-h-[118px] p-4 rounded-2xl border-2 transition-all duration-200 text-left ${
                isActive
                  ? 'selected-card'
                  : 'border-primary/10 bg-white hover:border-primary/30'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="deliveryToggle"
                  className="selected-card-icon absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                >
                  <div className="w-2 h-2 rounded-full bg-white" />
                </motion.div>
              )}

              <div className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl ${
                isActive ? 'bg-primary/10 text-primary-dark' : 'bg-cream text-dark-light/45'
              }`}
              >
                <option.icon size={22} />
              </div>
              <p className={`text-sm font-semibold ${isActive ? 'selected-card-title' : 'text-dark'}`}>
                {option.label}
              </p>
              <p className="text-[11px] text-dark-light/55 mt-0.5">{option.description}</p>
            </motion.button>
          );
        })}
      </div>
    </motion.section>
  );
};

export default DeliveryToggle;
