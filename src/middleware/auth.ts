import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import config from "../config";
import AppError from "../utils/AppError";
import type { TUserRole, TJwtPayload } from "../types";

const auth = (...roles: TUserRole[]) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        // 1. check if authorization header exists
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            throw new AppError(401, "Unauthorized access");
        }

        // 2. Extract token
        const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : authHeader.trim();

        if (!token) {
            throw new AppError(401, "Unauthorized access");
        }

        // 3. check JWT secret
        if(!config.jwt_secret) {
            throw new AppError(500, "Internal Server Error")
        }

        // 4. Verify JWT token
        let decoded: string | jwt.JwtPayload;
        try {
            decoded = jwt.verify(token as string, config.jwt_secret as string) as TJwtPayload;
        } catch (err) {
            throw new AppError(401, "Unauthorized access");
        }

        // 5. validate decoded payload
        if ( typeof decoded !== "object" || typeof decoded.id !== "number" || !Number.isInteger(decoded.id) || decoded.id <= 0 || (decoded.role !== "attendee" && decoded.role !== "organizer") ) {
            throw new AppError(401, "Invalid token");
        }

        const user: TJwtPayload = {
            id: decoded.id,
            role: decoded.role
        };

        // 6. check user role
        if (roles.length > 0 && !roles.includes(user.role)) {
            throw new AppError(403, "Forbidden access");
        }

        // 7. attach authenticated user to request object
        req.user = user;

        next();
    } 
};

export default auth;
