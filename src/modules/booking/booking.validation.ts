import type {
    Request,
    Response,
    NextFunction
} from "express";

import AppError, {
    type TErrorDetail
} from "../../utils/AppError";

// Helper Function
const isPositiveInteger = (value: unknown): boolean => {
    return (
        typeof value === "number" &&
        Number.isInteger(value) &&
        value > 0 &&
        value <= 2147483647
    );
};

// 1. Validate Create Booking
const validateCreateBooking = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {

    const body: unknown = req.body;
    const errors: TErrorDetail[] = [];

    if (
        typeof body !== "object" ||
        body === null ||
        Array.isArray(body)
    ) {
        throw new AppError(400, "Validation Error", [
            {
                field: "body",
                message: "Request body must be an object"
            }
        ]);
    }

    const { event_id, tickets_booked } =
        body as Record<string, unknown>;

    if (!isPositiveInteger(event_id)) {
        errors.push({
            field: "event_id",
            message: "Event ID must be a valid positive integer"
        });
    }

    if (!isPositiveInteger(tickets_booked)) {
        errors.push({
            field: "tickets_booked",
            message: "Tickets booked must be a valid positive integer"
        });
    }

    if (errors.length > 0) {
        throw new AppError(400, "Validation Error", errors);
    }

    next();
};

// 2. Validate Booking ID
const validateBookingId = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {

    const id = req.params.id;

    if (
        typeof id !== "string" ||
        !/^\d+$/.test(id) ||
        !isPositiveInteger(Number(id))
    ) {
        throw new AppError(400, "Validation Error", [
            {
                field: "id",
                message: "Booking ID must be a valid positive integer"
            }
        ]);
    }

    next();
};

export const BookingValidation = {
    validateCreateBooking,
    validateBookingId
};