import { cn } from '../../lib/cn';
import { initials } from '../../lib/format';

interface AvatarProps {
  name: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizes = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-base',
};

export const Avatar = ({ name, src, size = 'md', className }: AvatarProps) => (
  <div
    className={cn(
      'grid place-items-center rounded-full font-bold shrink-0 overflow-hidden',
      'bg-brand-500 text-white ring-2 ring-card',
      sizes[size],
      className,
    )}
  >
    {src ? (
      <img src={src} alt={name} className="h-full w-full object-cover" />
    ) : (
      <span className="font-sans">{initials(name)}</span>
    )}
  </div>
);
