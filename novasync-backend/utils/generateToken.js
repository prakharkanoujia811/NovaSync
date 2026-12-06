import jwt from "jsonwebtoken";

export const AUTH_COOKIE = "token";

const UNITS = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };

// JWT_EXPIRES_IN looks like "1d", "12h", "30m" (default 1d); returns milliseconds.
export const tokenLifetimeMs = () => {
    const match = /^(\d+)([smhd])$/.exec(process.env.JWT_EXPIRES_IN || "1d");
    return match ? Number(match[1]) * UNITS[match[2]] : UNITS.d;
};

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: Math.floor(tokenLifetimeMs() / 1000),
    });
};

// The token lives in an httpOnly cookie so page scripts (and XSS) can't read it.
// Cross-site deployments (frontend and API on different sites) need COOKIE_SAMESITE=none,
// which also requires HTTPS.
export const cookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" || process.env.COOKIE_SAMESITE === "none",
    sameSite: process.env.COOKIE_SAMESITE || "lax",
    path: "/",
});

export const setAuthCookie = (res, token) =>
    res.cookie(AUTH_COOKIE, token, { ...cookieOptions(), maxAge: tokenLifetimeMs() });

export const clearAuthCookie = (res) => res.clearCookie(AUTH_COOKIE, cookieOptions());

export default generateToken;
