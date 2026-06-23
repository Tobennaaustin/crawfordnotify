import { describe, it, expect } from 'vitest';
import { AudienceType, Role } from '@crawfordnotify/shared';
import { audienceToRooms, deptRoom, roleRoom, ALL_ROOM } from '../realtime/rooms';

describe('audience -> socket room mapping', () => {
  it('routes ALL to the global room', () => {
    expect(audienceToRooms({ type: AudienceType.ALL })).toEqual([ALL_ROOM]);
  });

  it('routes ALL_STUDENTS to the student role room', () => {
    expect(audienceToRooms({ type: AudienceType.ALL_STUDENTS })).toEqual([roleRoom(Role.STUDENT)]);
  });

  it('routes DEPARTMENTS to one room per department', () => {
    const rooms = audienceToRooms({ type: AudienceType.DEPARTMENTS, departmentIds: ['a', 'b'] });
    expect(rooms).toEqual([deptRoom('a'), deptRoom('b')]);
  });

  it('routes ROLES to one room per role', () => {
    const rooms = audienceToRooms({ type: AudienceType.ROLES, roles: [Role.LECTURER, Role.SRC] });
    expect(rooms).toEqual([roleRoom(Role.LECTURER), roleRoom(Role.SRC)]);
  });
});
