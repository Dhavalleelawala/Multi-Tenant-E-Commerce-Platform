import { getRefreshMaxAgeMs } from "./generateToken.js";

/**
 * Cookie options for refresh tokens.
 * Cross-origin Vercel frontends need secure + SameSite=None.
 */
export function getRefreshCookieOptions() {
  const isProd =
    process.env.NODE_ENV === "production" || process.env.VERCEL === "1";

  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    maxAge: getRefreshMaxAgeMs(),
    path: "/",
  };
}

export function clearRefreshCookie(res) {
  res.clearCookie("refreshToken", getRefreshCookieOptions());
}
