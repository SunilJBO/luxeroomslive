"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { useSession } from "@/lib/useSession";
import { Card, Badge, Button, Input, Select, Modal } from "@/components/ui";
import { Plus, BedDouble, Layers, Trash2, Pencil } from "lucide-react";

type RoomType = {
  _id: Id<"roomTypes">;
  hotelId: Id<"hotels">;
  name: string;
  defaultCapacity?: number;
};

type Room = {
  _id: Id<"rooms">;
  hotelId: Id<"hotels">;
  roomTypeId: Id<"roomTypes">;
  roomNumber: string;
  floor?: string;
  isActive: boolean;
};

export default function AdminRoomsPage() {
  const { token } = useSession();

  // Hotel selector
  const hotels = useQuery(api.hotels.list);
  const [selectedHotelId, setSelectedHotelId] = useState<string>("");

  const hotelId = selectedHotelId
    ? (selectedHotelId as Id<"hotels">)
    : undefined;

  // Queries scoped to selected hotel
  const rooms = useQuery(
    api.rooms.listAllByHotel,
    token && hotelId ? { token, hotelId } : "skip"
  );
  const roomTypes = useQuery(
    api.roomTypes.listByHotel,
    hotelId ? { hotelId } : "skip"
  );

  // Mutations
  const createRoom = useMutation(api.rooms.create);
  const createRoomType = useMutation(api.roomTypes.create);
  const removeRoomType = useMutation(api.roomTypes.remove);

  // Room form state
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [roomNumber, setRoomNumber] = useState("");
  const [roomTypeId, setRoomTypeId] = useState<string>("");
  const [floor, setFloor] = useState("");
  const [savingRoom, setSavingRoom] = useState(false);

  // Room type form state
  const [typeModalOpen, setTypeModalOpen] = useState(false);
  const [typeName, setTypeName] = useState("");
  const [typeCapacity, setTypeCapacity] = useState("");
  const [savingType, setSavingType] = useState(false);

  // Auto-select first hotel when hotels load
  if (hotels && hotels.length > 0 && !selectedHotelId) {
    setSelectedHotelId(hotels[0]._id);
  }

  const openRoomModal = () => {
    setRoomNumber("");
    setRoomTypeId(roomTypes?.[0]?._id || "");
    setFloor("");
    setRoomModalOpen(true);
  };

  const openTypeModal = () => {
    setTypeName("");
    setTypeCapacity("");
    setTypeModalOpen(true);
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !hotelId || !roomNumber.trim() || !roomTypeId) return;
    setSavingRoom(true);
    try {
      await createRoom({
        token,
        hotelId,
        roomTypeId: roomTypeId as Id<"roomTypes">,
        roomNumber: roomNumber.trim(),
        floor: floor.trim() || undefined,
      });
      setRoomModalOpen(false);
    } catch {
      alert("Failed to create room");
    }
    setSavingRoom(false);
  };

  const handleCreateType = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !hotelId || !typeName.trim()) return;
    setSavingType(true);
    try {
      await createRoomType({
        token,
        hotelId,
        name: typeName.trim(),
        defaultCapacity: typeCapacity ? parseInt(typeCapacity) : undefined,
      });
      setTypeModalOpen(false);
    } catch {
      alert("Failed to create room type");
    }
    setSavingType(false);
  };

  const handleDeleteType = async (rt: RoomType) => {
    if (!token) return;
    if (!confirm(`Delete room type "${rt.name}"? Rooms using this type may become orphaned.`))
      return;
    try {
      await removeRoomType({ token, roomTypeId: rt._id });
    } catch {
      alert("Failed to delete room type");
    }
  };

  // Build a lookup map for room type names
  const roomTypeMap = new Map<string, string>();
  roomTypes?.forEach((rt: any) => roomTypeMap.set(rt._id, rt.name));

  const isLoading = !hotels;

  if (isLoading) {
    return (
      <div className="p-10 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rooms Setup</h1>
          <p className="text-gray-500 text-sm">
            Manage rooms and room types per hotel
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select
            value={selectedHotelId}
            onChange={(e) => setSelectedHotelId(e.target.value)}
            className="w-48"
          >
            {hotels && hotels.length === 0 && (
              <option value="">No hotels</option>
            )}
            {hotels?.map((h: any) => (
              <option key={h._id} value={h._id}>
                {h.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {!hotelId ? (
        <Card className="p-12 text-center text-gray-400">
          <BedDouble className="h-10 w-10 mx-auto mb-3 text-gray-300" />
          <p className="font-medium">Select a hotel to manage rooms</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Room Types Panel */}
          <div className="lg:col-span-1 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Layers className="h-5 w-5 text-indigo-500" />
                Room Types
              </h2>
              <Button size="sm" onClick={openTypeModal}>
                <Plus className="h-3 w-3 mr-1" /> Add
              </Button>
            </div>

            <Card className="divide-y divide-gray-100">
              {roomTypes && roomTypes.length > 0 ? (
                roomTypes.map((rt: any) => (
                  <div
                    key={rt._id}
                    className="flex items-center justify-between px-4 py-3 hover:bg-gray-50/50 transition-colors"
                  >
                    <div>
                      <p className="font-medium text-gray-900 text-sm">
                        {rt.name}
                      </p>
                      {rt.defaultCapacity && (
                        <p className="text-xs text-gray-400">
                          Capacity: {rt.defaultCapacity}
                        </p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteType(rt as RoomType)}
                      title="Delete room type"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-rose-400" />
                    </Button>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-gray-400 text-sm">
                  No room types yet
                </div>
              )}
            </Card>
          </div>

          {/* Rooms Panel */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <BedDouble className="h-5 w-5 text-indigo-500" />
                Rooms
                {rooms && (
                  <Badge variant="secondary">{rooms.length}</Badge>
                )}
              </h2>
              <Button
                size="sm"
                onClick={openRoomModal}
                disabled={!roomTypes || roomTypes.length === 0}
              >
                <Plus className="h-3 w-3 mr-1" /> Add Room
              </Button>
            </div>

            {!roomTypes || roomTypes.length === 0 ? (
              <Card className="p-8 text-center text-gray-400 text-sm">
                Create a room type first before adding rooms.
              </Card>
            ) : (
              <Card className="overflow-hidden">
                {/* Desktop table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50/50">
                        <th className="text-left px-6 py-3 font-semibold text-gray-600">
                          Room #
                        </th>
                        <th className="text-left px-6 py-3 font-semibold text-gray-600">
                          Type
                        </th>
                        <th className="text-left px-6 py-3 font-semibold text-gray-600">
                          Floor
                        </th>
                        <th className="text-left px-6 py-3 font-semibold text-gray-600">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {rooms?.map((room: any) => (
                        <tr
                          key={room._id}
                          className="hover:bg-gray-50/50 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <span className="font-mono font-semibold text-gray-900">
                              {room.roomNumber}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-gray-600">
                            {roomTypeMap.get(room.roomTypeId) || "Unknown"}
                          </td>
                          <td className="px-6 py-4 text-gray-600">
                            {room.floor || "---"}
                          </td>
                          <td className="px-6 py-4">
                            <Badge
                              variant={room.isActive ? "success" : "danger"}
                            >
                              {room.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile cards */}
                <div className="md:hidden divide-y divide-gray-100">
                  {rooms?.map((room: any) => (
                    <div key={room._id} className="p-4 flex items-center justify-between">
                      <div>
                        <p className="font-mono font-semibold text-gray-900">
                          {room.roomNumber}
                        </p>
                        <p className="text-xs text-gray-500">
                          {roomTypeMap.get(room.roomTypeId) || "Unknown"}
                          {room.floor && ` / Floor ${room.floor}`}
                        </p>
                      </div>
                      <Badge variant={room.isActive ? "success" : "danger"}>
                        {room.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  ))}
                </div>

                {rooms && rooms.length === 0 && (
                  <div className="py-12 text-center text-gray-400">
                    <BedDouble className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm">No rooms for this hotel yet</p>
                  </div>
                )}
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Add Room Modal */}
      <Modal
        isOpen={roomModalOpen}
        onClose={() => setRoomModalOpen(false)}
        title="Add Room"
      >
        <form onSubmit={handleCreateRoom} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Room Number <span className="text-rose-500">*</span>
            </label>
            <Input
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              placeholder="e.g. 101"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Room Type <span className="text-rose-500">*</span>
            </label>
            <Select
              value={roomTypeId}
              onChange={(e) => setRoomTypeId(e.target.value)}
              required
            >
              <option value="">Select room type</option>
              {roomTypes?.map((rt: any) => (
                <option key={rt._id} value={rt._id}>
                  {rt.name}
                  {rt.defaultCapacity
                    ? ` (capacity: ${rt.defaultCapacity})`
                    : ""}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Floor
            </label>
            <Input
              value={floor}
              onChange={(e) => setFloor(e.target.value)}
              placeholder="e.g. 1, Ground, Mezzanine"
            />
          </div>
          <div className="pt-4 flex justify-end gap-2 border-t border-gray-100">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setRoomModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={savingRoom || !roomNumber.trim() || !roomTypeId}
            >
              {savingRoom ? "Saving..." : "Add Room"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add Room Type Modal */}
      <Modal
        isOpen={typeModalOpen}
        onClose={() => setTypeModalOpen(false)}
        title="Add Room Type"
      >
        <form onSubmit={handleCreateType} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Type Name <span className="text-rose-500">*</span>
            </label>
            <Input
              value={typeName}
              onChange={(e) => setTypeName(e.target.value)}
              placeholder="e.g. Standard Double, Deluxe Suite"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Default Capacity
            </label>
            <Input
              type="number"
              min={1}
              max={20}
              value={typeCapacity}
              onChange={(e) => setTypeCapacity(e.target.value)}
              placeholder="e.g. 2"
            />
            <p className="text-xs text-gray-400 mt-1">
              Maximum number of guests for this room type
            </p>
          </div>
          <div className="pt-4 flex justify-end gap-2 border-t border-gray-100">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setTypeModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={savingType || !typeName.trim()}
            >
              {savingType ? "Saving..." : "Add Room Type"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
