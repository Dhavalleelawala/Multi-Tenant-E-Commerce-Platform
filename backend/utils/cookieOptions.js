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
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  };
}

export function clearRefreshCookie(res) {
  res.clearCookie("refreshToken", getRefreshCookieOptions());
}
