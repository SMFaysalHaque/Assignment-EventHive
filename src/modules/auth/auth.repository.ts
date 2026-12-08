import { pool } from "../../db";
import type { TUser, TSignupPayload } from '../../types';

const findUserByEmail = async (email: string): Promise<TUser | undefined> => {
    const user = await pool.query<TUser>(`
        SELECT * FROM users WHERE email = $1
    `, [email]);
    return user.rows[0];
}

const createUser = async (payload: TSignupPayload): Promise<Omit<TUser, "password">> => {
    const { name, email, password, role = "attendee" } = payload;

    const user = await pool.query<Omit<TUser, "password">>(`
        INSERT INTO users (name, email, password, role)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, email, role, created_at, updated_at;
        `, [name, email, password, role]);

    const createdUser = user.rows[0];

    if (!createdUser) {
        throw new Error("Failed to create user");
    }

    return createdUser;
}

export const AuthRepositories = {
    findUserByEmail,
    createUser
}