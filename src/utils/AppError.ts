export type TErrorDetail = {
    field: string;
    message: string;
}

class AppError extends Error {
    public statusCode: number;
    public errors: TErrorDetail[] | undefined;

    constructor (statusCode: number, message: string, errors?: TErrorDetail[]) {
        super(message);
        this.statusCode = statusCode;
        this.errors = errors; 
    }
}

export default AppError