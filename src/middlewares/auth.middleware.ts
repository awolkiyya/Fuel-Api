import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import prisma from "../config/db";

/*
|--------------------------------------------------------------------------
| USER ROLE
|--------------------------------------------------------------------------
|
| Keep this synchronized with the Prisma UserRole enum:
|
| admin
| station_manager
| station_staff
| driver
|
*/

export enum UserRole {
  ADMIN = "admin",
  STATION_MANAGER = "station_manager",
  STATION_STAFF = "station_staff",
  DRIVER = "driver",
}


/*
|--------------------------------------------------------------------------
| AUTHENTICATED USER
|--------------------------------------------------------------------------
*/

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
  stationId: string | null;
}


/*
|--------------------------------------------------------------------------
| AUTH REQUEST
|--------------------------------------------------------------------------
|
| Controllers and authorization middleware can safely access:
|
| req.user.id
| req.user.role
| req.user.stationId
|
*/

export interface AuthRequest extends Request {
  user?: AuthenticatedUser;
}


/*
|--------------------------------------------------------------------------
| JWT PAYLOAD
|--------------------------------------------------------------------------
|
| The JWT is used only to identify the user.
|
| IMPORTANT:
|
| Do NOT use role or stationId from the JWT as the authorization
| source of truth.
|
| We reload the current user from the database below.
|
*/

interface TokenPayload extends JwtPayload {
  id: string;
}


/*
|--------------------------------------------------------------------------
| AUTHENTICATION MIDDLEWARE
|--------------------------------------------------------------------------
|
| Responsibilities:
|
| 1. Require Bearer token
| 2. Verify JWT signature
| 3. Extract user ID
| 4. Load current user from database
| 5. Verify account status
| 6. Attach current database user to req.user
|
| Authorization is handled separately by:
|
| requireRole()
| requirePermission()
| requireStationAccess()
|
|--------------------------------------------------------------------------
*/

export const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  /*
  |--------------------------------------------------------------------------
  | 1. AUTHORIZATION HEADER
  |--------------------------------------------------------------------------
  */

  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authorization token missing",
      code: "AUTH_TOKEN_MISSING",
    });
  }


  /*
  |--------------------------------------------------------------------------
  | 2. EXTRACT TOKEN
  |--------------------------------------------------------------------------
  */

  const token = authHeader
    .substring(7)
    .trim();

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Authorization token missing",
      code: "AUTH_TOKEN_MISSING",
    });
  }


  try {
    /*
    |--------------------------------------------------------------------------
    | 3. JWT SECRET
    |--------------------------------------------------------------------------
    */

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      console.error(
        "JWT_SECRET is not configured"
      );

      return res.status(500).json({
        success: false,
        message: "Authentication configuration error",
        code: "AUTH_CONFIG_ERROR",
      });
    }


    /*
    |--------------------------------------------------------------------------
    | 4. VERIFY JWT
    |--------------------------------------------------------------------------
    |
    | Only use the JWT to identify the user.
    |
    | Do NOT trust:
    |
    | decoded.role
    | decoded.stationId
    |
    */

    const decoded = jwt.verify(
      token,
      secret
    ) as TokenPayload;


    /*
    |--------------------------------------------------------------------------
    | 5. VALIDATE USER ID
    |--------------------------------------------------------------------------
    */

    if (
      !decoded.id ||
      typeof decoded.id !== "string"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token",
        code: "AUTH_TOKEN_INVALID",
      });
    }


    /*
    |--------------------------------------------------------------------------
    | 6. LOAD CURRENT USER
    |--------------------------------------------------------------------------
    |
    | Database is the source of truth for:
    |
    | - role
    | - account status
    | - station ownership
    |
    */

    const user = await prisma.user.findUnique({
      where: {
        id: decoded.id,
      },

      select: {
        id: true,
        role: true,
        status: true,
        stationId: true,
      },
    });


    /*
    |--------------------------------------------------------------------------
    | 7. USER MUST EXIST
    |--------------------------------------------------------------------------
    */

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
        code: "AUTH_USER_NOT_FOUND",
      });
    }


    /*
    |--------------------------------------------------------------------------
    | 8. ACCOUNT STATUS
    |--------------------------------------------------------------------------
    |
    | This prevents disabled users from continuing to use
    | previously issued JWT tokens.
    |
    */

    if (user.status !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
        code: "ACCOUNT_INACTIVE",
      });
    }


    /*
    |--------------------------------------------------------------------------
    | 9. ATTACH DATABASE USER
    |--------------------------------------------------------------------------
    |
    | IMPORTANT:
    |
    | stationId can legitimately be NULL for:
    |
    | - admin
    | - driver
    | - unassigned users
    |
    */

    req.user = {
      id: user.id,
      role: user.role as UserRole,
      stationId: user.stationId,
    };


    /*
    |--------------------------------------------------------------------------
    | 10. CONTINUE
    |--------------------------------------------------------------------------
    */

    return next();

  } catch (error) {

    /*
    |--------------------------------------------------------------------------
    | JWT ERROR
    |--------------------------------------------------------------------------
    */

    console.error(
      "AUTHENTICATION ERROR:",
      error
    );

    return res.status(401).json({
      success: false,
      message: "Token expired or invalid",
      code: "AUTH_TOKEN_INVALID",
    });
  }
};