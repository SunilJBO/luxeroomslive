import { query } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./lib/withAuth";

function getDateRange(from: string, to: string): string[] {
  const dates: string[] = [];
  const start = new Date(from + "T00:00:00Z");
  const end = new Date(to + "T00:00:00Z");
  const current = new Date(start);
  const maxDays = 90;
  let count = 0;
  while (current <= end && count < maxDays) {
    dates.push(current.toISOString().split("T")[0]);
    current.setUTCDate(current.getUTCDate() + 1);
    count++;
  }
  return dates;
}

export const getOccupancyReport = query({
  args: {
    token: v.string(),
    fromDate: v.string(),
    toDate: v.string(),
    hotelId: v.optional(v.id("hotels")),
  },
  handler: async (ctx, { token, fromDate, toDate, hotelId }) => {
    await requireAdmin(ctx, token);

    const dates = getDateRange(fromDate, toDate);
    if (dates.length === 0) return { hotels: [] };

    let hotels;
    if (hotelId) {
      const hotel = await ctx.db.get(hotelId);
      hotels = hotel && hotel.isActive ? [hotel] : [];
    } else {
      hotels = await ctx.db
        .query("hotels")
        .withIndex("by_sortOrder")
        .filter((q) => q.eq(q.field("isActive"), true))
        .collect();
    }

    const result = [];
    for (const hotel of hotels) {
      const rooms = await ctx.db
        .query("rooms")
        .withIndex("by_hotel", (q) => q.eq("hotelId", hotel._id))
        .filter((q) => q.eq(q.field("isActive"), true))
        .collect();
      const totalRooms = rooms.length;
      if (totalRooms === 0) continue;

      const dailyData: { date: string; occupied: number; occupancyRate: number }[] = [];
      let totalOccupied = 0;
      let peakDay = dates[0];
      let peakOccupancy = 0;

      for (const date of dates) {
        const statuses = await ctx.db
          .query("roomStatus")
          .withIndex("by_hotel_and_date", (q) =>
            q.eq("hotelId", hotel._id).eq("date", date)
          )
          .collect();
        const occupied = statuses.filter((s) => s.status === "occupied").length;
        const rate = Math.round((occupied / totalRooms) * 100);
        dailyData.push({ date, occupied, occupancyRate: rate });
        totalOccupied += occupied;
        if (rate > peakOccupancy) {
          peakOccupancy = rate;
          peakDay = date;
        }
      }

      result.push({
        hotelId: hotel._id,
        hotelName: hotel.name,
        hotelCode: hotel.code,
        totalRooms,
        dailyData,
        summary: {
          avgOccupancy: Math.round(totalOccupied / dates.length / totalRooms * 100),
          totalRoomNights: totalOccupied,
          peakDay,
          peakOccupancy,
        },
      });
    }

    return { hotels: result };
  },
});

export const getRevenueReport = query({
  args: {
    token: v.string(),
    fromDate: v.string(),
    toDate: v.string(),
    hotelId: v.optional(v.id("hotels")),
  },
  handler: async (ctx, { token, fromDate, toDate, hotelId }) => {
    await requireAdmin(ctx, token);

    const dates = getDateRange(fromDate, toDate);
    if (dates.length === 0) return { hotels: [] };

    let hotels;
    if (hotelId) {
      const hotel = await ctx.db.get(hotelId);
      hotels = hotel && hotel.isActive ? [hotel] : [];
    } else {
      hotels = await ctx.db
        .query("hotels")
        .withIndex("by_sortOrder")
        .filter((q) => q.eq(q.field("isActive"), true))
        .collect();
    }

    const result = [];
    for (const hotel of hotels) {
      const dailyData: {
        date: string;
        totalRevenue: number;
        byMethod: { card: number; eft: number; cash: number; unspecified: number };
      }[] = [];

      let grandTotal = 0;
      const grandByMethod = { card: 0, eft: 0, cash: 0, unspecified: 0 };

      for (const date of dates) {
        const statuses = await ctx.db
          .query("roomStatus")
          .withIndex("by_hotel_and_date", (q) =>
            q.eq("hotelId", hotel._id).eq("date", date)
          )
          .collect();

        const byMethod = { card: 0, eft: 0, cash: 0, unspecified: 0 };
        let dayTotal = 0;

        for (const s of statuses) {
          if (s.paymentAmount && s.paymentAmount > 0) {
            dayTotal += s.paymentAmount;
            const method = s.paymentMethod as keyof typeof byMethod;
            if (method && method in byMethod) {
              byMethod[method] += s.paymentAmount;
            } else {
              byMethod.unspecified += s.paymentAmount;
            }
          }
        }

        dailyData.push({ date, totalRevenue: dayTotal, byMethod });
        grandTotal += dayTotal;
        grandByMethod.card += byMethod.card;
        grandByMethod.eft += byMethod.eft;
        grandByMethod.cash += byMethod.cash;
        grandByMethod.unspecified += byMethod.unspecified;
      }

      result.push({
        hotelId: hotel._id,
        hotelName: hotel.name,
        hotelCode: hotel.code,
        dailyData,
        summary: {
          totalRevenue: grandTotal,
          avgPerNight: dates.length > 0 ? Math.round(grandTotal / dates.length) : 0,
          byMethod: grandByMethod,
        },
      });
    }

    return { hotels: result };
  },
});

export const getActivityLog = query({
  args: {
    token: v.string(),
    hotelId: v.optional(v.id("hotels")),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, { token, hotelId, limit: rawLimit }) => {
    await requireAdmin(ctx, token);

    const limit = Math.min(rawLimit || 50, 200);

    let statuses;
    if (hotelId) {
      statuses = await ctx.db
        .query("roomStatus")
        .withIndex("by_hotel_and_date", (q) => q.eq("hotelId", hotelId))
        .collect();
    } else {
      statuses = await ctx.db.query("roomStatus").collect();
    }

    const withUpdates = statuses
      .filter((s) => s.updatedAt)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
      .slice(0, limit);

    const entries = [];
    for (const s of withUpdates) {
      const room = await ctx.db.get(s.roomId);
      const hotel = await ctx.db.get(s.hotelId);
      const updater = s.updatedBy ? await ctx.db.get(s.updatedBy) : null;

      entries.push({
        _id: s._id,
        roomNumber: room?.roomNumber || "?",
        hotelName: hotel?.name || "Unknown",
        hotelCode: hotel?.code || "?",
        date: s.date,
        status: s.status,
        guestName: s.guestName,
        updatedByName: updater?.name || "System",
        updatedAt: s.updatedAt!,
      });
    }

    return entries;
  },
});
