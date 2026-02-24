"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import { useSession } from "@/lib/useSession";
import { Card, Badge, Button, Select } from "@/components/ui";
import { cn, formatDate } from "@/lib/utils";
import { getStatusConfig } from "@/lib/constants";
import {
  BarChart3,
  DollarSign,
  Activity,
  Download,
  Building2,
  Calendar,
  TrendingUp,
  Moon,
} from "lucide-react";

type TabType = "occupancy" | "revenue" | "activity";

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

function todayISO(): string {
  return new Date().toISOString().split("T")[0];
}

function exportCSV(filename: string, headers: string[], rows: string[][]) {
  const csvContent = [
    headers.join(","),
    ...rows.map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    ),
  ].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function StatCard({
  label,
  value,
  icon: Icon,
  sub,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  sub?: string;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
          <Icon className="h-5 w-5 text-indigo-500" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            {label}
          </p>
          <p className="text-xl font-bold text-gray-900 mt-0.5">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
        </div>
      </div>
    </Card>
  );
}

export default function ReportsPage() {
  const { token } = useSession();

  const [activeTab, setActiveTab] = useState<TabType>("occupancy");
  const [fromDate, setFromDate] = useState(daysAgo(7));
  const [toDate, setToDate] = useState(todayISO());
  const [selectedHotelId, setSelectedHotelId] = useState("");

  const hotels = useQuery(api.hotels.list);

  const hotelIdArg = selectedHotelId
    ? (selectedHotelId as Id<"hotels">)
    : undefined;

  const occupancyData = useQuery(
    api.reports.getOccupancyReport,
    activeTab === "occupancy" && token
      ? { token, fromDate, toDate, hotelId: hotelIdArg }
      : "skip"
  );

  const revenueData = useQuery(
    api.reports.getRevenueReport,
    activeTab === "revenue" && token
      ? { token, fromDate, toDate, hotelId: hotelIdArg }
      : "skip"
  );

  const activityData = useQuery(
    api.reports.getActivityLog,
    activeTab === "activity" && token
      ? { token, hotelId: hotelIdArg, limit: 100 }
      : "skip"
  );

  const tabs: { key: TabType; label: string; icon: React.ElementType }[] = [
    { key: "occupancy", label: "Occupancy", icon: BarChart3 },
    { key: "revenue", label: "Revenue", icon: DollarSign },
    { key: "activity", label: "Activity Log", icon: Activity },
  ];

  const handleExport = () => {
    if (activeTab === "occupancy" && occupancyData) {
      const headers = ["Hotel", "Date", "Occupied", "Total Rooms", "Occupancy %"];
      const rows: string[][] = [];
      for (const h of occupancyData.hotels) {
        for (const d of h.dailyData) {
          rows.push([h.hotelName, d.date, String(d.occupied), String(h.totalRooms), String(d.occupancyRate)]);
        }
      }
      exportCSV(`occupancy_${fromDate}_${toDate}.csv`, headers, rows);
    } else if (activeTab === "revenue" && revenueData) {
      const headers = ["Hotel", "Date", "Total (R)", "Card (R)", "EFT (R)", "Cash (R)"];
      const rows: string[][] = [];
      for (const h of revenueData.hotels) {
        for (const d of h.dailyData) {
          rows.push([
            h.hotelName,
            d.date,
            d.totalRevenue.toFixed(2),
            d.byMethod.card.toFixed(2),
            d.byMethod.eft.toFixed(2),
            d.byMethod.cash.toFixed(2),
          ]);
        }
      }
      exportCSV(`revenue_${fromDate}_${toDate}.csv`, headers, rows);
    } else if (activeTab === "activity" && activityData) {
      const headers = ["Time", "Hotel", "Room", "Status", "Guest", "Updated By"];
      const rows = activityData.map((e: any) => [
        new Date(e.updatedAt).toLocaleString("en-ZA"),
        e.hotelName,
        e.roomNumber,
        getStatusConfig(e.status).label,
        e.guestName || "",
        e.updatedByName,
      ]);
      exportCSV("activity_log.csv", headers, rows);
    }
  };

  const isLoading =
    (activeTab === "occupancy" && occupancyData === undefined) ||
    (activeTab === "revenue" && revenueData === undefined) ||
    (activeTab === "activity" && activityData === undefined);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <p className="text-gray-500 text-sm">
          Occupancy, revenue, and activity reports
        </p>
      </div>

      {/* Tab Bar */}
      <Card className="p-1.5 flex gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors flex-1 justify-center",
                isActive
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-gray-600 hover:bg-gray-100"
              )}
            >
              <Icon className={cn("h-4 w-4", isActive ? "text-indigo-600" : "text-gray-400")} />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </Card>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          {activeTab !== "activity" && (
            <>
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-gray-500 whitespace-nowrap">From</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-gray-500 whitespace-nowrap">To</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </>
          )}
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-gray-400" />
            <Select
              value={selectedHotelId}
              onChange={(e) => setSelectedHotelId(e.target.value)}
              className="w-48"
            >
              <option value="">All Hotels</option>
              {hotels?.map((h: any) => (
                <option key={h._id} value={h._id}>
                  {h.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="sm:ml-auto">
            <Button variant="outline" size="sm" onClick={handleExport} disabled={isLoading}>
              <Download className="h-4 w-4 mr-1" />
              Export CSV
            </Button>
          </div>
        </div>
      </Card>

      {/* Loading */}
      {isLoading && (
        <div className="p-10 flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
        </div>
      )}

      {/* Occupancy Tab */}
      {activeTab === "occupancy" && occupancyData && (
        <OccupancyReport data={occupancyData} />
      )}

      {/* Revenue Tab */}
      {activeTab === "revenue" && revenueData && (
        <RevenueReport data={revenueData} />
      )}

      {/* Activity Tab */}
      {activeTab === "activity" && activityData && (
        <ActivityLog data={activityData} />
      )}
    </div>
  );
}

/* -------------------------------- Occupancy Report -------------------------------- */

function OccupancyReport({
  data,
}: {
  data: {
    hotels: {
      hotelId: string;
      hotelName: string;
      hotelCode: string;
      totalRooms: number;
      dailyData: { date: string; occupied: number; occupancyRate: number }[];
      summary: { avgOccupancy: number; totalRoomNights: number; peakDay: string; peakOccupancy: number };
    }[];
  };
}) {
  if (data.hotels.length === 0) {
    return (
      <Card className="p-12 text-center text-gray-400">
        <BarChart3 className="h-10 w-10 mx-auto mb-3 text-gray-300" />
        <p className="font-medium">No data for selected filters</p>
      </Card>
    );
  }

  const totalRoomNights = data.hotels.reduce((s, h) => s + h.summary.totalRoomNights, 0);
  const avgOccupancy =
    data.hotels.length > 0
      ? Math.round(data.hotels.reduce((s, h) => s + h.summary.avgOccupancy, 0) / data.hotels.length)
      : 0;
  const allPeaks = data.hotels.map((h) => ({ day: h.summary.peakDay, rate: h.summary.peakOccupancy }));
  const topPeak = allPeaks.sort((a, b) => b.rate - a.rate)[0];
  const dateCount = data.hotels[0]?.dailyData.length || 0;

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Avg Occupancy" value={`${avgOccupancy}%`} icon={BarChart3} />
        <StatCard label="Room Nights" value={String(totalRoomNights)} icon={Moon} />
        <StatCard
          label="Peak Day"
          value={`${topPeak?.rate || 0}%`}
          icon={TrendingUp}
          sub={topPeak ? formatDate(topPeak.day) : ""}
        />
        <StatCard label="Date Range" value={`${dateCount} days`} icon={Calendar} />
      </div>

      {/* Per-hotel charts */}
      {data.hotels.map((hotel) => (
        <Card key={hotel.hotelId} className="overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="font-semibold text-gray-900">{hotel.hotelName}</h3>
              <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">
                {hotel.hotelCode}
              </span>
            </div>
            <Badge variant="secondary">
              Avg: {hotel.summary.avgOccupancy}%
            </Badge>
          </div>

          {/* Bar Chart */}
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-end gap-[3px] h-32">
              {hotel.dailyData.map((d) => (
                <div
                  key={d.date}
                  className="flex-1 flex flex-col items-center justify-end h-full group"
                >
                  <div className="relative w-full flex justify-center">
                    <div className="absolute -top-5 hidden group-hover:block text-[10px] font-medium text-gray-700 bg-white border px-1 rounded shadow-sm whitespace-nowrap z-10">
                      {d.occupancyRate}%
                    </div>
                  </div>
                  <div
                    className="w-full bg-indigo-500 rounded-t min-h-[2px] transition-all hover:bg-indigo-600 cursor-default"
                    style={{ height: `${Math.max(d.occupancyRate, 1)}%` }}
                    title={`${formatDate(d.date)}: ${d.occupancyRate}% (${d.occupied}/${hotel.totalRooms})`}
                  />
                  <span className="text-[8px] text-gray-400 mt-1 truncate w-full text-center leading-tight">
                    {d.date.slice(8)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Data Table - Desktop */}
          <div className="hidden md:block overflow-x-auto max-h-60 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-gray-100">
                  <th className="text-left px-6 py-2 font-semibold text-gray-600">Date</th>
                  <th className="text-right px-6 py-2 font-semibold text-gray-600">Occupied</th>
                  <th className="text-right px-6 py-2 font-semibold text-gray-600">Total</th>
                  <th className="text-right px-6 py-2 font-semibold text-gray-600">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {hotel.dailyData.map((d) => (
                  <tr key={d.date} className="hover:bg-gray-50/50">
                    <td className="px-6 py-2 text-gray-700">{formatDate(d.date)}</td>
                    <td className="px-6 py-2 text-right font-mono">{d.occupied}</td>
                    <td className="px-6 py-2 text-right font-mono text-gray-400">{hotel.totalRooms}</td>
                    <td className="px-6 py-2 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-16 bg-gray-200 rounded-full h-1.5">
                          <div
                            className="bg-indigo-500 h-1.5 rounded-full"
                            style={{ width: `${d.occupancyRate}%` }}
                          />
                        </div>
                        <span className="font-mono text-sm w-10 text-right">{d.occupancyRate}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Data Table - Mobile */}
          <div className="md:hidden divide-y divide-gray-50 max-h-60 overflow-y-auto">
            {hotel.dailyData.map((d) => (
              <div key={d.date} className="px-4 py-2 flex items-center justify-between">
                <span className="text-sm text-gray-700">{formatDate(d.date)}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">
                    {d.occupied}/{hotel.totalRooms}
                  </span>
                  <Badge variant={d.occupancyRate >= 80 ? "success" : d.occupancyRate >= 50 ? "warning" : "default"}>
                    {d.occupancyRate}%
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

/* -------------------------------- Revenue Report -------------------------------- */

function PaymentBreakdown({
  byMethod,
}: {
  byMethod: { card: number; eft: number; cash: number; unspecified: number };
}) {
  const total = byMethod.card + byMethod.eft + byMethod.cash + byMethod.unspecified;
  if (total === 0) {
    return <span className="text-sm text-gray-400">No payments recorded</span>;
  }

  return (
    <div className="space-y-2">
      <div className="flex h-3 rounded-full overflow-hidden bg-gray-100">
        {byMethod.card > 0 && (
          <div
            className="bg-blue-500 h-full"
            style={{ width: `${(byMethod.card / total) * 100}%` }}
            title={`Card: R ${byMethod.card.toFixed(2)}`}
          />
        )}
        {byMethod.eft > 0 && (
          <div
            className="bg-emerald-500 h-full"
            style={{ width: `${(byMethod.eft / total) * 100}%` }}
            title={`EFT: R ${byMethod.eft.toFixed(2)}`}
          />
        )}
        {byMethod.cash > 0 && (
          <div
            className="bg-amber-500 h-full"
            style={{ width: `${(byMethod.cash / total) * 100}%` }}
            title={`Cash: R ${byMethod.cash.toFixed(2)}`}
          />
        )}
        {byMethod.unspecified > 0 && (
          <div
            className="bg-gray-400 h-full"
            style={{ width: `${(byMethod.unspecified / total) * 100}%` }}
            title={`Other: R ${byMethod.unspecified.toFixed(2)}`}
          />
        )}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-blue-500" /> Card: R{" "}
          {byMethod.card.toFixed(2)}
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500" /> EFT: R{" "}
          {byMethod.eft.toFixed(2)}
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-amber-500" /> Cash: R{" "}
          {byMethod.cash.toFixed(2)}
        </span>
        {byMethod.unspecified > 0 && (
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-gray-400" /> Other: R{" "}
            {byMethod.unspecified.toFixed(2)}
          </span>
        )}
      </div>
    </div>
  );
}

function RevenueReport({
  data,
}: {
  data: {
    hotels: {
      hotelId: string;
      hotelName: string;
      hotelCode: string;
      dailyData: {
        date: string;
        totalRevenue: number;
        byMethod: { card: number; eft: number; cash: number; unspecified: number };
      }[];
      summary: {
        totalRevenue: number;
        avgPerNight: number;
        byMethod: { card: number; eft: number; cash: number; unspecified: number };
      };
    }[];
  };
}) {
  if (data.hotels.length === 0) {
    return (
      <Card className="p-12 text-center text-gray-400">
        <DollarSign className="h-10 w-10 mx-auto mb-3 text-gray-300" />
        <p className="font-medium">No data for selected filters</p>
      </Card>
    );
  }

  const totalRevenue = data.hotels.reduce((s, h) => s + h.summary.totalRevenue, 0);
  const grandByMethod = {
    card: data.hotels.reduce((s, h) => s + h.summary.byMethod.card, 0),
    eft: data.hotels.reduce((s, h) => s + h.summary.byMethod.eft, 0),
    cash: data.hotels.reduce((s, h) => s + h.summary.byMethod.cash, 0),
    unspecified: data.hotels.reduce((s, h) => s + h.summary.byMethod.unspecified, 0),
  };
  const avgPerNight =
    data.hotels.length > 0
      ? Math.round(data.hotels.reduce((s, h) => s + h.summary.avgPerNight, 0) / data.hotels.length)
      : 0;

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Total Revenue"
          value={`R ${totalRevenue.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon={DollarSign}
        />
        <StatCard
          label="Avg / Night"
          value={`R ${avgPerNight.toLocaleString("en-ZA")}`}
          icon={TrendingUp}
        />
        <StatCard
          label="Card Payments"
          value={`R ${grandByMethod.card.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon={DollarSign}
        />
        <StatCard
          label="Cash + EFT"
          value={`R ${(grandByMethod.cash + grandByMethod.eft).toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon={DollarSign}
        />
      </div>

      {/* Overall Breakdown */}
      <Card className="p-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          Overall Payment Breakdown
        </h3>
        <PaymentBreakdown byMethod={grandByMethod} />
      </Card>

      {/* Per-hotel */}
      {data.hotels.map((hotel) => (
        <Card key={hotel.hotelId} className="overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="font-semibold text-gray-900">{hotel.hotelName}</h3>
              <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">
                {hotel.hotelCode}
              </span>
            </div>
            <span className="text-sm font-semibold text-gray-700">
              R {hotel.summary.totalRevenue.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          {/* Payment Breakdown */}
          <div className="px-6 py-4 border-b border-gray-100">
            <PaymentBreakdown byMethod={hotel.summary.byMethod} />
          </div>

          {/* Daily Table - Desktop */}
          <div className="hidden md:block overflow-x-auto max-h-60 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-gray-100">
                  <th className="text-left px-6 py-2 font-semibold text-gray-600">Date</th>
                  <th className="text-right px-6 py-2 font-semibold text-gray-600">Total</th>
                  <th className="text-right px-6 py-2 font-semibold text-gray-600">Card</th>
                  <th className="text-right px-6 py-2 font-semibold text-gray-600">EFT</th>
                  <th className="text-right px-6 py-2 font-semibold text-gray-600">Cash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {hotel.dailyData.map((d) => (
                  <tr key={d.date} className="hover:bg-gray-50/50">
                    <td className="px-6 py-2 text-gray-700">{formatDate(d.date)}</td>
                    <td className="px-6 py-2 text-right font-mono">
                      {d.totalRevenue > 0
                        ? `R ${d.totalRevenue.toFixed(2)}`
                        : "-"}
                    </td>
                    <td className="px-6 py-2 text-right font-mono text-gray-400">
                      {d.byMethod.card > 0 ? `R ${d.byMethod.card.toFixed(2)}` : "-"}
                    </td>
                    <td className="px-6 py-2 text-right font-mono text-gray-400">
                      {d.byMethod.eft > 0 ? `R ${d.byMethod.eft.toFixed(2)}` : "-"}
                    </td>
                    <td className="px-6 py-2 text-right font-mono text-gray-400">
                      {d.byMethod.cash > 0 ? `R ${d.byMethod.cash.toFixed(2)}` : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Daily - Mobile */}
          <div className="md:hidden divide-y divide-gray-50 max-h-60 overflow-y-auto">
            {hotel.dailyData.map((d) => (
              <div key={d.date} className="px-4 py-2 flex items-center justify-between">
                <span className="text-sm text-gray-700">{formatDate(d.date)}</span>
                <span className="text-sm font-mono font-medium text-gray-900">
                  {d.totalRevenue > 0 ? `R ${d.totalRevenue.toFixed(2)}` : "-"}
                </span>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

/* -------------------------------- Activity Log -------------------------------- */

function ActivityLog({ data }: { data: any[] }) {
  if (data.length === 0) {
    return (
      <Card className="p-12 text-center text-gray-400">
        <Activity className="h-10 w-10 mx-auto mb-3 text-gray-300" />
        <p className="font-medium">No recent activity</p>
        <p className="text-sm mt-1">
          Room status changes will appear here once updates are made.
        </p>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2">
        <Activity className="h-4 w-4 text-indigo-500" />
        <h3 className="font-semibold text-gray-900">Recent Activity</h3>
        <Badge variant="secondary">{data.length}</Badge>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left px-6 py-3 font-semibold text-gray-600">Time</th>
              <th className="text-left px-6 py-3 font-semibold text-gray-600">Hotel</th>
              <th className="text-left px-6 py-3 font-semibold text-gray-600">Room</th>
              <th className="text-left px-6 py-3 font-semibold text-gray-600">Status</th>
              <th className="text-left px-6 py-3 font-semibold text-gray-600">Guest</th>
              <th className="text-left px-6 py-3 font-semibold text-gray-600">Updated By</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.map((entry: any) => {
              const statusConfig = getStatusConfig(entry.status);
              return (
                <tr key={entry._id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-3 text-gray-600 whitespace-nowrap text-xs">
                    {new Date(entry.updatedAt).toLocaleString("en-ZA")}
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-gray-900">{entry.hotelName}</span>
                      <span className="font-mono text-[10px] bg-gray-100 px-1.5 py-0.5 rounded text-gray-500">
                        {entry.hotelCode}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <span className="font-mono font-semibold text-gray-900">
                      {entry.roomNumber}
                    </span>
                  </td>
                  <td className="px-6 py-3">
                    <Badge
                      variant={
                        entry.status === "occupied"
                          ? "danger"
                          : entry.status === "vacant_ready"
                            ? "success"
                            : entry.status === "vacant_dirty"
                              ? "warning"
                              : "outline"
                      }
                    >
                      {statusConfig.label}
                    </Badge>
                  </td>
                  <td className="px-6 py-3 text-gray-600">
                    {entry.guestName || "-"}
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-[10px]">
                        {entry.updatedByName.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-gray-700 text-sm">
                        {entry.updatedByName}
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden divide-y divide-gray-100">
        {data.map((entry: any) => {
          const statusConfig = getStatusConfig(entry.status);
          return (
            <div key={entry._id} className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-gray-900">
                    Room {entry.roomNumber}
                  </span>
                  <Badge
                    variant={
                      entry.status === "occupied"
                        ? "danger"
                        : entry.status === "vacant_ready"
                          ? "success"
                          : entry.status === "vacant_dirty"
                            ? "warning"
                            : "outline"
                    }
                  >
                    {statusConfig.label}
                  </Badge>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{entry.hotelName}</span>
                <span>{new Date(entry.updatedAt).toLocaleString("en-ZA")}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                {entry.guestName && (
                  <span>Guest: {entry.guestName}</span>
                )}
                <span className="flex items-center gap-1 ml-auto">
                  <div className="h-4 w-4 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-[8px]">
                    {entry.updatedByName.charAt(0).toUpperCase()}
                  </div>
                  {entry.updatedByName}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
