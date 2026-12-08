import type { Request, Response } from "express";
import type { TSignupPayload, TLoginPayload, TUser } from "../../types";
import { AuthServices } from "./auth.service";
import { sendResponse } from "../../utils/sendResponse";

const signup = async (req: Request, res: Response): Promise<void> => {
    const result: Omit<TUser, "password"> = await AuthServices.signup(req.body as TSignupPayload);
    sendResponse(res, {
        statusCode: 201,
        success: true,
        message: "User registered successfully",
        data: result
    });
}

const login = async (req: Request, res: Response): Promise<void> => {
    const result = await AuthServices.login(req.body as TLoginPayload);
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Login successful",
        data: result
    });
}

export const AuthController = {
    signup,
    login
}