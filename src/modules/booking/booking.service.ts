import AppError from "../../utils/AppError";
import { BookingRepositories } from "./booking.repository";
import { EventRepositories } from "../event/event.repository";

import type {
    TBooking,
    TCreateBookingPayload,
    TBookingWithEvent
} from "../../types";

// 1. Create Booking
const createBooking = async (
    payload: TCreateBookingPayload,
    attendeeId: number
): Promise<TBooking> => {

    const { event_id, tickets_booked } = payload;

    const event = await EventRepositories.findEventById(event_id);

    if (!event) {
        throw new AppError(404, "Event not found");
    }

    if (event.organizer_id === attendeeId) {
        throw new AppError(403, "Cannot book your own event");
    }

    if (event.date.getTime() <= Date.now()) {
        throw new AppError(400, "Event has already passed");
    }

    if (event.available_seats < tickets_booked) {
        throw new AppError(
            400,
            "Insufficient available seats for this event"
        );
    }

    const seatsUpdated =
        await BookingRepositories.decreaseAvailableSeats(
            event_id,
            tickets_booked
        );

    if (!seatsUpdated) {
        throw new AppError(404, "Event not found");
    }

    const result = await BookingRepositories.createBooking(
        payload,
        attendeeId,
        String(event.price)
    );

    return result;
};

// 2. Get User Bookings
const getUserBookings = async (
    attendeeId: number
): Promise<TBookingWithEvent[]> => {

    const result =
        await BookingRepositories.getUserBookings(attendeeId);

    return result;
};

// 3. Cancel Booking
const cancelBooking = async (
    id: number,
    attendeeId: number
): Promise<TBooking> => {

    const booking =
        await BookingRepositories.findBookingById(id);

    if (!booking) {
        throw new AppError(404, "Booking not found");
    }

    if (booking.attendee_id !== attendeeId) {
        throw new AppError(403, "Forbidden access");
    }

    if (booking.status === "cancelled") {
        throw new AppError(409, "Booking is already cancelled");
    }

    const event =
        await EventRepositories.findEventById(booking.event_id);

    if (!event) {
        throw new AppError(404, "Event not found");
    }

    if (event.date.getTime() <= Date.now()) {
        throw new AppError(400, "Event has already passed");
    }

    const cancelledBooking =
        await BookingRepositories.cancelBooking(id);

    if (!cancelledBooking) {
        throw new AppError(404, "Booking not found");
    }

    const seatsUpdated =
        await BookingRepositories.increaseAvailableSeats(
            booking.event_id,
            booking.tickets_booked
        );

    if (!seatsUpdated) {
        throw new AppError(404, "Event not found");
    }

    return cancelledBooking;
};

export const BookingServices = {
    createBooking,
    getUserBookings,
    cancelBooking
};