import jwt, { SignOptions } from 'jsonwebtoken';
import { AccessTokenPayload, Role } from '@crawfordnotify/shared';
import { env } from '../../config/env';

interface RefreshPayload {
  sub: string;
}

export const signAccessToken = (payload: AccessTokenPayload): string =>
  jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_TTL } as SignOptions);

export const signRefreshToken = (userId: string): string =>
  jwt.sign({ sub: userId } satisfies RefreshPayload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_TTL,
  } as SignOptions);

export const verifyAccessToken = (token: string): AccessTokenPayload =>
  jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;

export const verifyRefreshToken = (token: string): RefreshPayload =>
  jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshPayload;

export type { RefreshPayload, Role };
