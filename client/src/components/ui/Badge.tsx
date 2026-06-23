import { HTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export const Badge = ({ className, ...props }: HTMLAttributes<HTMLSpanElement>) => (
  <span
    className={cn(
      'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold',
      className,
    )}
    {...props}
  />
);
