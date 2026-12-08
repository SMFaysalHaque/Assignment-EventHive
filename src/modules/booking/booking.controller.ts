import type { Request, Response } from "express";
import { BookingServices } from "./booking.service";
import { sendResponse } from "../../utils/sendResponse";
import AppError from "../../utils/AppError";

import type {
    TCreateBookingPayload,
    TBooking,
    TBookingWithEvent
} from "../../types";

// 1. Create Booking
const createBooking = async (
    req: Request,
    res: Response
): Promise<void> => {

    if (!req.user) {
        throw new AppError(401, "Unauthorized access");
    }

    const payload = req.body as TCreateBookingPayload;

    const result: TBooking =
        await BookingServices.createBooking(
            payload,
            req.user.id
        );

    sendResponse(res, {
        success: true,
        statusCode: 201,
        message: "Tickets booked successfully",
        data: result
    });
};

// 2. Get User Bookings
const getUserBookings = async (
    req: Request,
    res: Response
): Promise<void> => {

    if (!req.user) {
        throw new AppError(401, "Unauthorized access");
    }

    const result: TBookingWithEvent[] =
        await BookingServices.getUserBookings(req.user.id);

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Bookings retrieved successfully",
        data: result
    });
};

// 3. Cancel Booking
const cancelBooking = async (
    req: Request,
    res: Response
): Promise<void> => {

    if (!req.user) {
        throw new AppError(401, "Unauthorized access");
    }

    const id = Number(req.params.id);

    const result: TBooking =
        await BookingServices.cancelBooking(
            id,
            req.user.id
        );

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Booking cancelled successfully",
        data: result
    });
};

export const BookingController = {
    createBooking,
    getUserBookings,
    cancelBooking
};