import { pool } from "../../db";
import type {
    TBooking,
    TCreateBookingPayload,
    TBookingWithEvent,
    TEvent
} from "../../types";

// 1. Create Booking
const createBooking = async (
    payload: TCreateBookingPayload,
    attendeeId: number,
    price: string
): Promise<TBooking> => {

    const { event_id, tickets_booked } = payload;

    const result = await pool.query<TBooking>(
        `
        INSERT INTO bookings (
            event_id,
            attendee_id,
            tickets_booked,
            total_price
        )
        VALUES ($1, $2, $3, $4::numeric * $3::int)
        RETURNING *;
        `,
        [event_id, attendeeId, tickets_booked, price]
    );

    const booking = result.rows[0];

    if (!booking) {
        throw new Error("Failed to create booking");
    }

    return booking;
};

// 2. Get User Bookings
const getUserBookings = async (
    attendeeId: number
): Promise<TBookingWithEvent[]> => {

    const bookingResult = await pool.query<TBooking>(
        `
        SELECT *
        FROM bookings
        WHERE attendee_id = $1
        ORDER BY created_at DESC;
        `,
        [attendeeId]
    );

    const bookings = bookingResult.rows;

    if (bookings.length === 0) {
        return [];
    }

    const eventIds = bookings.map(
        booking => booking.event_id
    );

    const eventResult = await pool.query<
        Pick<TEvent, "id" | "title" | "date" | "location">
    >(
        `
        SELECT id, title, date, location
        FROM events
        WHERE id = ANY($1::int[]);
        `,
        [eventIds]
    );

    const events = eventResult.rows;

    return bookings.map(booking => {

        const event = events.find(
            event => event.id === booking.event_id
        );

        if (!event) {
            throw new Error("Booking event not found");
        }

        return {
            id: booking.id,
            event,
            tickets_booked: booking.tickets_booked,
            total_price: booking.total_price,
            status: booking.status,
            created_at: booking.created_at
        };
    });
};

// 3. Find Booking By ID
const findBookingById = async (
    id: number
): Promise<TBooking | undefined> => {

    const result = await pool.query<TBooking>(
        `
        SELECT *
        FROM bookings
        WHERE id = $1;
        `,
        [id]
    );

    return result.rows[0];
};

// 4. Decrease Available Seats
const decreaseAvailableSeats = async (
    eventId: number,
    tickets: number
): Promise<boolean> => {

    const result = await pool.query(
        `
        UPDATE events
        SET available_seats = available_seats - $1,
            updated_at = NOW()
        WHERE id = $2;
        `,
        [tickets, eventId]
    );

    return result.rowCount === 1;
};

// 5. Increase Available Seats
const increaseAvailableSeats = async (
    eventId: number,
    tickets: number
): Promise<boolean> => {

    const result = await pool.query(
        `
        UPDATE events
        SET available_seats = available_seats + $1,
            updated_at = NOW()
        WHERE id = $2;
        `,
        [tickets, eventId]
    );

    return result.rowCount === 1;
};

// 6. Cancel Booking
const cancelBooking = async (
    id: number
): Promise<TBooking | undefined> => {

    const result = await pool.query<TBooking>(
        `
        UPDATE bookings
        SET status = 'cancelled',
            updated_at = NOW()
        WHERE id = $1
        RETURNING *;
        `,
        [id]
    );

    return result.rows[0];
};

export const BookingRepositories = {
    createBooking,
    getUserBookings,
    findBookingById,
    decreaseAvailableSeats,
    increaseAvailableSeats,
    cancelBooking
};