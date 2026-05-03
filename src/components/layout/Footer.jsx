import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock, Camera, MessageCircle, Send, ShieldCheck } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = [
    { label: 'Home', to: '/' },
    { label: 'Menu', to: '/menu' },
    { label: 'My Orders', to: '/orders' },
    { label: 'About Us', to: '/' },
    { label: 'Contact', to: '/' },
  ];
  const adminUrl = import.meta.env.VITE_ADMIN_URL || 'http://127.0.0.1:8000/admin/';

  return (
    <footer className="mt-auto border-t border-gold/20 bg-[#1C0F0A] text-[#FFF8EF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-12 h-12 overflow-hidden rounded-xl border border-gold/45 bg-white p-0.5 shadow-lg shadow-black/30">
                <img
                  src="/logo.png"
                  alt=""
                  className="h-full w-full rounded-[10px] object-cover"
                />
              </div>
              <div>
                <h3 className="font-heading text-lg font-bold text-white">Jeevan</h3>
                <p className="text-[10px] text-gold-light font-semibold tracking-wider uppercase -mt-0.5">
                  Bakery & Fastfoods
                </p>
              </div>
            </div>
            <p className="text-sm text-[#F5DDC7] leading-relaxed mb-4">
              Bringing you the freshest baked goods and delicious fast food since 2010. Every bite tells a story of quality and love.
            </p>
            <div className="flex gap-3">
              {[Camera, MessageCircle, Send].map((Icon, i) => (
                <motion.a
                  key={i}
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  href="#"
                  className="w-9 h-9 rounded-lg bg-gold text-dark border border-gold-light/70 shadow-md shadow-black/20 hover:bg-gold-light flex items-center justify-center transition-colors duration-200"
                  aria-label="Social link"
                >
                  <Icon size={17} strokeWidth={2.4} />
                </motion.a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-heading text-base font-bold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2.5">
              {footerLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sm text-[#F5DDC7] hover:text-gold-light transition-colors duration-200 inline-flex items-center gap-1.5"
                  >
                    <span className="w-1 h-1 rounded-full bg-gold" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-base font-bold text-white mb-4">Contact Us</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5 text-sm text-[#F5DDC7]">
                <MapPin size={16} className="text-gold-light mt-0.5 flex-shrink-0" />
                <span>123 Baker Street, Main Road, City - 500001</span>
              </li>
              <li className="flex items-center gap-2.5 text-sm text-[#F5DDC7]">
                <Phone size={16} className="text-gold-light flex-shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-2.5 text-sm text-[#F5DDC7]">
                <Mail size={16} className="text-gold-light flex-shrink-0" />
                <span>hello@jeevanbakery.com</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-base font-bold text-white mb-4">Opening Hours</h4>
            <ul className="space-y-2.5">
              <li className="flex items-center gap-2.5 text-sm text-[#F5DDC7]">
                <Clock size={16} className="text-gold-light flex-shrink-0" />
                <div>
                  <p className="text-white text-sm font-semibold">Mon - Sat</p>
                  <p className="text-xs">7:00 AM - 10:00 PM</p>
                </div>
              </li>
              <li className="flex items-center gap-2.5 text-sm text-[#F5DDC7]">
                <Clock size={16} className="text-gold-light flex-shrink-0" />
                <div>
                  <p className="text-white text-sm font-semibold">Sunday</p>
                  <p className="text-xs">8:00 AM - 9:00 PM</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-gold/20 bg-[#120905]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs font-medium text-[#F5DDC7]">
            &copy; {currentYear} All rights reserved by Rehaman Freelance Services.
          </p>
          <p className="text-xs font-medium text-[#F5DDC7]">
            Portfolio:{' '}
            <a
              href="https://rehaman.pythonanywhere.com"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-gold-light hover:text-white underline underline-offset-4"
            >
              rehaman.pythonanywhere.com
            </a>
          </p>
          <a
            href={adminUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-gold/30 px-3 py-1.5 text-xs font-bold text-gold-light transition-colors hover:border-gold-light hover:bg-gold hover:text-dark"
          >
            <ShieldCheck size={14} />
            Admin
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
