import { motion } from 'framer-motion';
import { Cake, Cookie, Flame, Coffee, LayoutGrid } from 'lucide-react';

const getCategoryIcon = (category) => {
  const normalizedCategory = category.toLowerCase();

  if (normalizedCategory.includes('cake')) return Cake;
  if (normalizedCategory.includes('snack')) return Cookie;
  if (normalizedCategory.includes('fast')) return Flame;
  if (normalizedCategory.includes('beverage') || normalizedCategory.includes('drink')) return Coffee;

  return LayoutGrid;
};

const getCategoryOptions = (categories) => [
  { id: 'all', label: 'All', icon: LayoutGrid },
  ...categories.map((category) => ({
    id: category,
    label: category,
    icon: getCategoryIcon(category),
  })),
];

const CategoryFilter = ({ categories = [], activeCategory, onCategoryChange }) => {
  const categoryOptions = getCategoryOptions(categories);

  return (
    <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-2 -mx-4 px-4 snap-x">
      {categoryOptions.map((cat) => {
        const isActive = activeCategory === cat.id;
        return (
          <motion.button
            key={cat.id}
            whileTap={{ scale: 0.95 }}
            onClick={() => onCategoryChange(cat.id)}
            className={`relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors duration-200 snap-start ${
              isActive
                ? 'selected-pill'
                : 'bg-white text-dark-light hover:bg-cream border border-primary/10 shadow-sm shadow-primary/5'
            }`}
          >
            <span className="relative flex items-center gap-2">
              <cat.icon size={16} />
              {cat.label}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
};

export default CategoryFilter;
