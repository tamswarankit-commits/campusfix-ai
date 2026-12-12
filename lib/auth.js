// Authentication helpers: password hashing (bcrypt) + login sessions (JWT in an httpOnly cookie).
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash } from "node:crypto";
import { getDb } from "./db/index.js";

export const SESSION_COOKIE = "campusfix_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

// If JWT_SECRET is forgotten on the server, derive a private secret from the database URL
// instead of using a public default (so nobody can forge an admin login).
function secretKey() {
  const secret =
    process.env.JWT_SECRET ||
    (process.env.DATABASE_URL || process.env.POSTGRES_URL
      ? createHash("sha256").update("campusfix:" + (process.env.DATABASE_URL || process.env.POSTGRES_URL)).digest("hex")
      : "campusfix-local-dev-secret");
  return new TextEncoder().encode(secret);
}

export const hashPassword = (plain) => bcrypt.hash(plain, 10);
export const verifyPassword = (plain, hash) => bcrypt.compare(plain, hash);

export async function createSessionToken(user) {
  return new SignJWT({ id: user.id, name: user.name, email: user.email, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secretKey());
}

export async function setSessionCookie(response, user) {
  const token = await createSessionToken(user);
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
  return response;
}

// Returns { id, name, email, role } or null.
export async function getSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  let payload;
  try {
    ({ payload } = await jwtVerify(token, secretKey()));
  } catch {
    return null; // expired or tampered token
  }
  // Make sure the account still exists (e.g. after the database was reset or changed).
  const db = await getDb();
  const user = await db.getUserById(Number(payload.id));
  if (!user || user.email !== payload.email) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

// For pages: redirect to login (or to the right dashboard) when access is not allowed.
export async function requireUser(role) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (role && session.role !== role) redirect(session.role === "admin" ? "/admin" : "/dashboard");
  return session;
}

// The main admin is the account from ADMIN_EMAIL. Only it can add or remove other admins.
export function mainAdminEmail() {
  return (process.env.ADMIN_EMAIL || "admin@campusfix.edu").toLowerCase();
}
export function isMainAdmin(user) {
  return Boolean(user && user.role === "admin" && user.email === mainAdminEmail());
}

// Public user object (never send password hashes to the browser).
export function publicUser(u) {
  if (!u) return null;
  const { passwordHash, ...rest } = u;
  return rest;
}
