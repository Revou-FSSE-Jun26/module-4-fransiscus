"use client";

import { useCallback, useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { useErrorHandler } from "./useErrorHandler";

export interface KanbanCardItem {
  id: string;
  column_id: string;
  title: string;
  description?: string;
  order: number;
  assignee_id?: string | null;
}

export interface KanbanColumnItem {
  id: string;
  board_id?: string;
  title: string;
  order: number;
  cards: KanbanCardItem[];
}

export function useDragAndDrop(initialColumns: KanbanColumnItem[]) {
  const [columns, setColumns] = useState<KanbanColumnItem[]>(initialColumns);
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const { handleError } = useErrorHandler();

  const syncColumns = useCallback((nextColumns: KanbanColumnItem[]) => {
    setColumns(nextColumns);
  }, []);

  const moveCardOptimistic = useCallback(
    async (cardId: string, targetColumnId: string, targetIndex: number) => {
      const snapshot = columns.map((col) => ({
        ...col,
        cards: col.cards.map((c) => ({ ...c })),
      }));

      let movingCard: KanbanCardItem | undefined;
      for (const col of snapshot) {
        const found = col.cards.find((c) => c.id === cardId);
        if (found) {
          movingCard = { ...found };
          break;
        }
      }
      if (!movingCard) return;

      const updated = snapshot.map((col) => ({
        ...col,
        cards: col.cards.filter((c) => c.id !== cardId),
      }));

      const targetCol = updated.find((col) => col.id === targetColumnId);
      if (!targetCol) return;

      const clampedIndex = Math.max(0, Math.min(targetIndex, targetCol.cards.length));
      const prevCard = clampedIndex > 0 ? targetCol.cards[clampedIndex - 1] : undefined;
      const nextCard =
        clampedIndex < targetCol.cards.length ? targetCol.cards[clampedIndex] : undefined;

      let nextOrder = 1000.0;
      if (prevCard && nextCard) {
        nextOrder = (prevCard.order + nextCard.order) / 2;
      } else if (prevCard) {
        nextOrder = prevCard.order + 1000.0;
      } else if (nextCard) {
        nextOrder = Math.max(1.0, nextCard.order / 2);
      }

      const movedCard: KanbanCardItem = {
        ...movingCard,
        column_id: targetColumnId,
        order: nextOrder,
      };
      targetCol.cards.splice(clampedIndex, 0, movedCard);

      setColumns(updated);
      setIsSyncing(true);

      try {
        await apiClient(`/cards/${cardId}/position`, {
          method: "PATCH",
          body: {
            column_id: targetColumnId,
            order: nextOrder,
          },
        });
      } catch (err) {
        setColumns(snapshot);
        handleError(err, "Gagal memperbarui posisi kartu, posisi dikembalikan");
      } finally {
        setIsSyncing(false);
        setDraggedCardId(null);
      }
    },
    [columns, handleError]
  );

  return {
    columns,
    setColumns: syncColumns,
    draggedCardId,
    setDraggedCardId,
    moveCardOptimistic,
    isSyncing,
  };
}