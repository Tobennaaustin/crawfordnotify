import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search as SearchIcon } from 'lucide-react';
import { AnnouncementCategory } from '@crawfordnotify/shared';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { CATEGORY_META } from '../../lib/meta';
import { AnnouncementList } from '../../components/common/AnnouncementList';
import { useDepartments } from '../../hooks/useDepartments';
import { feedApi, FeedFilters } from '../feed/feed.api';

const CATEGORIES = Object.values(AnnouncementCategory);

export const SearchPage = () => {
  const departments = useDepartments();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [departmentId, setDepartmentId] = useState('');

  const filters: FeedFilters = {
    q: q.trim() || undefined,
    category: (category as AnnouncementCategory) || undefined,
    departmentId: departmentId || undefined,
  };
  const active = Boolean(filters.q || filters.category || filters.departmentId);

  const query = useQuery({
    queryKey: ['search', filters],
    queryFn: () => feedApi.list({ ...filters, limit: 20 }),
    enabled: active,
  });

  return (
    <div className="space-y-4">
      <Input
        id="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search announcements…"
        className="h-12"
      />
      <div className="grid grid-cols-2 gap-3">
        <Select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{CATEGORY_META[c].label}</option>
          ))}
        </Select>
        <Select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} aria-label="Department">
          <option value="">All departments</option>
          {departments.data?.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </Select>
      </div>

      {active ? (
        <AnnouncementList
          items={query.data?.items ?? []}
          isLoading={query.isLoading}
          emptyIcon={SearchIcon}
          emptyTitle="No matches"
          emptyMessage="Try a different keyword, category, or department."
        />
      ) : (
        <AnnouncementList
          items={[]}
          isLoading={false}
          emptyIcon={SearchIcon}
          emptyTitle="Search the notice board"
          emptyMessage="Find any announcement by keyword, category, or department."
        />
      )}
    </div>
  );
};
