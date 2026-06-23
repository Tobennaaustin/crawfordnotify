import { useQuery } from '@tanstack/react-query';
import { api, unwrap } from '../lib/api';

export interface Department {
  id: string;
  name: string;
  code: string;
  description?: string;
}

export const useDepartments = () =>
  useQuery({
    queryKey: ['departments'],
    queryFn: () => api.get('/departments').then(unwrap<Department[]>),
    staleTime: 5 * 60_000,
  });
