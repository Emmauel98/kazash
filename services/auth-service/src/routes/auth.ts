import { Router } from "express";
import * as ctrl from "../controllers/auth";
import { authenticate } from "../middleware/auth";
import { requireRole } from "../middleware/role";
import { authRateLimiter } from "../middleware/rateLimiter";
import { registerSchema, loginSchema, validate } from "../validation/auth";
import passport from "passport";

const router = Router();

router.post("/register", authRateLimiter, validate(registerSchema), ctrl.register);
router.post("/login", authRateLimiter, validate(loginSchema), ctrl.login);
router.post("/refresh", ctrl.refresh);
router.post("/logout", ctrl.logout);
router.get("/me", authenticate, ctrl.me);

// Admin-only example
router.get("/admin-only", authenticate, requireRole("admin"), (req, res) => {
  res.json({ msg: "admin content" });
});

// Google OAuth
router.get("/google", passport.authenticate("google", { scope: ["email", "profile"] }));
router.get("/google/callback", passport.authenticate("google", { session: false }), (req, res) => {
  // passport done() passed { access, refresh }
  // passport returns user info in req.user or authInfo depending on implementation
  const authInfo = (req as any).authInfo || (req.user as any);
  res.json({ accessToken: authInfo.access, refreshToken: authInfo.refresh });
});

export default router;
