import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import heroBg from '../../assets/hero-bg.webp';

const Hero = () => {
  return (
    <section className="relative flex min-h-[88vh] items-center overflow-hidden pt-24 md:min-h-[92vh] md:pt-28">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={heroBg}
          alt="Freshly baked goods"
          fetchPriority="high"
          className="w-full h-full object-cover brightness-[0.66] saturate-[1.08] contrast-[1.04]"
        />
        <div className="absolute inset-0 bg-[#120B06]/24" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#140B06]/92 via-[#2A160D]/62 to-[#120B06]/18" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#120B06]/76 via-transparent to-[#120B06]/20" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-2xl">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="hero-rating-badge inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6"
          >
            <Sparkles size={14} className="hero-rating-icon" />
            <span className="hero-rating-text text-xs font-semibold tracking-wide">
              #1 Rated Bakery in Town
            </span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="font-heading text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.1] mb-4 drop-shadow-2xl"
          >
            Freshly Baked,{' '}
            <span className="text-gold-light">
              Delivered with Love
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="text-base md:text-lg text-white mb-8 max-w-lg leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
          >
            From artisan cakes to crispy snacks and sizzling fast food - experience the finest flavors crafted with passion at Jeevan Bakery.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4"
          >
            <Link to="/menu" className="sm:w-auto">
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="group flex w-full items-center justify-center gap-2 bg-gradient-to-r from-primary to-secondary text-white px-8 py-4 rounded-2xl font-semibold text-base shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 transition-shadow duration-300 sm:w-auto"
                id="hero-order-now"
              >
                Order Now
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </Link>
            <Link to="/menu" className="sm:w-auto">
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="flex w-full items-center justify-center gap-2 bg-cream/16 backdrop-blur-sm border border-gold/28 text-white px-8 py-4 rounded-2xl font-semibold text-base hover:bg-cream/24 transition-colors duration-300 sm:w-auto"
              >
                View Menu
              </motion.button>
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="mt-10 grid grid-cols-3 gap-3 border-t border-gold/20 pt-6 sm:mt-12 sm:gap-8 sm:pt-8"
          >
            {[
              { value: '10K+', label: 'Happy Customers' },
              { value: '200+', label: 'Menu Items' },
              { value: '4.8', label: 'Average Rating' },
            ].map((stat) => (
              <div key={stat.label} className="min-w-0">
                <p className="text-2xl md:text-3xl font-bold text-white">{stat.value}</p>
                <p className="mt-0.5 text-[11px] leading-4 text-white/75 drop-shadow sm:text-xs">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
