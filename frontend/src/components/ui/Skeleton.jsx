import { cn } from '@/lib/utils';

export function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn('animate-pulse rounded-xl bg-slate-200 dark:bg-slate-700', className)}
      {...props}
    />
  );
}

export function FoodLoader() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12">
      <div className="relative">
        <div className="text-6xl animate-bounce">🍕</div>
        <div className="absolute -right-4 -top-2 text-3xl animate-float">🍔</div>
        <div className="absolute -left-4 top-2 text-3xl animate-float" style={{ animationDelay: '1s' }}>🍜</div>
      </div>
      <p className="text-text-muted font-medium animate-pulse">Cooking something delicious...</p>
    </div>
  );
}
