import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import config from "../../config";
import AppError from "../../utils/AppError";
import { AuthRepositories } from "./auth.repository";
import type { TSignupPayload, TLoginPayload, TUser, TJwtPayload } from "../../types";

const signup = async (payload: TSignupPayload): Promise<Omit<TUser, "password">> => {
    const { email, password } = payload;

    // check if the user already exists
    const existingUser = await AuthRepositories.findUserByEmail(email);

    if (existingUser) {
        throw new AppError(409, "User already exists")
    }

    // hash the password
    const hashedPassword: string = await bcrypt.hash(password, 10);

    // create the user with hashed password
    try {
        const createdUser = await AuthRepositories.createUser({ ...payload, password: hashedPassword });
        return createdUser;
    } catch (error: unknown) {
        if ( typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
            throw new AppError(409, "Email already registered");
        }
        throw error;
    }

}

const login = async (payload: TLoginPayload): Promise<{ token: string, user: Pick<TUser, "id" | "name" | "email" | "role"> }> => {
    const { email, password } = payload;

    const user = await AuthRepositories.findUserByEmail(email);

    if (!user) {
        throw new AppError(401, "Invalid email or password");
    }

    const matchPassword = await bcrypt.compare(password, user.password);

    if (!matchPassword) {
        throw new AppError(401, "Invalid email or password");
    }

    // create JWT token
    const jwtPayload: TJwtPayload = {
        id: user.id,
        role: user.role
    };

    // check JWT configuration
    if (!config.jwt_secret || !config.jwt_expires_in) {
        throw new AppError(500, "JWT configuration is missing");
    }

    // generate JWT token
    const token: string = jwt.sign(jwtPayload, config.jwt_secret, { expiresIn: config.jwt_expires_in as SignOptions["expiresIn"] & string });

    // Return token and user information
    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    }
}

export const AuthServices = {
    signup,
    login
}