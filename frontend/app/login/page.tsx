"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { toast } from "@/lib/toast";
import { useErrorHandler } from "@/hooks/useErrorHandler";
import { BaseButton } from "@/components/shared/BaseButton";

interface AuthResponse {
  access_token?: string;
  token?: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { handleError } = useErrorHandler();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiClient<AuthResponse>("/auth/login", {
        method: "POST",
        body: { email: email.trim(), password },
      });
      const jwtToken = res.access_token || res.token;
      if (jwtToken && typeof window !== "undefined") {
        localStorage.setItem("revotask_token", jwtToken);
      }
      toast.success("Berhasil masuk ke RevoTask");
      router.push("/");
    } catch (err) {
      handleError(err, "Email atau password tidak valid");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="mb-1 text-xl font-bold text-slate-900">Masuk ke RevoTask</h1>
      <p className="mb-5 text-sm text-slate-600">Masukkan kredensial akun Anda.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <BaseButton type="submit" className="w-full" isLoading={loading}>
          Masuk
        </BaseButton>
      </form>

      <p className="mt-4 text-center text-xs text-slate-600">
        Belum punya akun?{" "}
        <a href="/register" className="font-medium text-blue-600 hover:underline">
          Daftar di sini
        </a>
      </p>
    </div>
  );
}