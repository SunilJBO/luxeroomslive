import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

function generateToken(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < 64; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

const SESSION_DURATION_MS = 24 * 60 * 60 * 1000;

export const login = mutation({
  args: { pin: v.string() },
  handler: async (ctx, { pin }) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_pin", (q) => q.eq("pin", pin))
      .first();
    if (!user || !user.isActive) {
      return { success: false as const, error: "Invalid PIN" };
    }
    const token = generateToken();
    await ctx.db.insert("sessions", {
      userId: user._id,
      token,
      expiresAt: Date.now() + SESSION_DURATION_MS,
    });
    return {
      success: true as const,
      token,
      user: {
        _id: user._id,
        name: user.name,
        role: user.role,
        assignedHotelIds: user.assignedHotelIds,
      },
    };
  },
});

export const logout = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_token", (q) => q.eq("token", token))
      .first();
    if (session) await ctx.db.delete(session._id);
  },
});

export const validateSession = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    if (!token) return null;
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_token", (q) => q.eq("token", token))
      .first();
    if (!session || session.expiresAt < Date.now()) return null;
    const user = await ctx.db.get(session.userId);
    if (!user || !user.isActive) return null;
    return {
      _id: user._id,
      name: user.name,
      role: user.role,
      assignedHotelIds: user.assignedHotelIds,
    };
  },
});
