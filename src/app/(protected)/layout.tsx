import AuthGuard from "@/components/auth/AuthGuard";
import Sidebar from "@/components/layout/Sidebar";
import { ReactNode } from "react";

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <div className="min-h-screen flex bg-gray-50">
        <Sidebar />
        <main className="flex-1 md:ml-64 p-4 md:p-8 pt-20 md:pt-8">
          {children}
        </main>
      </div>
    </AuthGuard>
  );
}
