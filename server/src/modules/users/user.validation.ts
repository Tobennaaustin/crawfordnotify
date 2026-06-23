import { z } from 'zod';
import { Role } from '@crawfordnotify/shared';

export const createSenderSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(6).max(128),
  role: z.nativeEnum(Role),
  departmentIds: z.array(z.string()).default([]),
});

export const fcmTokenSchema = z.object({
  token: z.string().min(10),
});

export const assignDepartmentsSchema = z.object({
  departmentIds: z.array(z.string()),
});
