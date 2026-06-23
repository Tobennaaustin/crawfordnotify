import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/cn';

export const Spinner = ({ className }: { className?: string }) => (
  <Loader2 className={cn('animate-spin', className)} />
);
