import { motion } from 'framer-motion';
import { Leaf, Truck, Star, ShieldCheck } from 'lucide-react';

const badges = [
  {
    icon: Leaf,
    title: 'Fresh Daily',
    description: 'Every item baked fresh each morning with premium ingredients',
    color: 'trust-badge-icon-fresh',
    shadow: 'shadow-emerald-500/20',
  },
  {
    icon: Truck,
    title: 'Fast Delivery',
    description: 'Quick doorstep delivery within 30 minutes in your area',
    color: 'trust-badge-icon-delivery',
    shadow: 'shadow-primary/20',
  },
  {
    icon: Star,
    title: '4.8 Rating',
    description: 'Trusted by 10,000+ happy customers across the city',
    color: 'trust-badge-icon-rating',
    shadow: 'shadow-gold/20',
  },
  {
    icon: ShieldCheck,
    title: '100% Hygienic',
    description: 'FSSAI certified kitchen with highest hygiene standards',
    color: 'trust-badge-icon-hygiene',
    shadow: 'shadow-blue-500/20',
  },
];

const TrustBadges = () => {
  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="text-primary font-semibold text-sm tracking-wider uppercase">
            Why Choose Us
          </span>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-dark mt-1">
            Quality You Can Trust
          </h2>
        </motion.div>

        {/* Badges Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {badges.map((badge, index) => (
            <motion.div
              key={badge.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ y: -6 }}
              className={`group relative bg-white rounded-2xl p-5 md:p-6 shadow-lg ${badge.shadow} hover:shadow-xl transition-all duration-300 border border-primary/10`}
            >
              <div className={`trust-badge-icon w-12 h-12 md:w-14 md:h-14 rounded-2xl ${badge.color} flex items-center justify-center mb-4 shadow-lg ${badge.shadow}`}>
                <badge.icon size={24} strokeWidth={2.4} />
              </div>
              <h3 className="font-heading text-base md:text-lg font-bold text-dark mb-1.5">
                {badge.title}
              </h3>
              <p className="text-xs md:text-sm text-dark-light/70 leading-relaxed">
                {badge.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustBadges;
