"use client";

import { useSession } from "@/lib/useSession";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Building2,
  BedDouble,
  BarChart3,
  LogOut,
  Menu,
  X,
  Settings,
  Users,
} from "lucide-react";

export default function Sidebar() {
  const { user, logout } = useSession();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const isAdmin = user.role === "super_admin";

  const NavItem = ({
    href,
    icon: Icon,
    label,
  }: {
    href: string;
    icon: React.ElementType;
    label: string;
  }) => {
    const isActive = pathname === href || (href !== "/" && pathname.startsWith(href));
    return (
      <Link
        href={href}
        onClick={() => setMobileOpen(false)}
        className={cn(
          "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
          isActive
            ? "bg-indigo-50 text-indigo-700"
            : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
        )}
      >
        <Icon
          className={cn(
            "h-5 w-5",
            isActive ? "text-indigo-600" : "text-gray-500"
          )}
        />
        {label}
      </Link>
    );
  };

  const navContent = (
    <>
      <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-3 mt-2">
        Main
      </div>
      <NavItem href="/" icon={LayoutDashboard} label="Dashboard" />

      {isAdmin && (
        <>
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-3 mt-6">
            Admin
          </div>
          <NavItem href="/admin/hotels" icon={Building2} label="Hotels" />
          <NavItem href="/admin/rooms" icon={BedDouble} label="Rooms Setup" />
          <NavItem href="/admin/staff" icon={Users} label="Staff" />
          <NavItem href="/reports" icon={BarChart3} label="Reports" />
        </>
      )}

      <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-3 mt-6">
        Account
      </div>
      <NavItem href="/settings" icon={Settings} label="Settings" />
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-white border-r border-gray-200 fixed inset-y-0 z-20">
        <div className="p-6 border-b border-gray-100 flex items-center gap-2">
          <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
            L
          </div>
          <span className="text-xl font-bold text-gray-900 tracking-tight">
            LuxeRooms
          </span>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">{navContent}</nav>

        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="h-9 w-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user.name}
              </p>
              <p className="text-xs text-gray-500 truncate capitalize">
                {user.role.replace("_", " ")}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="mt-2 w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 z-30">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
            L
          </div>
          <span className="font-bold text-gray-900">LuxeRooms</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 text-gray-600"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-800/50 md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="absolute right-0 top-0 bottom-0 w-64 bg-white p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <nav className="space-y-2 mt-16">
              {navContent}
              <button
                onClick={logout}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 mt-4"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
