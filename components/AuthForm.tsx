"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { UserRole } from "@/lib/types";

type AuthFormProps = { mode: "login" | "register" };

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>("buyer");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const base = {
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
    };
    const payload =
      mode === "register"
        ? {
            ...base,
            name: String(form.get("name") ?? ""),
            role,
            phone: String(form.get("phone") ?? ""),
            agency: String(form.get("agency") ?? ""),
          }
        : base;

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Something went wrong");
        return;
      }
      router.push("/properties");
      router.refresh();
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const isRegister = mode === "register";

  return (
    <main className="flex min-h-screen flex-col bg-[#f5f7fa]">
      <header className="flex items-center gap-2 px-6 py-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563a8] text-lg font-bold text-white">
          N
        </span>
        <span className="text-lg font-semibold text-[#12334a]">Nestwell</span>
      </header>

      <div className="flex flex-1 items-start justify-center px-4 py-8 sm:items-center">
        <div className="w-full max-w-md">
          <div className="mb-6 text-center">
            <h1 className="text-3xl font-semibold tracking-tight text-[#12334a]">
              {isRegister ? "Create your account" : "Welcome back"}
            </h1>
            <p className="mt-2 text-sm text-[#5b6b7b]">
              {isRegister
                ? "Find a home, save favorites, and talk to local agents."
                : "Sign in to pick up where you left off."}
            </p>
          </div>

          <form
            onSubmit={submit}
            className="space-y-4 rounded-xl border border-[#e2e8f0] bg-white p-6 shadow-sm"
          >
            {isRegister && (
              <div>
                <span className="mb-2 block text-sm font-medium text-[#162434]">
                  I am a
                </span>
                <div className="grid grid-cols-2 gap-3">
                  {(["buyer", "agent"] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setRole(option)}
                      aria-pressed={role === option}
                      className={`rounded-lg border px-3 py-3 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-[#2563a8]/40 ${
                        role === option
                          ? "border-[#2563a8] bg-[#eaf3fb] text-[#2563a8]"
                          : "border-[#e2e8f0] bg-white text-[#5b6b7b] hover:border-[#b8c8d8]"
                      }`}
                    >
                      {option === "buyer" ? "Buyer / Renter" : "Real estate agent"}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isRegister && (
              <div>
                <label htmlFor="name" className="mb-1 block text-sm font-medium text-[#162434]">
                  Full name
                </label>
                <input
                  id="name"
                  name="name"
                  required
                  minLength={2}
                  autoComplete="name"
                  className="w-full rounded-md border border-[#cbd5e1] px-3 py-2.5 text-sm outline-none focus:border-[#2563a8] focus:ring-2 focus:ring-[#2563a8]/20"
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-[#162434]">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className="w-full rounded-md border border-[#cbd5e1] px-3 py-2.5 text-sm outline-none focus:border-[#2563a8] focus:ring-2 focus:ring-[#2563a8]/20"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1 block text-sm font-medium text-[#162434]">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={isRegister ? 8 : 1}
                autoComplete={isRegister ? "new-password" : "current-password"}
                className="w-full rounded-md border border-[#cbd5e1] px-3 py-2.5 text-sm outline-none focus:border-[#2563a8] focus:ring-2 focus:ring-[#2563a8]/20"
              />
              {isRegister && (
                <p className="mt-1 text-xs text-[#5b6b7b]">At least 8 characters</p>
              )}
            </div>

            {isRegister && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="phone" className="mb-1 block text-sm font-medium text-[#162434]">
                    Phone <span className="font-normal text-[#5b6b7b]">(optional)</span>
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    autoComplete="tel"
                    className="w-full rounded-md border border-[#cbd5e1] px-3 py-2.5 text-sm outline-none focus:border-[#2563a8] focus:ring-2 focus:ring-[#2563a8]/20"
                  />
                </div>
                <div>
                  <label htmlFor="agency" className="mb-1 block text-sm font-medium text-[#162434]">
                    Agency <span className="font-normal text-[#5b6b7b]">(agents)</span>
                  </label>
                  <input
                    id="agency"
                    name="agency"
                    className="w-full rounded-md border border-[#cbd5e1] px-3 py-2.5 text-sm outline-none focus:border-[#2563a8] focus:ring-2 focus:ring-[#2563a8]/20"
                  />
                </div>
              </div>
            )}

            {error && (
              <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#2563a8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1b4d86] focus:outline-none focus:ring-2 focus:ring-[#2563a8]/40 disabled:opacity-60"
            >
              {loading ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-[#5b6b7b]">
            {isRegister ? "Already have an account? " : "New to Nestwell? "}
            <Link
              href={isRegister ? "/login" : "/register"}
              className="font-semibold text-[#2563a8] hover:underline"
            >
              {isRegister ? "Sign in" : "Create an account"}
            </Link>
          </p>

          <div className="mt-6 rounded-lg border border-[#e2e8f0] bg-white/70 px-4 py-3 text-center text-xs text-[#5b6b7b]">
            <p className="font-semibold text-[#12334a]">Demo accounts</p>
            <p className="mt-1">Buyer: buyer@example.com · Agent: agent@example.com</p>
            <p>Password: password123</p>
          </div>
        </div>
      </div>
    </main>
  );
}
