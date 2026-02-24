"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useSession } from "@/lib/useSession";
import { Card, Badge, Button, Input, Select } from "@/components/ui";
import { User, KeyRound, Building2, LogOut, Check, Shield } from "lucide-react";

const ROLE_LABELS: Record<string, { label: string; variant: "secondary" | "warning" | "default" }> = {
  super_admin: { label: "Super Admin", variant: "secondary" },
  hotel_manager: { label: "Hotel Manager", variant: "warning" },
  staff: { label: "Staff", variant: "default" },
};

export default function SettingsPage() {
  const { user, token, logout } = useSession();
  const hotels = useQuery(api.hotels.list);
  const updateProfile = useMutation(api.users.updateProfile);

  // Profile edit state
  const [editingName, setEditingName] = useState(false);
  const [name, setName] = useState("");
  const [namePin, setNamePin] = useState("");
  const [nameSaving, setNameSaving] = useState(false);
  const [nameError, setNameError] = useState("");
  const [nameSuccess, setNameSuccess] = useState(false);

  // PIN change state
  const [changingPin, setChangingPin] = useState(false);
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [pinSaving, setPinSaving] = useState(false);
  const [pinError, setPinError] = useState("");
  const [pinSuccess, setPinSuccess] = useState(false);

  // Preferences state
  const [defaultHotelId, setDefaultHotelId] = useState("");
  const [prefSaved, setPrefSaved] = useState(false);

  useEffect(() => {
    if (user) setName(user.name);
  }, [user]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("luxerooms_prefs");
      if (saved) {
        const prefs = JSON.parse(saved);
        setDefaultHotelId(prefs.defaultHotelId || "");
      }
    } catch { /* ignore */ }
  }, []);

  const handleNameSave = async () => {
    if (!token || !name.trim() || !namePin) return;
    setNameSaving(true);
    setNameError("");
    setNameSuccess(false);
    try {
      await updateProfile({ token, name: name.trim(), currentPin: namePin });
      setEditingName(false);
      setNamePin("");
      setNameSuccess(true);
      setTimeout(() => setNameSuccess(false), 3000);
    } catch (err: unknown) {
      setNameError(err instanceof Error ? err.message : "Failed to update name");
    }
    setNameSaving(false);
  };

  const handlePinChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (!/^\d{4,6}$/.test(newPin)) {
      setPinError("New PIN must be 4-6 digits");
      return;
    }
    if (newPin !== confirmPin) {
      setPinError("PINs do not match");
      return;
    }
    setPinSaving(true);
    setPinError("");
    setPinSuccess(false);
    try {
      await updateProfile({ token, currentPin, newPin });
      setChangingPin(false);
      setCurrentPin("");
      setNewPin("");
      setConfirmPin("");
      setPinSuccess(true);
      setTimeout(() => setPinSuccess(false), 3000);
    } catch (err: unknown) {
      setPinError(err instanceof Error ? err.message : "Failed to change PIN");
    }
    setPinSaving(false);
  };

  const handleDefaultHotelChange = (value: string) => {
    setDefaultHotelId(value);
    localStorage.setItem("luxerooms_prefs", JSON.stringify({ defaultHotelId: value }));
    setPrefSaved(true);
    setTimeout(() => setPrefSaved(false), 2000);
  };

  if (!user) return null;

  const roleConfig = ROLE_LABELS[user.role] || { label: user.role, variant: "default" as const };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 text-sm">
          Manage your account and preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column -- Profile & Security */}
        <div className="space-y-6">
          {/* Profile Card */}
          <Card className="overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2">
              <User className="h-4 w-4 text-indigo-500" />
              <h2 className="font-semibold text-gray-900">Profile</h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xl flex-shrink-0">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  {editingName ? (
                    <div className="space-y-2">
                      <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        autoFocus
                      />
                      <Input
                        type="password"
                        inputMode="numeric"
                        maxLength={6}
                        value={namePin}
                        onChange={(e) => setNamePin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        placeholder="Enter current PIN to confirm"
                        className="font-mono"
                      />
                      {nameError && (
                        <p className="text-sm text-rose-600">{nameError}</p>
                      )}
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          disabled={nameSaving || !name.trim() || !namePin}
                          onClick={handleNameSave}
                        >
                          {nameSaving ? "Saving..." : "Save"}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingName(false);
                            setName(user.name);
                            setNamePin("");
                            setNameError("");
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-lg font-semibold text-gray-900">{user.name}</p>
                        {nameSuccess && (
                          <span className="text-xs text-emerald-600 flex items-center gap-1">
                            <Check className="h-3 w-3" /> Updated
                          </span>
                        )}
                      </div>
                      <Badge variant={roleConfig.variant}>{roleConfig.label}</Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-2 block"
                        onClick={() => setEditingName(true)}
                      >
                        Edit Name
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* Security Card */}
          <Card className="overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-indigo-500" />
              <h2 className="font-semibold text-gray-900">Security</h2>
            </div>
            <div className="p-6 space-y-4">
              {changingPin ? (
                <form onSubmit={handlePinChange} className="space-y-3">
                  {pinError && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-md px-4 py-3">
                      {pinError}
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Current PIN
                    </label>
                    <Input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={currentPin}
                      onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="Enter current PIN"
                      className="font-mono tracking-widest"
                      required
                      autoFocus
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      New PIN
                    </label>
                    <Input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="4-6 digit PIN"
                      className="font-mono tracking-widest"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Confirm New PIN
                    </label>
                    <Input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={confirmPin}
                      onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="Re-enter new PIN"
                      className="font-mono tracking-widest"
                      required
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button
                      type="submit"
                      size="sm"
                      disabled={pinSaving || !currentPin || !newPin || !confirmPin}
                    >
                      {pinSaving ? "Updating..." : "Update PIN"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setChangingPin(false);
                        setCurrentPin("");
                        setNewPin("");
                        setConfirmPin("");
                        setPinError("");
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-700">Login PIN</p>
                    <p className="text-lg font-mono tracking-widest text-gray-400">
                      ****
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {pinSuccess && (
                      <span className="text-xs text-emerald-600 flex items-center gap-1">
                        <Check className="h-3 w-3" /> Updated
                      </span>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setChangingPin(true)}
                    >
                      Change PIN
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right Column -- Preferences & Session */}
        <div className="space-y-6">
          {/* Default Hotel Card */}
          <Card className="overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-indigo-500" />
              <h2 className="font-semibold text-gray-900">Default Hotel</h2>
            </div>
            <div className="p-6 space-y-3">
              <p className="text-sm text-gray-500">
                Choose which hotel to show first when opening the dashboard.
              </p>
              <div className="flex items-center gap-3">
                <Select
                  value={defaultHotelId}
                  onChange={(e) => handleDefaultHotelChange(e.target.value)}
                  className="flex-1"
                >
                  <option value="">No default (show all)</option>
                  {hotels?.map((h: any) => (
                    <option key={h._id} value={h._id}>
                      {h.name}
                    </option>
                  ))}
                </Select>
                {prefSaved && (
                  <span className="text-xs text-emerald-600 flex items-center gap-1 flex-shrink-0">
                    <Check className="h-3 w-3" /> Saved
                  </span>
                )}
              </div>
            </div>
          </Card>

          {/* Session Info Card */}
          <Card className="overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2">
              <Shield className="h-4 w-4 text-indigo-500" />
              <h2 className="font-semibold text-gray-900">Session</h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Logged in as</span>
                  <span className="text-sm font-medium text-gray-900">{user.name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Role</span>
                  <Badge variant={roleConfig.variant}>{roleConfig.label}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Access</span>
                  <span className="text-sm text-gray-700">
                    {user.role === "super_admin"
                      ? "All hotels"
                      : user.assignedHotelIds && user.assignedHotelIds.length > 0
                        ? `${user.assignedHotelIds.length} hotel(s)`
                        : "All hotels"}
                  </span>
                </div>
              </div>
              <div className="pt-3 border-t border-gray-100">
                <button
                  onClick={logout}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
