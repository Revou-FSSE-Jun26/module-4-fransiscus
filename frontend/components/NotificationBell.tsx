"use client";

import React, { useState } from "react";
import { useNotifications } from "@/hooks/useNotifications";
import { apiClient } from "@/lib/apiClient";
import { BaseBadge } from "./shared/BaseBadge";
import { BaseButton } from "./shared/BaseButton";

export function NotificationBell() {
  const { notifications, unreadCount, loading, refreshNotifications } = useNotifications();
  const [open, setOpen] = useState(false);

  const handleMarkAllRead = async () => {
    try {
      await apiClient("/notifications/read-all", { method: "PATCH" });
      await refreshNotifications();
    } catch {
      // Tetap biarkan UI aman jika endpoint belum aktif
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Notifikasi"
        onClick={() => setOpen((prev) => !prev)}
        className="relative inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        <span>🔔</span>
        <span>Notifikasi</span>
        {unreadCount > 0 ? (
          <BaseBadge variant="danger">{unreadCount}</BaseBadge>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 z-40 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
          <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-sm font-semibold text-slate-900">Notifikasi</span>
            <BaseButton variant="ghost" size="sm" onClick={handleMarkAllRead}>
              Tandai dibaca
            </BaseButton>
          </div>

          {loading && notifications.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-500">Memuat...</p>
          ) : notifications.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-500">Belum ada notifikasi</p>
          ) : (
            <ul className="max-h-64 space-y-2 overflow-y-auto">
              {notifications.map((item) => (
                <li
                  key={item.id}
                  className={`rounded-lg border p-2.5 text-xs ${
                    item.is_read
                      ? "border-slate-100 bg-slate-50 text-slate-600"
                      : "border-blue-100 bg-blue-50/60 font-medium text-slate-900"
                  }`}
                >
                  {item.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}