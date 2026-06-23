import { describe, it, expect } from 'vitest';
import { resolvePagination, buildMeta } from '../common/utils/pagination';

describe('pagination', () => {
  it('applies sane defaults', () => {
    expect(resolvePagination({})).toEqual({ page: 1, limit: 20, skip: 0 });
  });

  it('computes skip from page and limit', () => {
    expect(resolvePagination({ page: 3, limit: 10 })).toEqual({ page: 3, limit: 10, skip: 20 });
  });

  it('clamps the limit to the maximum', () => {
    expect(resolvePagination({ limit: 500 }).limit).toBe(50);
  });

  it('coerces invalid page values to 1', () => {
    expect(resolvePagination({ page: -5 }).page).toBe(1);
  });

  it('builds meta with the correct hasNextPage flag', () => {
    expect(buildMeta(1, 10, 25)).toEqual({
      page: 1,
      limit: 10,
      total: 25,
      totalPages: 3,
      hasNextPage: true,
    });
    expect(buildMeta(3, 10, 25).hasNextPage).toBe(false);
  });
});
