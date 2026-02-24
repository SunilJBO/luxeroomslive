export type RoomStatusType = "vacant_ready" | "occupied" | "vacant_dirty" | "ooo" | "blocked";

export const ROOM_STATUSES: {
  value: RoomStatusType;
  label: string;
  color: string;
  dotColor: string;
  borderColor: string;
}[] = [
  { value: "vacant_ready", label: "Vacant / Ready", color: "bg-emerald-100 text-emerald-800 border-emerald-200", dotColor: "bg-emerald-500", borderColor: "border-l-emerald-500" },
  { value: "occupied", label: "Occupied", color: "bg-rose-100 text-rose-800 border-rose-200", dotColor: "bg-rose-500", borderColor: "border-l-rose-500" },
  { value: "vacant_dirty", label: "Dirty", color: "bg-amber-100 text-amber-800 border-amber-200", dotColor: "bg-amber-400", borderColor: "border-l-amber-500" },
  { value: "ooo", label: "Out of Order", color: "bg-slate-200 text-slate-700 border-slate-300", dotColor: "bg-gray-400", borderColor: "border-l-gray-400" },
  { value: "blocked", label: "Blocked", color: "bg-purple-100 text-purple-800 border-purple-200", dotColor: "bg-purple-500", borderColor: "border-l-purple-500" },
];

export function getStatusConfig(status: string) {
  return ROOM_STATUSES.find((s) => s.value === status) || ROOM_STATUSES[0];
}

export function getRoomDotClass(status: string): string {
  switch (status) {
    case "vacant_ready": return "bg-emerald-500 text-white hover:bg-emerald-600 shadow-sm";
    case "occupied": return "bg-rose-500 text-white hover:bg-rose-600 shadow-sm";
    case "vacant_dirty": return "bg-amber-400 text-amber-950 hover:bg-amber-500 shadow-sm";
    case "ooo":
    case "blocked": return "bg-gray-400 text-white hover:bg-gray-500 shadow-sm";
    default: return "bg-gray-100 text-gray-500";
  }
}
