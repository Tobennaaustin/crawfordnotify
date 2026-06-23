import { AudienceType, Audience, Role } from '@crawfordnotify/shared';

export const userRoom = (userId: string) => `user:${userId}`;
export const deptRoom = (departmentId: string) => `dept:${departmentId}`;
export const roleRoom = (role: Role) => `role:${role}`;
export const ALL_ROOM = 'all';

/** Maps an announcement's audience to the set of socket rooms to emit into. */
export const audienceToRooms = (audience: Audience): string[] => {
  switch (audience.type) {
    case AudienceType.ALL:
      return [ALL_ROOM];
    case AudienceType.ALL_STUDENTS:
      return [roleRoom(Role.STUDENT)];
    case AudienceType.DEPARTMENTS:
      return audience.departmentIds.map(deptRoom);
    case AudienceType.ROLES:
      return audience.roles.map(roleRoom);
    default:
      return [];
  }
};
