import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { User } from "../models/User";

const ACCESS_TTL = process.env.ACCESS_TOKEN_EXPIRES_IN || "15m";
const REFRESH_TTL_DAYS = Number(process.env.REFRESH_TOKEN_TTL_DAYS || "30");
const REFRESH_TTL_MS = REFRESH_TTL_DAYS * 24 * 3600 * 1000;

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET!;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;

export function signAccessToken(userId: string, roles: string[], name: string) {
    return jwt.sign({id: userId, roles, name}, ACCESS_SECRET, { expiresIn: '15m'})
//   return jwt.sign({ sub: userId, roles }, ACCESS_SECRET, { expiresIn: ACCESS_TTL });
}

export function signRefreshToken(userId: string) {
  return jwt.sign({ sub: userId }, REFRESH_SECRET, { expiresIn: `${REFRESH_TTL_DAYS}d` });
}

export async function hashToken(token: string) {
  return bcrypt.hash(token, 12);
}

export async function rotateRefreshTokenAndIssueTokens(providedToken: string) {
  // verify signature
  const payload = jwt.verify(providedToken, REFRESH_SECRET) as any;
  const userId = payload.sub as string;
  const user = await User.findById(userId);
  if (!user) throw new Error("Invalid refresh token (user not found)");

  // find matching stored hashed token
  const matchIndex = user.refreshTokens.findIndex(rt => bcrypt.compareSync(providedToken, rt.tokenHash));
  if (matchIndex === -1) {
    // possible token reuse — revoke all
    user.refreshTokens = [];
    await user.save();
    throw new Error("Refresh token invalid or reused. All sessions revoked.");
  }

  // remove used token (one-time use)
  user.refreshTokens.splice(matchIndex, 1);

  // create new refresh token
  const newRefresh = signRefreshToken(userId);
  const hashed = await hashToken(newRefresh);
  const expiresAt = new Date(Date.now() + REFRESH_TTL_MS);
  user.refreshTokens.push({ tokenHash: hashed, createdAt: new Date(), expiresAt });
  await user.save();

  const access = signAccessToken(user.id, user.roles, user.name!);
  return { accessToken: access, refreshToken: newRefresh };
}
