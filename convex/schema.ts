import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  hotels: defineTable({
    name: v.string(),
    code: v.string(),
    city: v.optional(v.string()),
    address: v.optional(v.string()),
    sortOrder: v.number(),
    isActive: v.boolean(),
  })
    .index("by_code", ["code"])
    .index("by_sortOrder", ["sortOrder"]),

  roomTypes: defineTable({
    hotelId: v.id("hotels"),
    name: v.string(),
    defaultCapacity: v.optional(v.number()),
  }).index("by_hotel", ["hotelId"]),

  rooms: defineTable({
    hotelId: v.id("hotels"),
    roomTypeId: v.id("roomTypes"),
    roomNumber: v.string(),
    roomName: v.optional(v.string()),
    floor: v.optional(v.string()),
    isActive: v.boolean(),
  })
    .index("by_hotel", ["hotelId"])
    .index("by_hotel_and_type", ["hotelId", "roomTypeId"]),

  // Sparse: no record = vacant_ready
  roomStatus: defineTable({
    roomId: v.id("rooms"),
    hotelId: v.id("hotels"),
    date: v.string(),
    status: v.string(), // vacant_ready | occupied | vacant_dirty | ooo | blocked
    guestName: v.optional(v.string()),
    pax: v.optional(v.number()),
    arrivalDate: v.optional(v.string()),
    departureDate: v.optional(v.string()),
    source: v.optional(v.string()),
    paymentAmount: v.optional(v.number()),
    paymentMethod: v.optional(v.string()), // card | eft | cash
    notes: v.optional(v.string()),
    updatedBy: v.optional(v.id("users")),
    updatedAt: v.optional(v.number()),
  })
    .index("by_hotel_and_date", ["hotelId", "date"])
    .index("by_room_and_date", ["roomId", "date"]),

  users: defineTable({
    name: v.string(),
    pin: v.string(),
    role: v.string(), // super_admin | hotel_manager | staff
    assignedHotelIds: v.optional(v.array(v.id("hotels"))),
    isActive: v.boolean(),
  }).index("by_pin", ["pin"]),

  sessions: defineTable({
    userId: v.id("users"),
    token: v.string(),
    expiresAt: v.number(),
  }).index("by_token", ["token"]),
});
