import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword } from '../common/utils/password';
import { signAccessToken, verifyAccessToken, signRefreshToken, verifyRefreshToken } from '../common/utils/jwt';
import { Role } from '@crawfordnotify/shared';

describe('password hashing', () => {
  it('produces a hash that is not the plaintext', async () => {
    const hash = await hashPassword('Password123!');
    expect(hash).not.toBe('Password123!');
    expect(hash.length).toBeGreaterThan(20);
  });

  it('verifies a correct password and rejects a wrong one', async () => {
    const hash = await hashPassword('Password123!');
    expect(await verifyPassword('Password123!', hash)).toBe(true);
    expect(await verifyPassword('wrong', hash)).toBe(false);
  });
});

describe('jwt round-trip', () => {
  it('signs and verifies an access token carrying its claims', () => {
    const token = signAccessToken({ sub: 'user-1', role: Role.LECTURER, verified: true });
    const payload = verifyAccessToken(token);
    expect(payload.sub).toBe('user-1');
    expect(payload.role).toBe(Role.LECTURER);
    expect(payload.verified).toBe(true);
  });

  it('signs and verifies a refresh token', () => {
    const token = signRefreshToken('user-9');
    expect(verifyRefreshToken(token).sub).toBe('user-9');
  });

  it('rejects a tampered token', () => {
    const token = signAccessToken({ sub: 'user-1', role: Role.STUDENT, verified: true });
    expect(() => verifyAccessToken(token + 'x')).toThrow();
  });
});
