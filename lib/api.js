// Small helpers shared by all API routes.
import { NextResponse } from "next/server";
import { getSession } from "./auth.js";

export const ok = (data, status = 200) => NextResponse.json(data, { status });
export const fail = (message, status = 400) => NextResponse.json({ error: message }, { status });

// Wraps a route handler: checks login/role and turns crashes into clean JSON errors.
export function handler(fn, { role, auth = true } = {}) {
  return async (req, ctx) => {
    try {
      const session = await getSession();
      if (auth && !session) return fail("Please log in first.", 401);
      if (role && session?.role !== role) return fail("You are not allowed to do this.", 403);
      const params = ctx?.params ? await ctx.params : {};
      return await fn(req, { session, params });
    } catch (err) {
      console.error("[API]", err);
      return fail("Something went wrong on the server. Please try again.", 500);
    }
  };
}

export async function readJson(req) {
  try {
    return await req.json();
  } catch {
    return {};
  }
}

export const clean = (v, max = 2000) => String(v ?? "").trim().slice(0, max);

// Converts "12" -> 12; returns null for anything that is not a valid database id.
export function toId(value) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n < 2147483647 ? n : null;
}
