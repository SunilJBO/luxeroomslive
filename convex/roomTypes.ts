import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./lib/withAuth";

export const listByHotel = query({
  args: { hotelId: v.id("hotels") },
  handler: async (ctx, { hotelId }) => {
    return await ctx.db
      .query("roomTypes")
      .withIndex("by_hotel", (q) => q.eq("hotelId", hotelId))
      .collect();
  },
});

export const create = mutation({
  args: {
    token: v.string(),
    hotelId: v.id("hotels"),
    name: v.string(),
    defaultCapacity: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    return await ctx.db.insert("roomTypes", {
      hotelId: args.hotelId,
      name: args.name,
      defaultCapacity: args.defaultCapacity,
    });
  },
});

export const update = mutation({
  args: {
    token: v.string(),
    roomTypeId: v.id("roomTypes"),
    name: v.optional(v.string()),
    defaultCapacity: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    const updates: Record<string, string | number | undefined> = {};
    if (args.name !== undefined) updates.name = args.name;
    if (args.defaultCapacity !== undefined) updates.defaultCapacity = args.defaultCapacity;
    await ctx.db.patch(args.roomTypeId, updates);
  },
});

export const remove = mutation({
  args: { token: v.string(), roomTypeId: v.id("roomTypes") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    await ctx.db.delete(args.roomTypeId);
  },
});
