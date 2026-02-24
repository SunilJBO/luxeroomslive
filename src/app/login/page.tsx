"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/lib/useSession";
import { useRouter } from "next/navigation";
import { Card, Button, Input } from "@/components/ui";
import { Lock, Loader2 } from "lucide-react";

export default function LoginPage() {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, user, isLoading } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) router.replace("/");
  }, [user, isLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length < 4) {
      setError("PIN must be at least 4 digits");
      return;
    }
    setLoading(true);
    setError("");
    const result = await login(pin);
    if (!result.success) {
      setError(result.error || "Invalid PIN");
      setPin("");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-2xl font-bold shadow-lg">
            L
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            LuxeRooms Live
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Hotel Operations Dashboard
          </p>
        </div>

        <Card className="p-8 shadow-xl border-0">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Enter your PIN
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <Input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  className="pl-10 text-center text-2xl tracking-[0.5em] font-mono"
                  placeholder="------"
                  value={pin}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                    setPin(val);
                    setError("");
                  }}
                  autoFocus
                />
              </div>
            </div>

            {error && (
              <p className="text-sm text-rose-600 text-center">{error}</p>
            )}

            <div>
              <Button type="submit" className="w-full" size="lg" disabled={loading || pin.length < 4}>
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Sign in"}
              </Button>
            </div>

            <div className="text-xs text-center text-gray-500 bg-blue-50 p-2 rounded">
              Admin PIN: <b>000000</b> | Staff PIN: <b>1234</b>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
