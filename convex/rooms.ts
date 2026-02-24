import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./lib/withAuth";

export const listByHotel = query({
  args: { hotelId: v.id("hotels") },
  handler: async (ctx, { hotelId }) => {
    return await ctx.db
      .query("rooms")
      .withIndex("by_hotel", (q) => q.eq("hotelId", hotelId))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();
  },
});

export const listAllByHotel = query({
  args: { token: v.string(), hotelId: v.id("hotels") },
  handler: async (ctx, { token, hotelId }) => {
    await requireAdmin(ctx, token);
    return await ctx.db
      .query("rooms")
      .withIndex("by_hotel", (q) => q.eq("hotelId", hotelId))
      .collect();
  },
});

export const listWithStatus = query({
  args: { hotelId: v.id("hotels"), date: v.string() },
  handler: async (ctx, { hotelId, date }) => {
    const rooms = await ctx.db
      .query("rooms")
      .withIndex("by_hotel", (q) => q.eq("hotelId", hotelId))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();

    const roomTypes = await ctx.db
      .query("roomTypes")
      .withIndex("by_hotel", (q) => q.eq("hotelId", hotelId))
      .collect();
    const rtMap = new Map(roomTypes.map((rt) => [rt._id, rt]));

    const statuses = await ctx.db
      .query("roomStatus")
      .withIndex("by_hotel_and_date", (q) =>
        q.eq("hotelId", hotelId).eq("date", date)
      )
      .collect();
    const statusMap = new Map(statuses.map((s) => [s.roomId, s]));

    return rooms.map((room) => ({
      ...room,
      roomType: rtMap.get(room.roomTypeId),
      currentStatus: statusMap.get(room._id) ?? null,
    }));
  },
});

export const create = mutation({
  args: {
    token: v.string(),
    hotelId: v.id("hotels"),
    roomTypeId: v.id("roomTypes"),
    roomNumber: v.string(),
    floor: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    return await ctx.db.insert("rooms", {
      hotelId: args.hotelId,
      roomTypeId: args.roomTypeId,
      roomNumber: args.roomNumber,
      floor: args.floor,
      isActive: true,
    });
  },
});

export const update = mutation({
  args: {
    token: v.string(),
    roomId: v.id("rooms"),
    roomTypeId: v.optional(v.id("roomTypes")),
    roomNumber: v.optional(v.string()),
    floor: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    const updates: Record<string, unknown> = {};
    if (args.roomTypeId !== undefined) updates.roomTypeId = args.roomTypeId;
    if (args.roomNumber !== undefined) updates.roomNumber = args.roomNumber;
    if (args.floor !== undefined) updates.floor = args.floor;
    if (args.isActive !== undefined) updates.isActive = args.isActive;
    await ctx.db.patch(args.roomId, updates);
  },
});

export const remove = mutation({
  args: { token: v.string(), roomId: v.id("rooms") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    await ctx.db.patch(args.roomId, { isActive: false });
  },
});
