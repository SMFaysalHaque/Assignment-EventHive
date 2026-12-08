export type TUserRole = "attendee" | "organizer"

export type TSignupPayload = {
    name: string
    email: string
    password: string
    role?: TUserRole
}

export type TLoginPayload = {
    email: string
    password: string
}

export type TUser = {
    id: number
    name: string
    email: string
    password: string
    role: TUserRole
    created_at: Date
    updated_at: Date
}

export type TJwtPayload = {
    id: number
    role: TUserRole
}

export type TLoginResponse = {
    token: string
    user: Pick<TUser, "id" | "name" | "email" | "role">
}

export type TCreateEventPayload = {
    title: string
    description: string
    category: string
    date: string
    location: string
    total_seats: number
    price: number
}

export type TEvent = {
    id: number
    title: string
    description: string
    category: string
    date: Date
    location: string
    total_seats: number
    available_seats: number
    price: string
    organizer_id: number
    created_at: Date
    updated_at: Date
}

export type TUpdateEventPayload = Partial<TCreateEventPayload>;

export type TEventWithOrganizer = TEvent & {
    organizer: Pick<TUser, "id" | "name" | "email">
};

export type TBookingStatus = "confirmed" | "cancelled";

export type TCreateBookingPayload = {
    event_id: number;
    tickets_booked: number;
};

export type TBooking = {
    id: number;
    event_id: number;
    attendee_id: number;
    tickets_booked: number;
    total_price: string;
    status: TBookingStatus;
    created_at: Date;
    updated_at: Date;
};

export type TBookingWithEvent = Pick<
    TBooking,
    "id" | "tickets_booked" | "total_price" | "status" | "created_at"
> & {
    event: Pick<TEvent, "id" | "title" | "date" | "location">;
};

declare global {
    namespace Express {
        interface Request {
            user?: TJwtPayload;
        }
    }
}