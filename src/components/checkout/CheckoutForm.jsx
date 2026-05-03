import { motion } from 'framer-motion';
import { Mail, MapPin, Phone, User } from 'lucide-react';

const CheckoutForm = ({ formData, onChange, deliveryType }) => {
  const handleChange = (field) => (e) => {
    onChange({ ...formData, [field]: e.target.value });
  };

  const inputClass =
    'w-full pl-11 pr-4 py-4 rounded-2xl bg-white border border-primary/10 text-dark placeholder-dark-light/45 shadow-sm shadow-primary/5 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all duration-200 text-sm';

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="premium-panel rounded-3xl p-4 sm:p-5 space-y-4"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Step 2
        </p>
        <h3 className="font-heading text-xl font-bold text-dark">
          Your Details
        </h3>
      </div>

      {/* Name */}
      <div className="premium-input relative rounded-2xl transition-transform duration-200">
        <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-light/45" />
        <input
          type="text"
          value={formData.name}
          onChange={handleChange('name')}
          placeholder="Full Name"
          className={inputClass}
          id="checkout-name"
          required
        />
      </div>

      {/* Phone */}
      <div className="premium-input relative rounded-2xl transition-transform duration-200">
        <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-light/45" />
        <input
          type="tel"
          value={formData.phone}
          onChange={handleChange('phone')}
          placeholder="Phone Number"
          className={inputClass}
          id="checkout-phone"
          required
        />
      </div>

      <div className="premium-input relative rounded-2xl transition-transform duration-200">
        <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-light/45" />
        <input
          type="email"
          value={formData.email || ''}
          onChange={handleChange('email')}
          placeholder="Email for receipt"
          className={inputClass}
          id="checkout-email"
        />
      </div>

      {/* Address — only for delivery */}
      {deliveryType === 'delivery' && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="premium-input relative rounded-2xl transition-transform duration-200"
        >
          <MapPin size={16} className="absolute left-4 top-4 text-dark-light/45" />
          <textarea
            value={formData.address}
            onChange={handleChange('address')}
            placeholder="Delivery Address"
            rows={3}
            className={`${inputClass} resize-none pt-3.5`}
            id="checkout-address"
            required
          />
        </motion.div>
      )}
    </motion.section>
  );
};

export default CheckoutForm;
