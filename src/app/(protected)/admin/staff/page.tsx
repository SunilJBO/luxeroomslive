"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { useSession } from "@/lib/useSession";
import { Card, Badge, Button, Input, Select, Modal } from "@/components/ui";
import { Plus, Pencil, UserX, Users, ShieldCheck } from "lucide-react";

type User = {
  _id: Id<"users">;
  name: string;
  pin: string;
  role: string;
  assignedHotelIds?: Id<"hotels">[];
  isActive: boolean;
};

const ROLES = [
  { value: "super_admin", label: "Super Admin", variant: "secondary" as const },
  { value: "hotel_manager", label: "Hotel Manager", variant: "warning" as const },
  { value: "staff", label: "Staff", variant: "default" as const },
];

function getRoleBadge(role: string) {
  const match = ROLES.find((r) => r.value === role);
  return (
    <Badge variant={match?.variant || "default"}>
      {match?.label || role}
    </Badge>
  );
}

export default function AdminStaffPage() {
  const { token } = useSession();
  const users = useQuery(api.users.list, token ? { token } : "skip");
  const createUser = useMutation(api.users.create);
  const updateUser = useMutation(api.users.update);
  const deactivateUser = useMutation(api.users.deactivate);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Form state
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [role, setRole] = useState("staff");

  const openCreate = () => {
    setEditing(null);
    setName("");
    setPin("");
    setRole("staff");
    setError("");
    setModalOpen(true);
  };

  const openEdit = (user: User) => {
    setEditing(user);
    setName(user.name);
    setPin(user.pin);
    setRole(user.role);
    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    setError("");
  };

  const validatePin = (value: string): boolean => {
    if (!/^\d+$/.test(value)) return false;
    if (value.length < 4 || value.length > 6) return false;
    return true;
  };

  const handlePinChange = (value: string) => {
    // Only allow digits
    const digits = value.replace(/\D/g, "").slice(0, 6);
    setPin(digits);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !name.trim()) return;

    if (!validatePin(pin)) {
      setError("PIN must be 4-6 digits (numbers only)");
      return;
    }

    setSaving(true);
    setError("");
    try {
      if (editing) {
        await updateUser({
          token,
          userId: editing._id,
          name: name.trim(),
          pin,
          role,
        });
      } else {
        await createUser({
          token,
          name: name.trim(),
          pin,
          role,
        });
      }
      closeModal();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "An error occurred";
      if (message.includes("PIN already in use")) {
        setError("This PIN is already in use. Please choose a different one.");
      } else {
        setError(editing ? "Failed to update user" : "Failed to create user");
      }
    }
    setSaving(false);
  };

  const handleDeactivate = async (user: User) => {
    if (!token) return;
    if (!confirm(`Deactivate "${user.name}"? They will no longer be able to log in.`))
      return;
    try {
      await deactivateUser({ token, userId: user._id });
    } catch {
      alert("Failed to deactivate user");
    }
  };

  if (!users) {
    return (
      <div className="p-10 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    );
  }

  const activeUsers = users.filter((u: any) => u.isActive);
  const inactiveUsers = users.filter((u: any) => !u.isActive);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Staff Management</h1>
          <p className="text-gray-500 text-sm">
            Manage user accounts and access roles
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Add Staff
        </Button>
      </div>

      {/* Active Users */}
      <Card className="overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-indigo-500" />
            Active Users
            <Badge variant="secondary">{activeUsers.length}</Badge>
          </h2>
        </div>

        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left px-6 py-3 font-semibold text-gray-600">
                  Name
                </th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">
                  PIN
                </th>
                <th className="text-left px-6 py-3 font-semibold text-gray-600">
                  Role
                </th>
                <th className="text-right px-6 py-3 font-semibold text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {activeUsers.map((user: any) => (
                <tr
                  key={user._id}
                  className="hover:bg-gray-50/50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium text-gray-900">
                        {user.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-mono text-sm bg-gray-100 px-2.5 py-1 rounded tracking-widest">
                      {user.pin}
                    </span>
                  </td>
                  <td className="px-6 py-4">{getRoleBadge(user.role)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEdit(user as User)}
                        title="Edit user"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeactivate(user as User)}
                        title="Deactivate user"
                      >
                        <UserX className="h-4 w-4 text-rose-500" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {activeUsers.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-gray-400">
                    No active users
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden divide-y divide-gray-100">
          {activeUsers.map((user: any) => (
            <div key={user._id} className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm flex-shrink-0">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{user.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded tracking-widest">
                        {user.pin}
                      </span>
                      {getRoleBadge(user.role)}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 pl-12">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openEdit(user as User)}
                >
                  <Pencil className="h-3 w-3 mr-1" /> Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeactivate(user as User)}
                >
                  <UserX className="h-3 w-3 mr-1 text-rose-500" /> Deactivate
                </Button>
              </div>
            </div>
          ))}
          {activeUsers.length === 0 && (
            <div className="py-12 text-center text-gray-400 text-sm">
              No active users
            </div>
          )}
        </div>
      </Card>

      {/* Inactive Users */}
      {inactiveUsers.length > 0 && (
        <Card className="overflow-hidden opacity-75">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
            <h2 className="font-semibold text-gray-500 flex items-center gap-2">
              <Users className="h-4 w-4 text-gray-400" />
              Inactive Users
              <Badge variant="outline">{inactiveUsers.length}</Badge>
            </h2>
          </div>

          {/* Desktop */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-gray-100">
                {inactiveUsers.map((user: any) => (
                  <tr key={user._id} className="text-gray-400">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 font-bold text-sm">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <span>{user.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <span className="font-mono text-xs">
                        {user.pin}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      <Badge variant="outline">
                        {ROLES.find((r) => r.value === user.role)?.label || user.role}
                      </Badge>
                    </td>
                    <td className="px-6 py-3 text-right">
                      <Badge variant="danger">Inactive</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile */}
          <div className="md:hidden divide-y divide-gray-100">
            {inactiveUsers.map((user: any) => (
              <div key={user._id} className="p-4 flex items-center justify-between text-gray-400">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-sm">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm">{user.name}</p>
                    <p className="text-xs font-mono">{user.pin}</p>
                  </div>
                </div>
                <Badge variant="danger">Inactive</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editing ? "Edit Staff Member" : "Add Staff Member"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-md px-4 py-3">
              {error}
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. John Smith"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              PIN <span className="text-rose-500">*</span>
            </label>
            <Input
              value={pin}
              onChange={(e) => handlePinChange(e.target.value)}
              placeholder="4-6 digit PIN"
              className="font-mono tracking-widest text-lg"
              inputMode="numeric"
              pattern="\d{4,6}"
              maxLength={6}
              required
            />
            <p className="text-xs text-gray-400 mt-1">
              Must be 4-6 digits. Used to log in to the system.
            </p>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Role <span className="text-rose-500">*</span>
            </label>
            <Select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
            >
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </Select>
            <div className="mt-2 text-xs text-gray-400 space-y-1">
              <p>
                <strong className="text-gray-500">Super Admin</strong> -- Full
                access to all hotels and settings
              </p>
              <p>
                <strong className="text-gray-500">Hotel Manager</strong> --
                Manage assigned hotels
              </p>
              <p>
                <strong className="text-gray-500">Staff</strong> -- View and
                update room statuses only
              </p>
            </div>
          </div>
          <div className="pt-4 flex justify-end gap-2 border-t border-gray-100">
            <Button type="button" variant="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saving || !name.trim() || !validatePin(pin)}
            >
              {saving
                ? "Saving..."
                : editing
                  ? "Update Staff"
                  : "Create Staff"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
