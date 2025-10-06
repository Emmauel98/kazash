import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { User } from "../models/User";
import { signAccessToken, signRefreshToken, hashToken } from "../services/token";
import dotenv from "dotenv";

dotenv.config();

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID!,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
  callbackURL: process.env.GOOGLE_CALLBACK_URL!
}, async (accessToken, refreshToken, profile, done) => {
  try {
    const email = profile.emails?.[0].value!; 
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ email, provider: "google", name: profile.displayName });
    }
    // issue tokens and attach to profile
    const access = signAccessToken(user.id, user.roles, user.name!);
    const refresh = signRefreshToken(user.id);
    const hashed = await hashToken(refresh);
    user.refreshTokens.push({ tokenHash: hashed, createdAt: new Date(), expiresAt: new Date(Date.now() + Number(process.env.REFRESH_TOKEN_TTL_DAYS || 30) * 24 * 3600 * 1000) });
    await user.save();
    done(null, { user, access, refresh });
  } catch (err) {
    done(err as any);
  }
}));
