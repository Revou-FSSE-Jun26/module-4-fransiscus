"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { toast } from "@/lib/toast";
import { useErrorHandler } from "@/hooks/useErrorHandler";
import {
  useDragAndDrop,
  type KanbanCardItem,
  type KanbanColumnItem,
} from "@/hooks/useDragAndDrop";
import { BaseButton } from "@/components/shared/BaseButton";
import { CardDetailModal } from "@/components/CardDetailModal";

interface BoardDetailPayload {
  id: string;
  title: string;
  columns?: KanbanColumnItem[];
}

export default function BoardDetailPage() {
  const params = useParams<{ id: string }>();
  const boardId = params?.id || "";

  const [boardTitle, setBoardTitle] = useState("Board Detail");
  const [newColumnTitle, setNewColumnTitle] = useState("");
  const [newCardTitleByCol, setNewCardTitleByCol] = useState<Record<string, string>>({});
  const [selectedCard, setSelectedCard] = useState<KanbanCardItem | null>(null);
  const [loading, setLoading] = useState(true);

  const { handleError } = useErrorHandler();
  const {
    columns,
    setColumns,
    draggedCardId,
    setDraggedCardId,
    moveCardOptimistic,
    isSyncing,
  } = useDragAndDrop([]);

  const loadBoard = useCallback(async () => {
    if (!boardId) return;
    setLoading(true);
    try {
      const board = await apiClient<BoardDetailPayload>(`/boards/${boardId}`);
      setBoardTitle(board.title || "Board Detail");
      setColumns(board.columns || []);
    } catch (err) {
      handleError(err, "Gagal memuat detail board");
    } finally {
      setLoading(false);
    }
  }, [boardId, handleError, setColumns]);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  const handleAddColumn = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newColumnTitle.trim();
    if (!trimmed) return;

    try {
      const nextOrder = (columns.length + 1) * 1000.0;
      const createdCol = await apiClient<KanbanColumnItem>(`/boards/${boardId}/columns`, {
        method: "POST",
        body: { title: trimmed, order: nextOrder },
      });
      setColumns([...columns, { ...createdCol, cards: createdCol.cards || [] }]);
      setNewColumnTitle("");
      toast.success("Kolom ditambahkan");
    } catch (err) {
      handleError(err, "Gagal menambahkan kolom");
    }
  };

  const handleAddCard = async (e: React.FormEvent, columnId: string) => {
    e.preventDefault();
    const rawTitle = (newCardTitleByCol[columnId] || "").trim();
    if (!rawTitle) return;

    try {
      const targetCol = columns.find((c) => c.id === columnId);
      const nextOrder = ((targetCol?.cards.length || 0) + 1) * 1000.0;
      const createdCard = await apiClient<KanbanCardItem>(`/columns/${columnId}/cards`, {
        method: "POST",
        body: { title: rawTitle, description: "", order: nextOrder },
      });

      const nextCols = columns.map((col) =>
        col.id === columnId
          ? { ...col, cards: [...col.cards, { ...createdCard, column_id: columnId }] }
          : col
      );
      setColumns(nextCols);
      setNewCardTitleByCol((prev) => ({ ...prev, [columnId]: "" }));
      toast.success("Kartu tugas dibuat");
    } catch (err) {
      handleError(err, "Gagal membuat kartu tugas");
    }
  };

  const handleCardUpdated = (updated: KanbanCardItem) => {
    setColumns(
      columns.map((col) => ({
        ...col,
        cards: col.cards.map((c) => (c.id === updated.id ? updated : c)),
      }))
    );
  };

  const handleCardDeleted = (cardId: string) => {
    setColumns(
      columns.map((col) => ({
        ...col,
        cards: col.cards.filter((c) => c.id !== cardId),
      }))
    );
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <a href="/" className="text-sm font-medium text-blue-600 hover:underline">
            ← Kembali
          </a>
          <h1 className="text-xl font-bold text-slate-900">{boardTitle}</h1>
          {isSyncing ? (
            <span className="text-xs text-slate-500">Menyimpan posisi...</span>
          ) : null}
        </div>

        <form onSubmit={handleAddColumn} className="flex gap-2">
          <input
            type="text"
            value={newColumnTitle}
            onChange={(e) => setNewColumnTitle(e.target.value)}
            placeholder="Judul kolom baru..."
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
          />
          <BaseButton type="submit" size="sm">
            + Kolom
          </BaseButton>
        </form>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Memuat papan...</p>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {columns.map((col) => (
            <div
              key={col.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedCardId) {
                  moveCardOptimistic(draggedCardId, col.id, col.cards.length);
                }
              }}
              className="w-72 shrink-0 rounded-xl border border-slate-200 bg-slate-100/80 p-3"
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-800">{col.title}</h2>
                <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs text-slate-700">
                  {col.cards.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {col.cards.map((card, idx) => (
                  <div
                    key={card.id}
                    draggable
                    onDragStart={() => setDraggedCardId(card.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.stopPropagation();
                      if (draggedCardId && draggedCardId !== card.id) {
                        moveCardOptimistic(draggedCardId, col.id, idx);
                      }
                    }}
                    onClick={() => setSelectedCard(card)}
                    className="cursor-pointer rounded-lg border border-slate-200 bg-white p-3 shadow-xs transition hover:border-blue-400"
                  >
                    <p className="text-sm font-medium text-slate-900">{card.title}</p>
                    {card.description ? (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                        {card.description}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>

              <form onSubmit={(e) => handleAddCard(e, col.id)} className="mt-3 flex gap-1.5">
                <input
                  type="text"
                  value={newCardTitleByCol[col.id] || ""}
                  onChange={(e) =>
                    setNewCardTitleByCol((prev) => ({ ...prev, [col.id]: e.target.value }))
                  }
                  placeholder="+ Tambah kartu..."
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
                />
                <BaseButton type="submit" size="sm">
                  Add
                </BaseButton>
              </form>
            </div>
          ))}
        </div>
      )}

      <CardDetailModal
        card={selectedCard}
        onClose={() => setSelectedCard(null)}
        onCardUpdated={handleCardUpdated}
        onCardDeleted={handleCardDeleted}
      />
    </section>
  );
}