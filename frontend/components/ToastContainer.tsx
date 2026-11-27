"use client";

import React, { useEffect, useState } from "react";
import { toast, type ToastItem } from "@/lib/toast";

const STYLE_MAP: Record<ToastItem["type"], string> = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-900",
  error: "border-red-200 bg-red-50 text-red-900",
  loading: "border-blue-200 bg-blue-50 text-blue-900",
};

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    return toast.subscribe(setToasts);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[60] flex max-w-sm flex-col gap-2"
    >
      {toasts.map((item) => (
        <div
          key={item.id}
          role="status"
          className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-sm shadow-md ${STYLE_MAP[item.type]}`}
        >
          <span>{item.message}</span>
          <button
            type="button"
            aria-label="Tutup notifikasi"
            onClick={() => toast.dismiss(item.id)}
            className="text-xs font-semibold opacity-70 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}