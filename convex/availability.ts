import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAuth } from "./lib/withAuth";

export const getHotelSummaries = query({
  args: { date: v.string() },
  handler: async (ctx, { date }) => {
    const hotels = await ctx.db
      .query("hotels")
      .withIndex("by_sortOrder")
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();

    const result = [];
    for (const hotel of hotels) {
      const rooms = await ctx.db
        .query("rooms")
        .withIndex("by_hotel", (q) => q.eq("hotelId", hotel._id))
        .filter((q) => q.eq(q.field("isActive"), true))
        .collect();

      const statuses = await ctx.db
        .query("roomStatus")
        .withIndex("by_hotel_and_date", (q) =>
          q.eq("hotelId", hotel._id).eq("date", date)
        )
        .collect();
      const statusMap = new Map(statuses.map((s) => [s.roomId, s]));

      const totalRooms = rooms.length;
      let occupied = 0;
      let dirty = 0;
      let ooo = 0;
      let ready = 0;

      // Build room dot data
      const roomDots = rooms.map((room) => {
        const st = statusMap.get(room._id);
        const status = st?.status || "vacant_ready";
        if (status === "occupied") occupied++;
        else if (status === "vacant_dirty") dirty++;
        else if (status === "ooo" || status === "blocked") ooo++;
        else ready++;
        return {
          _id: room._id,
          roomNumber: room.roomNumber,
          status,
          guestName: st?.guestName,
          arrivalDate: st?.arrivalDate,
          departureDate: st?.departureDate,
        };
      });

      result.push({
        hotel,
        totalRooms,
        occupied,
        dirty,
        ooo,
        ready,
        occupancyRate: totalRooms ? Math.round((occupied / totalRooms) * 100) : 0,
        roomDots,
      });
    }
    return result;
  },
});

export const updateRoomStatus = mutation({
  args: {
    token: v.string(),
    roomId: v.id("rooms"),
    date: v.string(),
    status: v.string(),
    guestName: v.optional(v.string()),
    pax: v.optional(v.number()),
    arrivalDate: v.optional(v.string()),
    departureDate: v.optional(v.string()),
    source: v.optional(v.string()),
    paymentAmount: v.optional(v.number()),
    paymentMethod: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireAuth(ctx, args.token);
    const room = await ctx.db.get(args.roomId);
    if (!room) throw new Error("Room not found");

    const existing = await ctx.db
      .query("roomStatus")
      .withIndex("by_room_and_date", (q) =>
        q.eq("roomId", args.roomId).eq("date", args.date)
      )
      .first();

    // If vacant_ready, delete the record (sparse)
    if (args.status === "vacant_ready") {
      if (existing) await ctx.db.delete(existing._id);
      return;
    }

    const data = {
      status: args.status,
      guestName: args.guestName,
      pax: args.pax,
      arrivalDate: args.arrivalDate,
      departureDate: args.departureDate,
      source: args.source,
      paymentAmount: args.paymentAmount,
      paymentMethod: args.paymentMethod,
      notes: args.notes,
      updatedBy: user._id,
      updatedAt: Date.now(),
    };

    if (existing) {
      await ctx.db.patch(existing._id, data);
    } else {
      await ctx.db.insert("roomStatus", {
        roomId: args.roomId,
        hotelId: room.hotelId,
        date: args.date,
        ...data,
      });
    }
  },
});
