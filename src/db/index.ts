import { Pool } from "pg";
import config from "../config";

if (!config.connection_string) {
    throw new Error ( "Database URL is required!")
}

export const pool = new Pool ({
    connectionString: config.connection_string
})

export const initDB = async () => {
    await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'attendee' CHECK (role IN ('attendee', 'organizer')),

            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        `)

        await pool.query(`
            CREATE TABLE IF NOT EXISTS events (
            id SERIAL PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            category TEXT NOT NULL,
            date TIMESTAMPTZ NOT NULL,
            location TEXT NOT NULL,
            total_seats INT NOT NULL CHECK (total_seats > 0),
            available_seats INT NOT NULL CHECK (available_seats BETWEEN 0 AND total_seats),
            price DECIMAL(12, 2) NOT NULL CHECK (price >= 0),
            organizer_id INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,

            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        `)
              
        await pool.query(`
            CREATE TABLE IF NOT EXISTS bookings (
            id SERIAL PRIMARY KEY,
            event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
            attendee_id INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
            tickets_booked INT NOT NULL CHECK (tickets_booked > 0),
            total_price DECIMAL(22, 2) NOT NULL,
            status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),

            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        `)

    console.log("Database initialized successfully!")
        
}