
import type { Request, Response, NextFunction } from 'express';
import AppError from '../../utils/AppError';
import { type TErrorDetail } from '../../utils/AppError';

const emailRegex: RegExp = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateSignup = (req: Request, res: Response, next: NextFunction): void => {
    const body: unknown = req.body;
    const errors: TErrorDetail[] = [];

    // validate request body
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
        throw new AppError(400, "Validation Error", [
            {
                field: "body",
                message: "Request body must be a valid object"
            }
        ])
    }

    // validate name
    if(!('name' in body) || typeof body.name !== "string" || body.name.trim() === '') {
        errors.push({
            field: "name",
            message: "Name is required"
        })
    }

    // validate email
    if (!('email' in body) || typeof body.email !== "string" || !emailRegex.test(body.email)) {
        errors.push({
            field: "email",
            message: "Invalid email address"
        })
    }

    // validate password
    if (!('password' in body) || typeof body.password !== "string" || body.password.trim() === '') {
        errors.push({
            field: "password",
            message: "Password is required"
        })
    }

    // validate optional role
    if ('role' in body && body.role !== 'attendee' && body.role !== 'organizer') {
        errors.push({
            field: "role",
            message: "Role must be attendee or organizer"
        })
    }

    // throw validation errors
    if (errors.length > 0) {
        throw new AppError(400, "Validation Error", errors);
    }

    next();
}

const validateLogin = (req: Request, res: Response, next: NextFunction): void => {
    const body: unknown = req.body;
    const errors: TErrorDetail[] = [];

    // validate request body
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
        throw new AppError(400, "Validation Error", [
            {
                field: "body",
                message: "Request body must be a valid object"
            }
        ])
    }

    // validate email
    if(!("email" in body) || typeof body.email !== "string" || !emailRegex.test(body.email)) {
        errors.push({
            field: "email",
            message: "Invalid email address"
        })
    }

    // validate password
    if (!("password" in body) || typeof body.password !== "string" || body.password.trim() === "") {
        errors.push({
            field: "password",
            message: "Password is required"
        })
    }

    // throw validation errors
    if (errors.length > 0) {
        throw new AppError(400, "Validation Error", errors);
    }

    next();
}

export const AuthValidation = {
    validateSignup,
    validateLogin
}