import type { Request, Response, NextFunction } from "express"
import AppError, { type TErrorDetail } from "../../utils/AppError"

const allowedFields = ["title", "description", "category", "date", "location", "total_seats", "price"]

// check whether the request body is a valid object
const isValidBody = (body: unknown): body is Record<string, unknown> => {
    return (
        typeof body === "object" && body !== null && !Array.isArray(body)
    )
};

// validate an individual event field
const validateField = (
    field: string,
    value: unknown,
    errors: TErrorDetail[]
): void => {
    switch (field) {
        case "title":
            case "description":
                case "category":
                    case "location":
                        if (
                            typeof value !== "string" || value.trim() === ""
                        ) {
                            errors.push({
                                field: field,
                                message: `${field} must be non-empty string`
                            })
                        }
                        break;

                        case "date":
                            if (
                                typeof value !== "string" ||
                                Number.isNaN(Date.parse(value))
                            ) {
                                errors.push({
                                    field: field,
                                    message: "Date must be a valid date string"
                                })
                            }
                            break;
                        
                        case "total_seats":
                            if (
                                typeof value !== "number" || !Number.isInteger(value) || value <= 0 || value > 2147483647
                            ) {
                                errors.push({
                                    field: field,
                                    message: "Total seats must be a valid positive integer"
                                })
                            }
                            break;
                        
                        case "price":
                            if (
                                typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 9999999999.99 || !/^\d+(\.\d{1,2})?$/.test(String(value))
                            ) {
                                errors.push({
                                    field: field,
                                    message: "Price must be a non-negative number with at most two decimal places"
                                })
                            }
                            break;
    }
}

const validateCreateEvent = (req: Request, res: Response, next: NextFunction): void => {
    const body: unknown = req.body
    const errors: TErrorDetail[] = [];
    
    if (!isValidBody(body)) {
        throw new AppError(400, "Validation Error", [{
            field: "body",
            message: "Request body must be an object"
        }])
    }

    for (const field of allowedFields) {
        validateField(field, body[field], errors);
    }

    if (errors.length > 0) {
        throw new AppError(400, "Validation Error", errors)
    }

    next()
}

const validateUpdateEvent = (req: Request, res: Response, next: NextFunction): void => {
    const body: unknown = req.body;
    const errors: TErrorDetail[] = [];

    if (!isValidBody(body)) {
        throw new AppError(400, "Validation Error", [{
            field: "body",
            message: "Request body must be an object"
        }])
    }

    const providedFields = Object.keys(body);

    if (providedFields.length === 0) {
        throw new AppError(400, "Validation Error", [{
            field: "body",
            message: "At least one updatable field is required"
        }])
    }

    for (const field of providedFields) {
        if (!allowedFields.includes(field)) {
            errors.push({
                field: field,
                message: `${field} is not an update field`
            })
            continue
        }
        validateField(field, body[field], errors)
    }

    if (errors.length > 0) {
        throw new AppError(400, "Validation Error", errors)
    }

    next()
}

// event id validation
const validateEventId = (req: Request, res: Response, next: NextFunction): void => {
    const id = req.params.id;

    if (
        typeof id !== "string" || !/^\d+$/.test(id) ||
        !Number.isInteger(Number(id)) ||
        Number(id) <= 0 ||
        Number(id) > 2147483647
    ) {
        throw new AppError(400, "Validation Error", [{
            field: "id",
            message: "Event ID must be a valid positive integer"
        }])
    }

    next()
}

export const EventValidation = {
    validateCreateEvent,
    validateUpdateEvent,
    validateEventId
}