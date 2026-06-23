import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, hint, className, id, ...props }, ref) => (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-semibold text-ink">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        className={cn(
          'w-full h-11 rounded-xl bg-surface hairline px-3.5 text-sm text-ink',
          'placeholder:text-muted/70 transition focus:border-brand-400',
          className,
        )}
        {...props}
      />
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  ),
);
Input.displayName = 'Input';
