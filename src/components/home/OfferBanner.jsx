import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Gift, Percent, Truck } from 'lucide-react';

const offers = [
  {
    id: 1,
    icon: Percent,
    title: '20% Off First Order',
    description: 'Use code JEEVAN20 on your first order',
    className: 'offer-slide-primary',
  },
  {
    id: 2,
    icon: Truck,
    title: 'Free Delivery',
    description: 'On all orders above Rs 500',
    className: 'offer-slide-delivery',
  },
  {
    id: 3,
    icon: Gift,
    title: 'Buy 2 Get 1 Free',
    description: 'On all cakes this weekend',
    className: 'offer-slide-gold',
  },
];

const OfferBanner = () => {
  const [current, setCurrent] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) return undefined;

    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % offers.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [shouldReduceMotion]);

  return (
    <section className="py-12 md:py-16 bg-[#FFF7ED]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative h-32 md:h-36 rounded-3xl overflow-hidden shadow-2xl shadow-orange-950/10">
          <AnimatePresence mode="wait">
            <motion.div
              key={offers[current].id}
              initial={{ opacity: 0, x: shouldReduceMotion ? 0 : 80 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: shouldReduceMotion ? 0 : -80 }}
              transition={{ duration: 0.42, ease: 'easeOut' }}
              className={`absolute inset-0 ${offers[current].className} flex items-center px-6 md:px-12`}
            >
              {/* Decorative Circles */}
              <div className="absolute right-0 top-0 w-32 h-32 md:w-48 md:h-48 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3" />
              <div className="absolute right-20 bottom-0 w-20 h-20 md:w-32 md:h-32 bg-white/10 rounded-full translate-y-1/2" />

              <div className="relative flex items-center gap-4 md:gap-6 w-full">
                <div className="offer-icon w-14 h-14 md:w-16 md:h-16 ring-2 ring-white/70 backdrop-blur-sm rounded-2xl flex items-center justify-center flex-shrink-0">
                  {(() => {
                    const Icon = offers[current].icon;
                    return <Icon size={28} strokeWidth={2.4} />;
                  })()}
                </div>
                <div>
                  <h3 className="offer-title font-heading text-xl md:text-2xl font-bold">
                    {offers[current].title}
                  </h3>
                  <p className="offer-copy text-sm mt-0.5">
                    {offers[current].description}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Dots Indicator */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
            {offers.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setCurrent(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === current ? 'offer-dot-active w-6' : 'offer-dot w-1.5'
                }`}
                aria-label={`Go to offer ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default OfferBanner;
