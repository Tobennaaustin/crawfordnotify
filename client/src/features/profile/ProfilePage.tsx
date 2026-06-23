import { useQuery } from '@tanstack/react-query';
import { LogOut, BarChart3, Eye, Megaphone } from 'lucide-react';
import { api, unwrap } from '../../lib/api';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Avatar } from '../../components/ui/Avatar';
import { VerifiedBadge } from '../../components/ui/VerifiedBadge';
import { ThemeToggle } from '../../components/ui/ThemeToggle';
import { ROLE_LABEL } from '../../lib/meta';
import { formatCount } from '../../lib/format';
import { useAuth } from '../auth/useAuth';
import { useDepartments } from "../../hooks/useDepartments";

interface Overview {
  totalAnnouncements: number;
  totalViews: number;
  totalReads: number;
  byCategory: { category: string; count: number }[];
}

export const ProfilePage = () => {
  const { user, isSender, logout } = useAuth();
  const departments = useDepartments();
  const departmentNames = user?.departmentIds
    .map((id) => departments.data?.find((d) => d.id === id)?.name)
    .filter(Boolean)
    .join(", ");

  const overview = useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: () => api.get('/analytics/overview').then(unwrap<Overview>),
    enabled: isSender,
  });

  if (!user) return null;

  return (
    <div className="space-y-4">
      <Card className="p-6">
        <div className="flex items-center gap-4">
          <Avatar name={user.fullName} size="lg" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="truncate font-display text-xl font-semibold">{user.fullName}</h2>
              {user.isVerified && isSender && <VerifiedBadge className="h-5 w-5" />}
            </div>
            <p className="truncate text-sm text-muted">{user.email}</p>
            <p className="truncate text-sm text-muted">{departmentNames}</p>
            <span className="mt-1.5 inline-block rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-600 dark:bg-brand-700/20">
              {ROLE_LABEL[user.role]}
            </span>
          </div>
        </div>
      </Card>

      {isSender && (
        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2 text-ink">
            <BarChart3 className="h-5 w-5 text-brand-500" />
            <h3 className="font-semibold">Your reach</h3>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Stat icon={Megaphone} label="Posts" value={overview.data?.totalAnnouncements ?? 0} />
            <Stat icon={Eye} label="Views" value={overview.data?.totalViews ?? 0} />
            <Stat icon={Eye} label="Reads" value={overview.data?.totalReads ?? 0} />
          </div>
        </Card>
      )}

      <Card className="flex items-center justify-between p-4">
        <div>
          <p className="font-semibold text-ink">Appearance</p>
          <p className="text-sm text-muted">Switch between light and dark.</p>
        </div>
        <ThemeToggle />
      </Card>

      <Button variant="secondary" className="w-full" onClick={logout}>
        <LogOut className="h-4 w-4" />
        Sign out
      </Button>
    </div>
  );
};

const Stat = ({ icon: Icon, label, value }: { icon: typeof Eye; label: string; value: number }) => (
  <div className="rounded-xl bg-sunken p-3 text-center">
    <Icon className="mx-auto h-4 w-4 text-muted" />
    <p className="mt-1 font-display text-xl font-semibold tabular-nums">{formatCount(value)}</p>
    <p className="text-xs text-muted">{label}</p>
  </div>
);
