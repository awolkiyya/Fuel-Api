export class ForbiddenError extends Error {
    public readonly statusCode: number = 403;
    public readonly code: string = "FORBIDDEN";
  
    constructor(message = "You do not have permission to perform this action.") {
      super(message);
  
      this.name = "ForbiddenError";
  
      Object.setPrototypeOf(this, new.target.prototype);
      Error.captureStackTrace?.(this, ForbiddenError);
    }
  }