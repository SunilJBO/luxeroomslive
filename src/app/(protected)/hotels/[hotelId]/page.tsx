"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { useSession } from "@/lib/useSession";
import { cn, todayISO, formatDate } from "@/lib/utils";
import { ROOM_STATUSES, getStatusConfig, RoomStatusType } from "@/lib/constants";
import { Card, Badge, Button, Input, Select, Modal } from "@/components/ui";
import { Search, CalendarDays, PenSquare, Users } from "lucide-react";
import Link from "next/link";
import { use } from "react";

export default function HotelBoardPage({
  params,
}: {
  params: Promise<{ hotelId: string }>;
}) {
  const { hotelId } = use(params);
  const date = todayISO();
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);

  const hotel = useQuery(api.hotels.getById, { hotelId: hotelId as Id<"hotels"> });
  const rooms = useQuery(api.rooms.listWithStatus, {
    hotelId: hotelId as Id<"hotels">,
    date,
  });

  const filteredRooms = useMemo(() => {
    if (!rooms) return [];
    return rooms.filter((room: any) => {
      const status = room.currentStatus?.status || "vacant_ready";
      const matchesStatus = filterStatus === "all" || status === filterStatus;
      const matchesSearch =
        searchQuery === "" ||
        room.roomNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.currentStatus?.guestName?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [rooms, filterStatus, searchQuery]);

  const stats = useMemo(() => {
    if (!rooms) return { total: 0, occupied: 0, dirty: 0, ready: 0, ooo: 0, occupancy: 0 };
    const total = rooms.length;
    const occupied = rooms.filter((r: any) => r.currentStatus?.status === "occupied").length;
    const dirty = rooms.filter((r: any) => r.currentStatus?.status === "vacant_dirty").length;
    const ready = rooms.filter((r: any) => !r.currentStatus || r.currentStatus.status === "vacant_ready").length;
    const ooo = rooms.filter((r: any) => r.currentStatus?.status === "ooo" || r.currentStatus?.status === "blocked").length;
    return { total, occupied, dirty, ready, ooo, occupancy: total ? Math.round((occupied / total) * 100) : 0 };
  }, [rooms]);

  const editingRoom = rooms?.find((r: any) => r._id === selectedRoom);

  if (!hotel || !rooms) {
    return (
      <div className="p-10 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & KPIs */}
      <div className="flex flex-col xl:flex-row justify-between xl:items-end gap-6">
        <div>
          <Link href="/" className="text-sm text-gray-500 hover:text-indigo-600 mb-1 inline-block">
            &larr; All Hotels
          </Link>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-2xl font-bold text-gray-900">{hotel.name}</h2>
            <span className="text-sm text-gray-500 font-medium px-2 py-0.5 bg-gray-100 rounded">
              Today
            </span>
          </div>
          <p className="text-gray-500 text-sm">Room Operations Board</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 flex-1">
          <StatCard label="Occupancy" value={`${stats.occupancy}%`} subtext={`${stats.occupied}/${stats.total}`} color="bg-indigo-50 border-indigo-100" />
          <StatCard label="Ready" value={stats.ready} color="bg-emerald-50 border-emerald-100" />
          <StatCard label="Occupied" value={stats.occupied} color="bg-rose-50 border-rose-100" />
          <StatCard label="Dirty" value={stats.dirty} color={stats.dirty > 5 ? "bg-amber-50 border-amber-100" : "bg-white"} />
          <StatCard label="Maint." value={stats.ooo} color={stats.ooo > 0 ? "bg-red-50 border-red-100" : "bg-white"} />
        </div>
      </div>

      {/* Toolbar */}
      <Card className="p-4 flex flex-col md:flex-row gap-4 items-center justify-between sticky top-14 md:top-0 z-10 shadow-md border-indigo-100/50">
        <div className="flex flex-1 gap-2 w-full">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search room or guest..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-40"
          >
            <option value="all">All Statuses</option>
            {ROOM_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      {/* Room Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {filteredRooms.map((room: any) => {
          const status = (room.currentStatus?.status || "vacant_ready") as RoomStatusType;
          const statusConfig = getStatusConfig(status);
          const isOccupied = status === "occupied";

          return (
            <div
              key={room._id}
              onClick={() => setSelectedRoom(room._id)}
              className={cn(
                "relative rounded-lg border bg-white p-4 shadow-sm hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between h-44",
                "border-l-4",
                statusConfig.borderColor
              )}
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-2xl font-bold text-gray-800">
                    {room.roomNumber}
                  </span>
                  <Badge className={statusConfig.color}>{statusConfig.label}</Badge>
                </div>
                <p className="text-xs text-gray-500 mb-3">
                  {room.roomType?.name || "Unknown type"}
                </p>

                {isOccupied ? (
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-gray-900 font-medium text-sm truncate">
                      <Users className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
                      <span className="truncate">
                        {room.currentStatus?.guestName || "Unknown Guest"}
                      </span>
                    </div>
                    {room.currentStatus?.arrivalDate && (
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <CalendarDays className="h-3.5 w-3.5 flex-shrink-0" />
                        <span>
                          {formatDate(room.currentStatus.arrivalDate)} -{" "}
                          {formatDate(room.currentStatus.departureDate || "")}
                        </span>
                      </div>
                    )}
                    {room.currentStatus?.paymentAmount && (
                      <div className="flex items-center justify-between text-xs text-gray-500 mt-2 pt-2 border-t border-gray-50">
                        <span>
                          Paid:{" "}
                          <span className="font-semibold text-gray-800">
                            R {room.currentStatus.paymentAmount.toFixed(2)}
                          </span>
                        </span>
                        {room.currentStatus.paymentMethod && (
                          <span className="uppercase text-[10px] bg-gray-100 px-1 rounded">
                            {room.currentStatus.paymentMethod}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-12 flex items-center text-xs text-gray-400 italic">
                    {status === "vacant_dirty" ? "Housekeeping required" : status === "ooo" ? "Under maintenance" : "Ready for check-in"}
                  </div>
                )}
              </div>

              <div className="mt-3 pt-3 border-t border-gray-50 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-xs text-indigo-600 font-medium flex items-center gap-1">
                  Manage <PenSquare className="h-3 w-3" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {filteredRooms.length === 0 && rooms.length > 0 && (
        <div className="text-center py-12 text-gray-500">No rooms match your search.</div>
      )}
      {rooms.length === 0 && (
        <div className="text-center py-12 text-gray-500">No rooms configured for this hotel.</div>
      )}

      {/* Edit Modal */}
      {editingRoom && (
        <RoomEditModal
          room={editingRoom}
          date={date}
          onClose={() => setSelectedRoom(null)}
        />
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  subtext,
  color = "bg-white",
}: {
  label: string;
  value: string | number;
  subtext?: string;
  color?: string;
}) {
  return (
    <div
      className={cn(
        "p-3 rounded-lg border border-gray-100 flex flex-col items-center justify-center text-center shadow-sm",
        color
      )}
    >
      <span className="text-xs text-gray-500 font-semibold uppercase">{label}</span>
      <span className="text-xl font-bold text-gray-900 mt-1">{value}</span>
      {subtext && <span className="text-[10px] text-gray-400">{subtext}</span>}
    </div>
  );
}

function RoomEditModal({
  room,
  date,
  onClose,
}: {
  room: {
    _id: Id<"rooms">;
    roomNumber: string;
    currentStatus: {
      status: string;
      guestName?: string;
      pax?: number;
      arrivalDate?: string;
      departureDate?: string;
      source?: string;
      paymentAmount?: number;
      paymentMethod?: string;
      notes?: string;
    } | null;
  };
  date: string;
  onClose: () => void;
}) {
  const { token } = useSession();
  const updateStatus = useMutation(api.availability.updateRoomStatus);

  const cs = room.currentStatus;
  const [status, setStatus] = useState(cs?.status || "vacant_ready");
  const [guestName, setGuestName] = useState(cs?.guestName || "");
  const [pax, setPax] = useState(cs?.pax?.toString() || "");
  const [arrivalDate, setArrivalDate] = useState(cs?.arrivalDate || "");
  const [departureDate, setDepartureDate] = useState(cs?.departureDate || "");
  const [source, setSource] = useState(cs?.source || "");
  const [paymentAmount, setPaymentAmount] = useState(cs?.paymentAmount?.toString() || "");
  const [paymentMethod, setPaymentMethod] = useState(cs?.paymentMethod || "");
  const [notes, setNotes] = useState(cs?.notes || "");
  const [saving, setSaving] = useState(false);

  const handleSetStatus = (s: string) => {
    setStatus(s);
    if (s !== "occupied") {
      setGuestName("");
      setPax("");
      setArrivalDate("");
      setDepartureDate("");
      setSource("");
      setPaymentAmount("");
      setPaymentMethod("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    try {
      await updateStatus({
        token,
        roomId: room._id,
        date,
        status,
        guestName: guestName || undefined,
        pax: pax ? parseInt(pax) : undefined,
        arrivalDate: arrivalDate || undefined,
        departureDate: departureDate || undefined,
        source: source || undefined,
        paymentAmount: paymentAmount ? parseFloat(paymentAmount) : undefined,
        paymentMethod: paymentMethod || undefined,
        notes: notes || undefined,
      });
      onClose();
    } catch {
      alert("Failed to update room status");
    }
    setSaving(false);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={`Manage Room ${room.roomNumber}`}>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Quick Actions */}
        <div className="grid grid-cols-4 gap-2">
          {(
            [
              { s: "vacant_ready", label: "Ready", color: "bg-emerald-100 text-emerald-800 hover:bg-emerald-200" },
              { s: "occupied", label: "Occupied", color: "bg-rose-100 text-rose-800 hover:bg-rose-200" },
              { s: "vacant_dirty", label: "Dirty", color: "bg-amber-100 text-amber-800 hover:bg-amber-200" },
              { s: "ooo", label: "Maintenance", color: "bg-slate-100 text-slate-800 hover:bg-slate-200" },
            ] as const
          ).map(({ s, label, color }) => (
            <button
              key={s}
              type="button"
              onClick={() => handleSetStatus(s)}
              className={cn(
                "flex flex-col items-center justify-center p-3 rounded-lg border text-sm font-medium transition-all",
                status === s
                  ? `ring-2 ring-offset-1 ring-indigo-500 ${color}`
                  : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {status === "occupied" && (
          <div className="space-y-4 border-t border-gray-100 pt-4">
            <h4 className="text-sm font-medium text-gray-900">Guest Details</h4>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Primary Guest Name</label>
              <Input
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="e.g. Mr. John Doe"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Pax</label>
                <Input
                  type="number"
                  min={1}
                  value={pax}
                  onChange={(e) => setPax(e.target.value)}
                  placeholder="e.g. 2"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Source</label>
                <Select value={source} onChange={(e) => setSource(e.target.value)}>
                  <option value="">Select Source</option>
                  <option value="Booking.com">Booking.com</option>
                  <option value="Expedia">Expedia</option>
                  <option value="Direct">Direct</option>
                  <option value="Walk-in">Walk-in</option>
                  <option value="Corporate">Corporate</option>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Arrival</label>
                <Input type="date" value={arrivalDate} onChange={(e) => setArrivalDate(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Departure</label>
                <Input type="date" value={departureDate} onChange={(e) => setDepartureDate(e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100 mt-2">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Payment Amount (ZAR)</label>
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="e.g. 1200.00"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Payment Method</label>
                <Select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                  <option value="">Select Method</option>
                  <option value="card">Card</option>
                  <option value="eft">EFT</option>
                  <option value="cash">Cash</option>
                </Select>
              </div>
            </div>
          </div>
        )}

        {status === "ooo" && (
          <div className="space-y-4 border-t border-gray-100 pt-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Reason for Maintenance</label>
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Broken AC, Maintenance"
              />
            </div>
          </div>
        )}

        {status !== "ooo" && (
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Notes</label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes..." />
          </div>
        )}

        <div className="pt-4 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
