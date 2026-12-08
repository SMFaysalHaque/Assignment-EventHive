import type { Request, Response } from "express";
import { EventServices } from "./event.service";
import { sendResponse } from "../../utils/sendResponse";
import AppError from "../../utils/AppError";
import type {
    TCreateEventPayload,
    TUpdateEventPayload
} from "../../types";

// 1. Create Event
const createEvent = async (
    req: Request,
    res: Response
): Promise<void> => {

    if (!req.user) {
        throw new AppError(401, "Unauthorized access");
    }

    const payload = req.body as TCreateEventPayload;

    const result = await EventServices.createEvent(
        payload,
        req.user.id
    );

    sendResponse(res, {
        success: true,
        statusCode: 201,
        message: "Event created successfully",
        data: result
    });
};

// 2. Get All Events
const getAllEvents = async (
    req: Request,
    res: Response
): Promise<void> => {

    const search = req.query.search;

    if (search !== undefined && typeof search !== "string") {
        throw new AppError(400, "Validation Error", [{
            field: "search",
            message: "Search must be a string"
        }]);
    }

    const result = await EventServices.getAllEvents(search);

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Events retrieved successfully",
        data: result
    });
};

// 3. Get Event By ID
const getEventById = async (
    req: Request,
    res: Response
): Promise<void> => {

    const id = Number(req.params.id);

    const result = await EventServices.getEventById(id);

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Event retrieved successfully",
        data: result
    });
};

// 4. Update Event
const updateEvent = async (
    req: Request,
    res: Response
): Promise<void> => {

    if (!req.user) {
        throw new AppError(401, "Unauthorized access");
    }

    const id = Number(req.params.id);

    const payload = req.body as TUpdateEventPayload;

    const result = await EventServices.updateEvent(
        id,
        payload,
        req.user
    );

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Event updated successfully",
        data: result
    });
};

// 5. Delete Event
const deleteEvent = async (
    req: Request,
    res: Response
): Promise<void> => {

    if (!req.user) {
        throw new AppError(401, "Unauthorized access");
    }

    const id = Number(req.params.id);

    const result = await EventServices.deleteEvent(
        id,
        req.user
    );

    sendResponse(res, {
        success: true,
        statusCode: 200,
        message: "Event deleted successfully",
        data: result
    });
};

export const EventController = {
    createEvent,
    getAllEvents,
    getEventById,
    updateEvent,
    deleteEvent
};