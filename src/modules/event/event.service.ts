import AppError from "../../utils/AppError";
import { EventRepositories } from "./event.repository";
import type {
    TEvent,
    TCreateEventPayload,
    TUpdateEventPayload,
    TEventWithOrganizer,
    TJwtPayload
} from "../../types";

// 1. Create Event
const createEvent = async (
    payload: TCreateEventPayload,
    organizerId: number
): Promise<TEvent> => {

    const result = await EventRepositories.createEvent(
        payload,
        organizerId
    );

    return result;
};

// 2. Get All Events
const getAllEvents = async (
    search?: string
): Promise<TEvent[]> => {

    const result = await EventRepositories.getAllEvents(search);

    return result;
};

// 3. Get Event By ID
const getEventById = async (
    id: number
): Promise<TEventWithOrganizer> => {

    const event = await EventRepositories.getEventWithOrganizer(id);

    if (!event) {
        throw new AppError(404, "Event not found");
    }

    return event;
};

// 4. Update Event
const updateEvent = async (
    id: number,
    payload: TUpdateEventPayload,
    user: TJwtPayload
): Promise<TEvent> => {

    const event = await EventRepositories.findEventById(id);

    if (!event) {
        throw new AppError(404, "Event not found");
    }

    if (
        user.role !== "organizer" ||
        event.organizer_id !== user.id
    ) {
        throw new AppError(403, "Forbidden access");
    }

    let availableSeats: number | undefined;

    if (payload.total_seats !== undefined) {

        const soldTickets =
            await EventRepositories.countConfirmedTickets(id);

        if (payload.total_seats < soldTickets) {
            throw new AppError(
                400,
                "Total seats cannot be less than confirmed tickets sold"
            );
        }

        availableSeats = payload.total_seats - soldTickets;
    }

    const updatedEvent = await EventRepositories.updateEvent(
        id,
        payload,
        availableSeats
    );

    if (!updatedEvent) {
        throw new AppError(404, "Event not found");
    }

    return updatedEvent;
};

// 5. Delete Event
const deleteEvent = async (
    id: number,
    user: TJwtPayload
): Promise<null> => {

    const event = await EventRepositories.findEventById(id);

    if (!event) {
        throw new AppError(404, "Event not found");
    }

    if (
        user.role !== "organizer" ||
        event.organizer_id !== user.id
    ) {
        throw new AppError(403, "Forbidden access");
    }

    const soldTickets =
        await EventRepositories.countConfirmedTickets(id);

    if (soldTickets > 0) {
        throw new AppError(
            400,
            "Cannot delete an event with confirmed bookings"
        );
    }

    const deletedEvent = await EventRepositories.deleteEvent(id);

    if (!deletedEvent) {
        throw new AppError(404, "Event not found");
    }

    return null;
};

export const EventServices = {
    createEvent,
    getAllEvents,
    getEventById,
    updateEvent,
    deleteEvent
};