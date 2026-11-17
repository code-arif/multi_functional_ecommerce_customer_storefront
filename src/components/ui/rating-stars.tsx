import * as React from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface RatingStarsProps {
  rating: number; // 0 to 5
  max?: number;
  size?: number;
  className?: string;
  showNumber?: boolean;
}

export const RatingStars: React.FC<RatingStarsProps> = ({
  rating,
  max = 5,
  size = 14,
  className,
  showNumber = false,
}) => {
  return (
    <div className={cn('flex items-center gap-1', className)}>
      <div className="flex items-center">
        {Array.from({ length: max }).map((_, index) => {
          const filled = index < Math.floor(rating);
          const half = !filled && index < rating;

          return (
            <Star
              key={index}
              size={size}
              className={cn(
                filled
                  ? 'fill-accent text-accent'
                  : half
                  ? 'fill-accent/50 text-accent'
                  : 'fill-gray-200 text-gray-300'
              )}
            />
          );
        })}
      </div>
      {showNumber && (
        <span className="text-xs text-dark-light ml-1 font-medium">
          ({rating.toFixed(1)})
        </span>
      )}
    </div>
  );
};
