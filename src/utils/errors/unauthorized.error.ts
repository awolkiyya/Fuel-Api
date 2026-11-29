export class UnauthorizedError extends Error {
    public readonly statusCode: number = 401;
    public readonly code: string = "UNAUTHORIZED";
  
    constructor(message = "Authentication is required.") {
      super(message);
  
      this.name = "UnauthorizedError";
  
      Object.setPrototypeOf(this, new.target.prototype);
      Error.captureStackTrace?.(this, UnauthorizedError);
    }
  }