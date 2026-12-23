import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils';

export function WishlistButton({ isActive, onClick, className }) {
  return (
    <motion.button
      whileTap={{ scale: 0.8 }}
      onClick={onClick}
      className={cn(
        'p-2 rounded-full bg-white/90 dark:bg-slate-800/90 shadow-md transition-colors',
        isActive ? 'text-primary' : 'text-slate-400 hover:text-primary',
        className
      )}
    >
      <motion.div
        animate={isActive ? { scale: [1, 1.4, 1] } : { scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Heart className={cn('w-5 h-5', isActive && 'fill-primary')} />
      </motion.div>
    </motion.button>
  );
}
