import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./lib/withAuth";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("hotels")
      .withIndex("by_sortOrder")
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();
  },
});

export const listAll = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    return await ctx.db.query("hotels").withIndex("by_sortOrder").collect();
  },
});

export const getById = query({
  args: { hotelId: v.id("hotels") },
  handler: async (ctx, { hotelId }) => {
    return await ctx.db.get(hotelId);
  },
});

export const create = mutation({
  args: {
    token: v.string(),
    name: v.string(),
    code: v.string(),
    city: v.optional(v.string()),
    address: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    const allHotels = await ctx.db.query("hotels").collect();
    return await ctx.db.insert("hotels", {
      name: args.name,
      code: args.code,
      city: args.city,
      address: args.address,
      sortOrder: allHotels.length,
      isActive: true,
    });
  },
});

export const update = mutation({
  args: {
    token: v.string(),
    hotelId: v.id("hotels"),
    name: v.optional(v.string()),
    code: v.optional(v.string()),
    city: v.optional(v.string()),
    address: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    const updates: Record<string, string | undefined> = {};
    if (args.name !== undefined) updates.name = args.name;
    if (args.code !== undefined) updates.code = args.code;
    if (args.city !== undefined) updates.city = args.city;
    if (args.address !== undefined) updates.address = args.address;
    await ctx.db.patch(args.hotelId, updates);
  },
});

export const remove = mutation({
  args: { token: v.string(), hotelId: v.id("hotels") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    await ctx.db.patch(args.hotelId, { isActive: false });
  },
});
