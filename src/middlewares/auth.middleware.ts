import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { createRemoteJWKSet, jwtVerify } from "jose";
import User from "../modules/users/user.model.js";

interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

const betterAuthURL = process.env.BETTER_AUTH_URL || "http://localhost:5000";

const JWKS = createRemoteJWKSet(
  new URL(`${betterAuthURL}/api/better-auth/jwks`)
);

export const verifyToken = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided.",
      });
    }

    const token = authHeader.split(" ")[1];

    let user;

    try {
      // Verify BetterAuth JWT using its public JWKS
      const { payload } = await jwtVerify(token, JWKS, {
        issuer: betterAuthURL,
        audience: betterAuthURL,
      });

      if (typeof payload.email !== "string") {
        return res.status(401).json({
          success: false,
          message: "Invalid BetterAuth token.",
        });
      }

      user = await User.findOne({
        email: payload.email.toLowerCase(),
      });
    } catch {
      // Backward compatibility with existing JWT
      try {
        const decoded = jwt.verify(
          token,
          process.env.JWT_SECRET as string
        ) as { id: string };

        user = await User.findById(decoded.id);
      } catch {
        return res.status(401).json({
          success: false,
          message: "Invalid or expired token.",
        });
      }
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your account has been blocked.",
      });
    }

    if (user.role === "SELLER" && user.isSuspended) {
      return res.status(403).json({
        success: false,
        message: "Your seller account has been suspended.",
      });
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Authentication failed.",
    });
  }
};
