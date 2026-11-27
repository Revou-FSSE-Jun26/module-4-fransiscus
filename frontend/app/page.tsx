"use client";

import React, { useCallback, useEffect, useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { toast } from "@/lib/toast";
import { useErrorHandler } from "@/hooks/useErrorHandler";
import { BaseButton } from "@/components/shared/BaseButton";
import { BaseBadge } from "@/components/shared/BaseBadge";

interface BoardItem {
  id: string;
  title: string;
  created_at?: string;
}

export default function BoardsHomePage() {
  const [boards, setBoards] = useState<BoardItem[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const { handleError } = useErrorHandler();

  const loadBoards = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiClient<BoardItem[] | { items?: BoardItem[]; boards?: BoardItem[] }>(
        "/boards"
      );
      const list = Array.isArray(data) ? data : data.items || data.boards || [];
      setBoards(list);
    } catch (err) {
      handleError(err, "Gagal memuat daftar board");
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  useEffect(() => {
    loadBoards();
  }, [loadBoards]);

  const handleCreateBoard = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    setCreating(true);
    try {
      const created = await apiClient<BoardItem>("/boards", {
        method: "POST",
        body: { title: trimmed },
      });
      setBoards((prev) => [created, ...prev]);
      setTitle("");
      toast.success("Board baru berhasil dibuat");
    } catch (err) {
      handleError(err, "Gagal membuat board");
    } finally {
      setCreating(false);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Workspace Boards</h1>
          <p className="text-sm text-slate-600">
            Kelola papan proyek, kolom status, dan kartu tugas tim.
          </p>
        </div>

        <form onSubmit={handleCreateBoard} className="flex gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nama board baru..."
            required
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          />
          <BaseButton type="submit" isLoading={creating}>
            + Buat Board
          </BaseButton>
        </form>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Memuat daftar board...</p>
      ) : boards.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="text-sm text-slate-600">
            Belum ada board. Buat board pertama Anda menggunakan form di atas.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {boards.map((board) => (
            <a
              key={board.id}
              href={`/boards/${board.id}`}
              className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-400 hover:shadow"
            >
              <div className="mb-2 flex items-center justify-between">
                <BaseBadge variant="info">Board</BaseBadge>
                <span className="text-xs text-slate-400">Buka →</span>
              </div>
              <h2 className="text-lg font-semibold text-slate-900">{board.title}</h2>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}