import { BadgeCheck } from 'lucide-react';
import { cn } from '../../lib/cn';

/** The gold seal that marks an official, verified sender. */
export const VerifiedBadge = ({ className }: { className?: string }) => (
  <BadgeCheck
    className={cn('text-gold fill-gold/15', className)}
    strokeWidth={2.2}
    aria-label="Verified sender"
  />
);
