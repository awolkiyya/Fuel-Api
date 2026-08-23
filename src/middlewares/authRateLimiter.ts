import rateLimit from "express-rate-limit";

export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  /*
   * Maximum login requests from one IP
   * during the 15-minute window.
   */
  limit: 10,

  standardHeaders: "draft-8",
  legacyHeaders: false,

  message: {
    message: "Too many login attempts. Please try again later.",
    code: "LOGIN_RATE_LIMITED",
  },

  /*
   * Only failed requests should consume the limit.
   *
   * A successful login resets/does not count toward
   * the failed-login rate limit.
   */
  skipSuccessfulRequests: true,
});