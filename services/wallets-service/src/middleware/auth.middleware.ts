import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";


export interface AuthRequest extends Request {
  userId?: string;
  roles?: string[];
}

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || "dev-access-secret";

export const authenticate = (req: Request, res: Response, next: NextFunction)=> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });
  const token = header.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET!) as any;
    (req as any).userId = payload.sub;
    (req as any).roles = payload.roles || [];
    return next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}





export function requireRole(role: string) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.roles || !req.roles.includes(role)) {
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  };
}

