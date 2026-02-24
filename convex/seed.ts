import { mutation } from "./_generated/server";
import { Id } from "./_generated/dataModel";

const HOTELS = [
  { name: "Cato Suites", code: "CATO", city: "Durban" },
  { name: "Luxe Musgrave Boutique Hotel", code: "MUSG", city: "Durban" },
  { name: "Luxe Umhlanga", code: "UMHL", city: "Umhlanga" },
  { name: "Casa De Lux", code: "CASA", city: "Durban" },
  { name: "Luxe Suites", code: "LUXS", city: "Durban" },
  { name: "Luxe On Ridge", code: "RIDG", city: "Durban" },
  { name: "Florida Grand", code: "FLOR", city: "Durban" },
  { name: "Luxe Morningside", code: "MORN", city: "Durban" },
  { name: "Luxe Avondale", code: "AVON", city: "Durban" },
];

const HOTEL_ROOMS: Record<number, { no: string; type: string }[]> = {
  0: [ // Cato Suites
    { no: "203", type: "Executive King Suite" },
    { no: "101", type: "Deluxe Twin Family Suite" },
    { no: "102", type: "Deluxe Twin Family Suite" },
    { no: "201", type: "Deluxe Double Room" },
    { no: "202", type: "Deluxe Double Room" },
    { no: "207", type: "Deluxe Double Room" },
    { no: "204", type: "Deluxe Family Suite" },
    { no: "205", type: "Deluxe Family Suite" },
  ],
  1: [ // Luxe Musgrave
    { no: "103", type: "Deluxe Double Room" },
    { no: "201", type: "Deluxe Double Room" },
    { no: "301", type: "Deluxe Double Room" },
    { no: "202", type: "Deluxe Family Room" },
    { no: "303", type: "Deluxe Family Room" },
    { no: "101", type: "Deluxe Queen Room" },
    { no: "102", type: "Deluxe Queen Room" },
    { no: "203", type: "Deluxe Queen Room" },
    { no: "302", type: "Deluxe Queen Room" },
  ],
  2: [ // Luxe Umhlanga
    { no: "303", type: "Deluxe Family Studio" },
    { no: "101", type: "Deluxe Family Suite" },
    { no: "203", type: "Deluxe Family Suite" },
    { no: "102", type: "Deluxe Queen Suite" },
    { no: "103", type: "Deluxe Queen Suite" },
    { no: "202", type: "Deluxe Queen Suite" },
    { no: "104", type: "Deluxe Triple Suite" },
    { no: "201", type: "Deluxe Triple Suite" },
    { no: "301", type: "Standard Queen Suite" },
    { no: "302", type: "Standard Queen Suite" },
  ],
  3: [ // Casa De Lux
    { no: "201", type: "Deluxe 2 Bedroom Apartment" },
    { no: "102", type: "Deluxe Family Suite" },
    { no: "104", type: "Deluxe Family Suite" },
    { no: "101", type: "Deluxe Queen Suite" },
    { no: "202", type: "Deluxe Queen Suite" },
    { no: "203", type: "Standard 2 Bedroom Apartment" },
    { no: "103", type: "Standard Double Room" },
  ],
  4: [ // Luxe Suites
    { no: "205", type: "Deluxe Family Suite" },
    { no: "101", type: "Deluxe Queen Suite" },
    { no: "102", type: "Deluxe Queen Suite" },
    { no: "201", type: "Deluxe Queen Suite" },
    { no: "202", type: "Deluxe Queen Suite" },
    { no: "203", type: "Deluxe Queen Suite" },
    { no: "204", type: "Deluxe Queen Suite" },
    { no: "302", type: "Standard Double Room" },
    { no: "301", type: "Standard Twin Room" },
  ],
  5: [ // Luxe On Ridge
    { no: "202", type: "Budget Single Room" },
    { no: "101", type: "Deluxe Queen Suite" },
    { no: "106", type: "Deluxe Queen Suite" },
    { no: "203", type: "Deluxe Queen Suite" },
    { no: "301", type: "Deluxe Queen Suite" },
    { no: "302", type: "Deluxe Queen Suite" },
    { no: "107", type: "Deluxe Twin/Family Suite" },
    { no: "201", type: "Deluxe Twin/Family Suite" },
    { no: "204", type: "Deluxe Twin/Family Suite" },
    { no: "102", type: "Standard Double Room" },
    { no: "103", type: "Standard Double Room" },
    { no: "104", type: "Standard Double Room" },
    { no: "105", type: "Standard Double Room" },
  ],
  6: [ // Florida Grand
    { no: "101", type: "Deluxe Double Suite" },
    { no: "201", type: "Deluxe Double Suite" },
    { no: "203", type: "Deluxe Double Suite" },
    { no: "204", type: "Deluxe Double Suite" },
    { no: "202", type: "Deluxe King Suite" },
    { no: "301", type: "Deluxe King Suite" },
    { no: "302", type: "Deluxe King Suite" },
    { no: "303", type: "Deluxe King Suite" },
    { no: "401", type: "Deluxe King Suite" },
    { no: "402", type: "Deluxe King Suite" },
    { no: "403", type: "Deluxe King Suite" },
    { no: "404", type: "Deluxe King Suite" },
    { no: "405", type: "Deluxe King Suite" },
    { no: "406", type: "Deluxe King Suite" },
    { no: "102", type: "Deluxe Triple Suite" },
    { no: "407", type: "Deluxe Family Suite" },
    { no: "304", type: "Deluxe Family Suite" },
  ],
  7: [ // Luxe Morningside
    { no: "201", type: "Deluxe Queen Suite" },
    { no: "102", type: "Deluxe Triple Suite" },
    { no: "204", type: "Deluxe Triple Suite" },
    { no: "301", type: "Deluxe Triple Suite" },
    { no: "304", type: "Deluxe Triple Suite" },
    { no: "101", type: "Deluxe Twin/Family Suite" },
    { no: "203", type: "Deluxe Twin/Family Suite" },
    { no: "302", type: "Deluxe Twin/Family Suite" },
    { no: "303", type: "Deluxe Twin/Family Suite" },
    { no: "202", type: "Standard Double Room" },
  ],
  8: [ // Luxe Avondale
    { no: "1", type: "Deluxe King Room" },
    { no: "3", type: "Deluxe King Room" },
    { no: "8", type: "Deluxe King Room" },
    { no: "11", type: "Deluxe King Room" },
    { no: "2", type: "Standard Double Room" },
    { no: "5", type: "Standard Double Room" },
    { no: "4", type: "Deluxe Queen Room" },
    { no: "6", type: "Deluxe Queen Room" },
    { no: "7", type: "Deluxe Queen Room" },
    { no: "9", type: "Deluxe Queen Room" },
    { no: "10", type: "Deluxe Queen Room" },
    { no: "14", type: "Deluxe Queen Room" },
    { no: "15", type: "Deluxe Queen Room" },
    { no: "16", type: "Deluxe Queen Room" },
    { no: "17", type: "Deluxe Queen Room" },
    { no: "12", type: "Deluxe Family Room" },
    { no: "13", type: "Deluxe Family Room" },
  ],
};

