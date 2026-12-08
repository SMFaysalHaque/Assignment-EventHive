import express, { type Application, type Request, type Response } from "express"
import { globalErrorHandler } from "./middleware/globalErrorHandler"
import { AuthRoutes } from "./modules/auth/auth.route"
import { EventRoutes } from "./modules/event/event.route";
import { BookingRoutes } from "./modules/booking/booking.route";

const app: Application = express()

// parse incoming JSON payloads
app.use(express.json())

// Application Routes
app.use("/api/v1/auth", AuthRoutes)
app.use("/api/v1/events", EventRoutes)
app.use("/api/v1/bookings", BookingRoutes)

// Root Route
app.get('/', (req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        data: null,
        message: "EventHive API is running!"
    })
})

// Global Error Handler
app.use(globalErrorHandler)


export default app
