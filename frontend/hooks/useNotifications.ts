"use client";

import { useCallback, useEffect, useState } from "react";
import { apiClient } from "@/lib/apiClient";

export interface NotificationItem {
  id: string;
  message: string;
  is_read: boolean;
  created_at?: string;
}

interface NotificationListPayload {
  items?: NotificationItem[];
  notifications?: NotificationItem[];
  unread_count?: number;
}

export function useNotifications(pollIntervalMs = 30000) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = useCallback(async () => {
    const hasToken =
      typeof window !== "undefined" && Boolean(localStorage.getItem("revotask_token"));
    if (!hasToken) return;

    setLoading(true);
    try {
      const data = await apiClient<NotificationListPayload | NotificationItem[]>(
        "/notifications?page=1&per_page=10"
      );
      const list = Array.isArray(data) ? data : data.items || data.notifications || [];
      setNotifications(list);

      if (!Array.isArray(data) && typeof data.unread_count === "number") {
        setUnreadCount(data.unread_count);
      } else {
        setUnreadCount(list.filter((n) => !n.is_read).length);
      }
    } catch {
      // Abaikan error polling latar belakang agar tidak mengganggu UI
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const timer = setInterval(fetchNotifications, pollIntervalMs);
    return () => clearInterval(timer);
  }, [fetchNotifications, pollIntervalMs]);

  return {
    notifications,
    unreadCount,
    loading,
    refreshNotifications: fetchNotifications,
  };
}