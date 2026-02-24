"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { useSession } from "@/lib/useSession";
import { Card, Badge, Button, Input, Modal } from "@/components/ui";
import { Plus, Pencil, Trash2, Building2 } from "lucide-react";

type Hotel = {
  _id: Id<"hotels">;
  name: string;
  code: string;
  city?: string;
  address?: string;
  isActive: boolean;
  sortOrder: number;
};

export default function AdminHotelsPage() {
  const { token } = useSession();
  const hotels = useQuery(api.hotels.listAll, token ? { token } : "skip");
  const createHotel = useMutation(api.hotels.create);
  const updateHotel = useMutation(api.hotels.update);
  const removeHotel = useMutation(api.hotels.remove);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Hotel | null>(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");

  const openCreate = () => {
    setEditing(null);
    setName("");
    setCode("");
    setCity("");
    setAddress("");
    setModalOpen(true);
  };

  const openEdit = (hotel: Hotel) => {
    setEditing(hotel);
    setName(hotel.name);
    setCode(hotel.code);
    setCity(hotel.city || "");
    setAddress(hotel.address || "");
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !name.trim() || !code.trim()) return;
    setSaving(true);
    try {
      if (editing) {
        await updateHotel({
          token,
          hotelId: editing._id,
          name: name.trim(),
          code: code.trim(),
          city: city.trim() || undefined,
          address: address.trim() || undefined,
        });
      } else {
        await createHotel({
          token,
          name: name.trim(),
          code: code.trim(),
          city: city.trim() || undefined,
          address: address.trim() || undefined,
        });
      }
      closeModal();
    } catch (err) {
      alert(editing ? "Failed to update hotel" : "Failed to create hotel");
    }
    setSaving(false);
  };

  const handleDelete = async (hotel: Hotel) => {
    if (!token) return;
    if (!confirm(`Deactivate "${hotel.name}"? This will hide it from the dashboard.`)) return;
    try {
      await removeHotel({ token, hotelId: hotel._id });
    } catch {
      alert("Failed to deactivate hotel");
    }
  };

  if (!hotels) {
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
          <h1 className="text-2xl font-bold text-gray-900">Hotels</h1>
          <p className="text-gray-500 text-sm">Manage all hotel properties</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Add Hotel
        </Button>
      </div>

      {/* Hotels Table */}
      <Card className="overflow-hidden">
        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Name</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Code</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">City</th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">Status</th>
                <th className="text-right px-6 py-3 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {hotels.map((hotel: any) => (
                <tr key={hotel._id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-indigo-50 flex items-center justify-center">
                        <Building2 className="h-4 w-4 text-indigo-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{hotel.name}</p>
                        {hotel.address && (
                          <p className="text-xs text-gray-400 mt-0.5">{hotel.address}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                      {hotel.code}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{hotel.city || "---"}</td>
                  <td className="px-6 py-4">
                    <Badge variant={hotel.isActive ? "success" : "danger"}>
                      {hotel.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEdit(hotel as Hotel)}
                        title="Edit hotel"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      {hotel.isActive && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(hotel as Hotel)}
                          title="Deactivate hotel"
                        >
                          <Trash2 className="h-4 w-4 text-rose-500" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden divide-y divide-gray-100">
          {hotels.map((hotel: any) => (
            <div key={hotel._id} className="p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
                    <Building2 className="h-4 w-4 text-indigo-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{hotel.name}</p>
                    <p className="text-xs text-gray-500">
                      <span className="font-mono bg-gray-100 px-1 rounded">{hotel.code}</span>
                      {hotel.city && <span className="ml-2">{hotel.city}</span>}
                    </p>
                  </div>
                </div>
                <Badge variant={hotel.isActive ? "success" : "danger"}>
                  {hotel.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
              {hotel.address && (
                <p className="text-xs text-gray-400 pl-12">{hotel.address}</p>
              )}
              <div className="flex gap-2 pl-12">
                <Button variant="outline" size="sm" onClick={() => openEdit(hotel as Hotel)}>
                  <Pencil className="h-3 w-3 mr-1" /> Edit
                </Button>
                {hotel.isActive && (
                  <Button variant="outline" size="sm" onClick={() => handleDelete(hotel as Hotel)}>
                    <Trash2 className="h-3 w-3 mr-1 text-rose-500" /> Deactivate
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        {hotels.length === 0 && (
          <div className="py-16 text-center text-gray-400">
            <Building2 className="h-10 w-10 mx-auto mb-3 text-gray-300" />
            <p className="font-medium">No hotels yet</p>
            <p className="text-sm mt-1">Create your first hotel to get started.</p>
          </div>
        )}
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editing ? "Edit Hotel" : "Add Hotel"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Hotel Name <span className="text-rose-500">*</span>
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Grand Palace Hotel"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Code <span className="text-rose-500">*</span>
            </label>
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. GPH"
              maxLength={10}
              required
            />
            <p className="text-xs text-gray-400 mt-1">Short unique identifier for the hotel</p>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">City</label>
            <Input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Cape Town"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Address</label>
            <Input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. 123 Beach Road, Sea Point"
            />
          </div>
          <div className="pt-4 flex justify-end gap-2 border-t border-gray-100">
            <Button type="button" variant="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || !name.trim() || !code.trim()}>
              {saving ? "Saving..." : editing ? "Update Hotel" : "Create Hotel"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
