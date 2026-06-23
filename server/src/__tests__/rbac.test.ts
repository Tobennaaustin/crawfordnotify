import { describe, it, expect } from 'vitest';
import {
  Role,
  Permission,
  hasPermission,
  isSenderRole,
  SENDER_ROLES,
  ROLE_PERMISSIONS,
} from '@crawfordnotify/shared';

describe('RBAC permission model', () => {
  it('lets every sender role create announcements', () => {
    for (const role of SENDER_ROLES) {
      expect(hasPermission(role, Permission.ANNOUNCEMENT_CREATE)).toBe(true);
    }
  });

  it('never lets a student create, edit, or moderate announcements', () => {
    expect(hasPermission(Role.STUDENT, Permission.ANNOUNCEMENT_CREATE)).toBe(false);
    expect(hasPermission(Role.STUDENT, Permission.ANNOUNCEMENT_EDIT)).toBe(false);
    expect(hasPermission(Role.STUDENT, Permission.ANNOUNCEMENT_MODERATE)).toBe(false);
    expect(hasPermission(Role.STUDENT, Permission.USER_VERIFY)).toBe(false);
  });

  it('lets a student read, react, and bookmark', () => {
    expect(hasPermission(Role.STUDENT, Permission.ANNOUNCEMENT_VIEW)).toBe(true);
    expect(hasPermission(Role.STUDENT, Permission.ANNOUNCEMENT_REACT)).toBe(true);
    expect(hasPermission(Role.STUDENT, Permission.ANNOUNCEMENT_BOOKMARK)).toBe(true);
  });

  it('grants the super admin every permission', () => {
    for (const permission of Object.values(Permission)) {
      expect(hasPermission(Role.SUPER_ADMIN, permission)).toBe(true);
    }
  });

  it('reserves moderation + user management for management and admin only', () => {
    expect(hasPermission(Role.MANAGEMENT, Permission.ANNOUNCEMENT_MODERATE)).toBe(true);
    expect(hasPermission(Role.LECTURER, Permission.ANNOUNCEMENT_MODERATE)).toBe(false);
    expect(hasPermission(Role.COURSE_REP, Permission.USER_MANAGE)).toBe(false);
  });

  it('classifies sender roles correctly', () => {
    expect(isSenderRole(Role.LECTURER)).toBe(true);
    expect(isSenderRole(Role.STUDENT)).toBe(false);
  });

  it('defines a permission set for every role', () => {
    for (const role of Object.values(Role)) {
      expect(Array.isArray(ROLE_PERMISSIONS[role])).toBe(true);
    }
  });
});
