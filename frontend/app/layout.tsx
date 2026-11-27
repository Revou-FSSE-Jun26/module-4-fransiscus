import "./globals.css";
import type { Metadata } from "next";
import React from "react";
import { ToastContainer } from "@/components/ToastContainer";
import { NotificationBell } from "@/components/NotificationBell";

export const metadata: Metadata = {
  title: "RevoTask — Project & Task Board",
  description: "Manajemen board, kolom, kartu, dan tugas RevoTask",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <nav className="flex items-center gap-5 text-sm font-medium">
              <a href="/" className="text-base font-bold text-blue-600">
                RevoTask
              </a>
              <a href="/" className="text-slate-700 hover:text-blue-600">
                Boards
              </a>
              <a href="/my-tasks" className="text-slate-700 hover:text-blue-600">
                My Tasks
              </a>
              <a href="/profile" className="text-slate-700 hover:text-blue-600">
                Profile
              </a>
            </nav>
            <div className="flex items-center gap-3">
              <NotificationBell />
              <a
                href="/login"
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Masuk
              </a>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
        <ToastContainer />
      </body>
    </html>
  );
}