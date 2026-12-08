import { Router } from "express";
import auth from "../../middleware/auth";
import { BookingController } from "./booking.controller";
import { BookingValidation } from "./booking.validation";

const router = Router();

// 1. Create Booking
router.post(
    "/",
    auth(),
    BookingValidation.validateCreateBooking,
    BookingController.createBooking
);

// 2. Get User Bookings
router.get(
    "/",
    auth(),
    BookingController.getUserBookings
);

// 3. Cancel Booking
router.patch(
    "/:id/cancel",
    auth(),
    BookingValidation.validateBookingId,
    BookingController.cancelBooking
);

export const BookingRoutes = router;