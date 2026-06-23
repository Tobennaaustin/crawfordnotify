import { type LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  message: string;
  action?: React.ReactNode;
}

export const EmptyState = ({ icon: Icon, title, message, action }: EmptyStateProps) => (
  <div className="flex flex-col items-center justify-center rounded-2xl bg-card hairline px-6 py-16 text-center">
    <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-700/20">
      <Icon className="h-7 w-7" />
    </div>
    <h3 className="mt-4 font-display text-xl font-semibold">{title}</h3>
    <p className="mt-1 max-w-xs text-sm text-muted">{message}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);
