import { Router } from "express";
import auth from "../../middleware/auth";
import { EventController } from "./event.controller";
import { EventValidation } from "./event.validation";

const router = Router();

// 1. Create Event
router.post(
    "/",
    auth("organizer"),
    EventValidation.validateCreateEvent,
    EventController.createEvent
);

// 2. Get All Events
router.get(
    "/",
    EventController.getAllEvents
);

// 3. Get Event By ID
router.get(
    "/:id",
    EventValidation.validateEventId,
    EventController.getEventById
);

// 4. Update Event
router.patch(
    "/:id",
    auth(),
    EventValidation.validateEventId,
    EventValidation.validateUpdateEvent,
    EventController.updateEvent
);

// 5. Delete Event
router.delete(
    "/:id",
    auth(),
    EventValidation.validateEventId,
    EventController.deleteEvent
);

export const EventRoutes = router;