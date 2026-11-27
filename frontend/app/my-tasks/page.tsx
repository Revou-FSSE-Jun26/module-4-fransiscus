"use client";

import React, { useEffect, useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { useErrorHandler } from "@/hooks/useErrorHandler";
import type { KanbanCardItem } from "@/hooks/useDragAndDrop";
import { BaseBadge } from "@/components/shared/BaseBadge";

export default function MyTasksPage() {
  const [tasks, setTasks] = useState<KanbanCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { handleError } = useErrorHandler();

  useEffect(() => {
    apiClient<KanbanCardItem[] | { items?: KanbanCardItem[]; tasks?: KanbanCardItem[] }>(
      "/cards?mine=true"
    )
      .then((res) => {
        const list = Array.isArray(res) ? res : res.items || res.tasks || [];
        setTasks(list);
      })
      .catch((err) => handleError(err, "Gagal memuat daftar tugas saya"))
      .finally(() => setLoading(false));
  }, [handleError]);

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">My Tasks</h1>
      {loading ? (
        <p className="text-sm text-slate-500">Memuat tugas...</p>
      ) : tasks.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          Belum ada tugas yang ditugaskan kepada Anda.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4"
            >
              <div>
                <p className="font-medium text-slate-900">{task.title}</p>
                {task.description ? (
                  <p className="text-xs text-slate-500">{task.description}</p>
                ) : null}
              </div>
              <BaseBadge variant="info">Assigned</BaseBadge>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}