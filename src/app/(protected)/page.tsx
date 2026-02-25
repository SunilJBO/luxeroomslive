"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card, Badge, Button } from "@/components/ui";
import { cn, todayISO, formatDate } from "@/lib/utils";
import { getRoomDotClass } from "@/lib/constants";
import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const router = useRouter();
  const date = todayISO();
  const data = useQuery(api.availability.getHotelSummaries, { date });

  if (!data) {
    return (
      <div className="p-10 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-gray-500">Real-time status across all properties.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => window.location.reload()}>
            Refresh Data
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.map(({ hotel, totalRooms, occupied, ready, dirty, ooo, occupancyRate, roomDots }: any) => (
          <Card
            key={hotel._id}
            className="p-0 overflow-hidden hover:shadow-md transition-shadow group flex flex-col h-full"
          >
            {/* Header */}
            <div
              className="p-5 border-b border-gray-100 bg-white cursor-pointer"
              onClick={() => router.push(`/hotels/${hotel._id}`)}
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-lg text-gray-900 group-hover:text-indigo-600 transition-colors">
                      {hotel.name}
                    </h3>
                    <Badge variant={hotel.isActive ? "success" : "outline"}>
                      {hotel.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {hotel.city} &bull; {hotel.code}
                  </p>
                </div>
                <div className="h-8 w-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-3 divide-x divide-gray-100 bg-gray-50/50 border-b border-gray-100">
              <div className="p-4 flex flex-col items-center justify-center text-center">
                <span className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">
                  Occupied
                </span>
                <span className="text-2xl font-bold text-rose-600">
                  {occupied}
                </span>
                <span className="text-xs text-gray-400 mt-0.5">of {totalRooms}</span>
                <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2 max-w-[80px]">
                  <div
                    className="bg-rose-500 h-1.5 rounded-full"
                    style={{ width: `${occupancyRate}%` }}
                  />
                </div>
              </div>
              <div className="p-4 flex flex-col items-center justify-center text-center">
                <span className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">
                  Available
                </span>
                <span className="text-2xl font-bold text-emerald-600">
                  {ready}
                </span>
                <span className="text-xs text-gray-400 mt-0.5">ready to sell</span>
              </div>
              <div className="p-4 flex flex-col items-center justify-center text-center">
                <span className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">
                  Unavailable
                </span>
                <span className="text-2xl font-bold text-amber-500">
                  {dirty + ooo}
                </span>
                <span className="text-xs text-gray-400 mt-0.5">
                  {dirty > 0 && `${dirty} dirty`}{dirty > 0 && ooo > 0 && " · "}{ooo > 0 && `${ooo} maint.`}
                  {dirty === 0 && ooo === 0 && "none"}
                </span>
              </div>
            </div>

            {/* Room Dot Strip */}
            <div className="p-4 bg-white flex-1 flex flex-col min-h-[160px]">
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Live Room Map
              </h4>
              <div className="flex-1 overflow-y-auto max-h-[120px] pr-1">
                <div className="flex flex-wrap gap-1.5 content-start">
                  {[...roomDots]
                    .sort((a: any, b: any) =>
                      a.roomNumber.localeCompare(b.roomNumber, undefined, {
                        numeric: true,
                      })
                    )
                    .map((dot: any) => {
                      const tooltip = [
                        `Room ${dot.roomNumber}`,
                        dot.status === "occupied" ? "Occupied" : dot.status === "vacant_ready" ? "Vacant / Ready" : dot.status === "vacant_dirty" ? "Dirty" : "Maintenance",
                        dot.guestName ? `Guest: ${dot.guestName}` : "",
                        dot.arrivalDate ? `${formatDate(dot.arrivalDate)} → ${formatDate(dot.departureDate || "")}` : "",
                      ]
                        .filter(Boolean)
                        .join("\n");

                      return (
                        <div
                          key={dot._id}
                          className={cn(
                            "h-7 min-w-[28px] px-1.5 rounded-full text-[10px] font-bold flex items-center justify-center cursor-pointer transition-all hover:scale-110 select-none",
                            getRoomDotClass(dot.status)
                          )}
                          title={tooltip}
                          onClick={() => router.push(`/hotels/${hotel._id}`)}
                        >
                          {dot.roomNumber}
                        </div>
                      );
                    })}
                  {roomDots.length === 0 && (
                    <span className="text-xs text-gray-400 italic">
                      No rooms configured
                    </span>
                  )}
                </div>
              </div>

              {/* Legend */}
              <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between text-[10px] text-gray-500 select-none">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Ready
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Occupied
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Dirty
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-gray-400" /> Maint.
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {data.length === 0 && (
        <div className="text-center py-20 text-gray-500">No hotels found.</div>
      )}
    </div>
  );
}
