import type { NextFunction, Request, Response } from "express";
import AppError, { type TErrorDetail } from "../utils/AppError";

export const globalErrorHandler = (
    err: unknown,
    req: Request,
    res: Response,
    next: NextFunction
): void => {

    if (res.headersSent) {
        next(err);
        return;
    }

    let statusCode: number = 500;
    let message: string = "Internal Server Error";
    let errors: TErrorDetail[] | undefined = undefined;

    if (err instanceof AppError) {
        statusCode = err.statusCode;
        message = err.message;
        errors = err.errors;
    } else if (
        typeof err === "object" &&
        err !== null &&
        "type" in err &&
        err.type === "entity.parse.failed"
    ) {
        statusCode = 400;
        message = "Invalid JSON body";
    }

    res.status(statusCode).json({
        success: false,
        message: message,
        errors: errors
    });

};