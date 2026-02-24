import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin, requireAuth } from "./lib/withAuth";

export const list = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    return await ctx.db.query("users").collect();
  },
});

export const create = mutation({
  args: {
    token: v.string(),
    name: v.string(),
    pin: v.string(),
    role: v.string(),
    assignedHotelIds: v.optional(v.array(v.id("hotels"))),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    const existing = await ctx.db
      .query("users")
      .withIndex("by_pin", (q) => q.eq("pin", args.pin))
      .first();
    if (existing) throw new Error("PIN already in use");
    return await ctx.db.insert("users", {
      name: args.name,
      pin: args.pin,
      role: args.role,
      assignedHotelIds: args.assignedHotelIds,
      isActive: true,
    });
  },
});

export const update = mutation({
  args: {
    token: v.string(),
    userId: v.id("users"),
    name: v.optional(v.string()),
    pin: v.optional(v.string()),
    role: v.optional(v.string()),
    assignedHotelIds: v.optional(v.array(v.id("hotels"))),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    if (args.pin) {
      const pin = args.pin;
      const existing = await ctx.db
        .query("users")
        .withIndex("by_pin", (q) => q.eq("pin", pin))
        .first();
      if (existing && existing._id !== args.userId) throw new Error("PIN already in use");
    }
    const updates: Record<string, unknown> = {};
    if (args.name !== undefined) updates.name = args.name;
    if (args.pin !== undefined) updates.pin = args.pin;
    if (args.role !== undefined) updates.role = args.role;
    if (args.assignedHotelIds !== undefined) updates.assignedHotelIds = args.assignedHotelIds;
    await ctx.db.patch(args.userId, updates);
  },
});

export const deactivate = mutation({
  args: { token: v.string(), userId: v.id("users") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    await ctx.db.patch(args.userId, { isActive: false });
  },
});

export const updateProfile = mutation({
  args: {
    token: v.string(),
    name: v.optional(v.string()),
    currentPin: v.string(),
    newPin: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx, args.token);

    if (user.pin !== args.currentPin) {
      throw new Error("Current PIN is incorrect");
    }

    const updates: Record<string, unknown> = {};

    if (args.name !== undefined && args.name.trim()) {
      updates.name = args.name.trim();
    }

    if (args.newPin !== undefined) {
      if (!/^\d{4,6}$/.test(args.newPin)) {
        throw new Error("New PIN must be 4-6 digits");
      }
      const existing = await ctx.db
        .query("users")
        .withIndex("by_pin", (q) => q.eq("pin", args.newPin!))
        .first();
      if (existing && existing._id !== user._id) {
        throw new Error("PIN already in use");
      }
      updates.pin = args.newPin;
    }

    if (Object.keys(updates).length > 0) {
      await ctx.db.patch(user._id, updates);
    }

    return { success: true };
  },
});
