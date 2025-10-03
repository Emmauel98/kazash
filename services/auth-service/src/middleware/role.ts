import { Request, Response, NextFunction } from "express";

export const requireRole = (role: string)=> {
  return (req: Request, res: Response, next: NextFunction) => {
    const roles: string[] = (req as any).roles || [];
    if (!roles.includes(role)) return res.status(403).json({ error: "Forbidden" });
    next();
  };
}