export const seedAll = mutation({
  args: {},
  handler: async (ctx) => {
    const existingUser = await ctx.db.query("users").first();
    if (existingUser) return "Already seeded";

    // Create admin
    await ctx.db.insert("users", {
      name: "Admin",
      pin: "000000",
      role: "super_admin",
      isActive: true,
    });

    // Create a staff user for demo
    await ctx.db.insert("users", {
      name: "Staff Demo",
      pin: "1234",
      role: "staff",
      isActive: true,
    });

    // Create hotels + rooms
    for (let i = 0; i < HOTELS.length; i++) {
      const hotelId = await ctx.db.insert("hotels", {
        name: HOTELS[i].name,
        code: HOTELS[i].code,
        city: HOTELS[i].city,
        sortOrder: i,
        isActive: true,
      });

      const roomConfigs = HOTEL_ROOMS[i] || [];

      // Collect unique room types for this hotel
      const typeNames = [...new Set(roomConfigs.map((r) => r.type))];
      const typeMap = new Map<string, Id<"roomTypes">>();

      for (const typeName of typeNames) {
        const cap = typeName.toLowerCase().includes("family") ||
          typeName.toLowerCase().includes("triple") ||
          typeName.toLowerCase().includes("apartment")
          ? 4
          : typeName.toLowerCase().includes("twin")
          ? 3
          : 2;

        const typeId = await ctx.db.insert("roomTypes", {
          hotelId,
          name: typeName,
          defaultCapacity: cap,
        });
        typeMap.set(typeName, typeId);
      }

      // Create rooms
      for (const rc of roomConfigs) {
        const typeId = typeMap.get(rc.type)!;
        const floor = rc.no.length > 2 ? `Floor ${rc.no[0]}` : rc.no.length === 2 ? `Floor ${rc.no[0]}` : "Ground";

        await ctx.db.insert("rooms", {
          hotelId,
          roomTypeId: typeId,
          roomNumber: rc.no,
          floor,
          isActive: true,
        });
      }
    }

    return "Seeded successfully: 9 hotels, 100+ rooms, 2 users (admin PIN: 000000, staff PIN: 1234)";
  },
});
