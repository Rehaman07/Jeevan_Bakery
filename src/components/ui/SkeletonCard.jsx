import { motion } from 'framer-motion';

const SkeletonCard = ({ variant = 'product' }) => {
  if (variant === 'cart') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex gap-3 rounded-2xl border border-primary/10 bg-white/75 p-3 shadow-sm shadow-primary/5"
      >
        <div className="h-20 w-20 flex-shrink-0 rounded-xl skeleton-shimmer" />
        <div className="min-w-0 flex-1 space-y-3 py-1">
          <div className="h-4 w-3/4 rounded-full skeleton-shimmer" />
          <div className="h-3 w-1/3 rounded-full skeleton-shimmer" />
          <div className="flex items-center justify-between pt-1">
            <div className="h-7 w-24 rounded-full skeleton-shimmer" />
            <div className="h-4 w-14 rounded-full skeleton-shimmer" />
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-lg shadow-primary/5"
    >
      <div className="h-44 w-full sm:h-48 skeleton-shimmer" />
      <div className="space-y-3 p-4">
        <div className="flex items-center gap-2">
          <div className="h-4 w-12 rounded-full skeleton-shimmer" />
          <div className="h-4 w-20 rounded-full skeleton-shimmer" />
        </div>
        <div className="h-5 w-4/5 rounded-full skeleton-shimmer" />
        <div className="space-y-2">
          <div className="h-3 w-full rounded-full skeleton-shimmer" />
          <div className="h-3 w-2/3 rounded-full skeleton-shimmer" />
        </div>
        <div className="flex items-center justify-between pt-2">
          <div className="h-7 w-20 rounded-full skeleton-shimmer" />
          <div className="h-10 w-24 rounded-xl skeleton-shimmer" />
        </div>
      </div>
    </motion.div>
  );
};

export default SkeletonCard;
