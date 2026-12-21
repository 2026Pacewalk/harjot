// Shared between proxy.ts and server auth code (no server-only imports here).
export const SESSION_COOKIE = process.env.NODE_ENV === "production" ? "__Host-p13_admin" : "p13_admin";
export const SESSION_DAYS = 7;
