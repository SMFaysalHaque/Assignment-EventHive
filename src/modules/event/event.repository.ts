import { pool } from "../../db";
import type {
    TEvent,
    TCreateEventPayload,
    TUpdateEventPayload,
    TEventWithOrganizer,
    TUser
} from "../../types";

// 1. Create Event
const createEvent = async (
    payload: TCreateEventPayload,
    organizerId: number
): Promise<TEvent> => {

    const {
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price
    } = payload;

    const result = await pool.query<TEvent>(
        `
        INSERT INTO events (
            title,
            description,
            category,
            date,
            location,
            total_seats,
            available_seats,
            price,
            organizer_id
        )
        VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
        RETURNING *;
        `,
        [
            title,
            description,
            category,
            date,
            location,
            total_seats,
            price,
            organizerId
        ]
    );

    const createdEvent = result.rows[0];

    if (!createdEvent) {
        throw new Error("Failed to create event");
    }

    return createdEvent;
};

// 2. Get All Events
const getAllEvents = async (
    search?: string
): Promise<TEvent[]> => {

    if (search && search.trim() !== "") {
        const result = await pool.query<TEvent>(
            `
            SELECT * FROM events
            WHERE title ILIKE $1
            OR description ILIKE $1
            ORDER BY created_at DESC;
            `,
            [`%${search.trim()}%`]
        );

        return result.rows;
    }

    const result = await pool.query<TEvent>(
        `
        SELECT * FROM events
        ORDER BY created_at DESC;
        `
    );

    return result.rows;
};

// 3. Find Event By ID
const findEventById = async (
    id: number
): Promise<TEvent | undefined> => {

    const result = await pool.query<TEvent>(
        `
        SELECT * FROM events
        WHERE id = $1;
        `,
        [id]
    );

    return result.rows[0];
};

// 4. Get Event With Organizer
const getEventWithOrganizer = async (
    id: number
): Promise<TEventWithOrganizer | undefined> => {

    const event = await findEventById(id);

    if (!event) {
        return undefined;
    }

    const result = await pool.query<
        Pick<TUser, "id" | "name" | "email">
    >(
        `
        SELECT id, name, email
        FROM users
        WHERE id = $1;
        `,
        [event.organizer_id]
    );

    const organizer = result.rows[0];

    if (!organizer) {
        throw new Error("Event organizer not found");
    }

    return {
        ...event,
        organizer
    };
};

// 5. Count Confirmed Tickets
const countConfirmedTickets = async (
    eventId: number
): Promise<number> => {

    const result = await pool.query<{ sold: string }>(
        `
        SELECT COALESCE(SUM(tickets_booked), 0) AS sold
        FROM bookings
        WHERE event_id = $1
        AND status = 'confirmed';
        `,
        [eventId]
    );

    return Number(result.rows[0]?.sold ?? 0);
};

// 6. Update Event
const updateEvent = async (
    id: number,
    payload: TUpdateEventPayload,
    availableSeats?: number
): Promise<TEvent | undefined> => {

    const allowedFields: (keyof TUpdateEventPayload)[] = [
        "title",
        "description",
        "category",
        "date",
        "location",
        "total_seats",
        "price"
    ];

    const setClauses: string[] = [];
    const values: (string | number | Date)[] = [];

    for (const field of allowedFields) {
        const value = payload[field];

        if (value !== undefined) {
            values.push(value);

            setClauses.push(
                `${field} = $${values.length}`
            );
        }
    }

    if (payload.total_seats !== undefined) {
        if (availableSeats === undefined) {
            throw new Error(
                "Available seats calculation is required"
            );
        }

        values.push(availableSeats);

        setClauses.push(
            `available_seats = $${values.length}`
        );
    }

    if (setClauses.length === 0) {
        throw new Error("No fields provided for update");
    }

    setClauses.push("updated_at = NOW()");

    values.push(id);

    const result = await pool.query<TEvent>(
        `
        UPDATE events
        SET ${setClauses.join(", ")}
        WHERE id = $${values.length}
        RETURNING *;
        `,
        values
    );

    return result.rows[0];
};

// 7. Delete Event
const deleteEvent = async (
    id: number
): Promise<boolean> => {

    const result = await pool.query(
        `
        DELETE FROM events
        WHERE id = $1;
        `,
        [id]
    );

    return result.rowCount === 1;
};

export const EventRepositories = {
    createEvent,
    getAllEvents,
    findEventById,
    getEventWithOrganizer,
    countConfirmedTickets,
    updateEvent,
    deleteEvent
};