import { z } from 'zod';

export const createDepartmentSchema = z.object({
  name: z.string().min(2).max(120),
  code: z.string().min(2).max(12),
  description: z.string().max(500).optional(),
});

export const updateDepartmentSchema = createDepartmentSchema.partial();
