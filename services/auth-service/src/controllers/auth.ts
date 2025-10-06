import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { User } from "../models/User";
import { signAccessToken, signRefreshToken, hashToken, rotateRefreshTokenAndIssueTokens } from "../services/token";
import { producer } from "../kafka/kafka-client";


export const register =  async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;
  if (!email || !password || !name) return res.status(400).json({ error: "name, email & password required" });

  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ error: "Email already registered" });

  const hashUsersPassword = await bcrypt.hash(password, 12);
  const user = await User.create({ email, password: hashUsersPassword, name });

  const accessToken = signAccessToken(JSON.stringify(user._id), user.roles, user.name!);
  const refreshToken = signRefreshToken(JSON.stringify(user._id));
  const hashed = await hashToken(refreshToken);
  console.log(user)
  user.refreshTokens.push({ tokenHash: hashed, createdAt: new Date(), expiresAt: new Date(Date.now() + Number(process.env.REFRESH_TOKEN_TTL_DAYS || 30) * 24 * 3600 * 1000) });
  await user.save();

  //  Publish user.registered event
    const userRegistered = await producer.send({
      topic: "user.registered",
      messages: [
        {
          key: user?._id.toString(),
          value: JSON.stringify({
            userId: user?._id,
            email: user?.email,
            role: 'user',
            name: user?.name
          }),
        },
      ],
    });

    console.log("Message sent successfully:", userRegistered)

  return res.json({ accessToken, refreshToken });
  } catch (error) {
    console.log(error);
    console.error(error);
  }
  
}

export const login =  async  (req: Request, res: Response)=> {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !user.password) return res.status(401).json({ error: "Invalid credentials" });

  const comparePassword = await bcrypt.compare(password, user.password);
  if (!comparePassword) return res.status(401).json({ error: "Invalid credentials" });

  const accessToken = signAccessToken(user.id, user.roles, user.name!);
  const refreshToken = signRefreshToken(user.id);
  const hashed = await hashToken(refreshToken);
  user.refreshTokens.push({ tokenHash: hashed, createdAt: new Date(), expiresAt: new Date(Date.now() + Number(process.env.REFRESH_TOKEN_TTL_DAYS || 30) * 24 * 3600 * 1000) });
  await user.save();

  return res.json({ accessToken, refreshToken });
}

export const refresh =  async  (req: Request, res: Response)=> {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ error: "refreshToken required" });
  try {
    const tokens = await rotateRefreshTokenAndIssueTokens(refreshToken);
    return res.json(tokens);
  } catch (err:any) {
    return res.status(401).json({ error: err.message || "Invalid refresh" });
  }
}

export const logout = async  (req: Request, res: Response)=> {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ error: "refreshToken required" });
  try {
    const payload = (require("jsonwebtoken") as any).verify(refreshToken, process.env.JWT_REFRESH_SECRET) as any;
    const userId = payload.sub as string;
    const user = await User.findById(userId);
    if (!user) return res.json({ ok: true });
    user.refreshTokens = user.refreshTokens.filter(rt => !bcrypt.compareSync(refreshToken, rt.tokenHash));
    await user.save();
    return res.json({ ok: true });
  } catch (err) {
    // token invalid, respond ok to avoid info leakage
    return res.json({ ok: true });
  }
}

export async function me(req: Request, res: Response) {
  const userId = (req as any).userId;
  const user = await User.findById(userId).select("-password -refreshTokens");
  if (!user) return res.status(404).json({ error: "Not found" });
  return res.json({ user });
}
