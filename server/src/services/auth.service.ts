import type { Response } from 'express';
import { User, type UserDoc } from '../models/User';
import {
  REFRESH_COOKIE,
  refreshCookieOptions,
  signAccessToken,
  signRefreshToken,
} from '../utils/token';

export const DEMO_EMAIL = 'demo@intellmeet.app';
export const DEMO_PASSWORD = 'demo1234';

/** Sign an access token + set the refresh cookie, returning the client payload. */
export function issueSession(res: Response, user: UserDoc) {
  const accessToken = signAccessToken({
    sub: user.id,
    role: user.role,
    name: user.name,
    email: user.email,
  });
  const refreshToken = signRefreshToken({ sub: user.id, ver: user.tokenVersion });
  res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions());
  return { user: user.toJSON(), accessToken };
}

export function clearSession(res: Response) {
  res.clearCookie(REFRESH_COOKIE, { ...refreshCookieOptions(), maxAge: undefined });
}

/** Find or lazily create the shared demo account. */
export async function getOrCreateDemoUser(): Promise<UserDoc> {
  let user = await User.findOne({ email: DEMO_EMAIL }).select('+password');
  if (!user) {
    user = await User.create({
      name: 'Demo User',
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      role: 'admin',
      title: 'Product Lead',
    });
  }
  return user as UserDoc;
}
