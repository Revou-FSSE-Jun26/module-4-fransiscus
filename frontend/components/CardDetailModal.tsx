"use client";

import React, { useEffect, useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { toast } from "@/lib/toast";
import { useErrorHandler } from "@/hooks/useErrorHandler";
import type { KanbanCardItem } from "@/hooks/useDragAndDrop";
import { BaseModal } from "./shared/BaseModal";
import { BaseButton } from "./shared/BaseButton";
import { CommentList, type CardCommentItem } from "./CommentList";

interface CardDetailModalProps {
  card: KanbanCardItem | null;
  onClose: () => void;
  onCardUpdated: (updated: KanbanCardItem) => void;
  onCardDeleted: (cardId: string) => void;
}

export function CardDetailModal({
  card,
  onClose,
  onCardUpdated,
  onCardDeleted,
}: CardDetailModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [comments, setComments] = useState<CardCommentItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { handleError } = useErrorHandler();

  useEffect(() => {
    if (!card) return;
    setTitle(card.title);
    setDescription(card.description || "");
    setComments([]);

    apiClient<CardCommentItem[] | { items?: CardCommentItem[] }>(`/cards/${card.id}/comments`)
      .then((res) => {
        setComments(Array.isArray(res) ? res : res.items || []);
      })
      .catch(() => {
        setComments([]);
      });
  }, [card]);

  if (!card) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSaving(true);
    try {
      const updated = await apiClient<KanbanCardItem>(`/cards/${card.id}`, {
        method: "PATCH",
        body: {
          title: title.trim(),
          description: description.trim(),
        },
      });
      onCardUpdated({ ...card, ...updated, title: title.trim(), description: description.trim() });
      toast.success("Detail kartu disimpan");
      onClose();
    } catch (err) {
      handleError(err, "Gagal menyimpan perubahan kartu");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiClient(`/cards/${card.id}`, { method: "DELETE" });
      onCardDeleted(card.id);
      toast.success("Kartu dihapus");
      onClose();
    } catch (err) {
      handleError(err, "Gagal menghapus kartu");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <BaseModal
      isOpen={Boolean(card)}
      onClose={onClose}
      title="Detail Kartu"
      maxWidthClass="max-w-xl"
      footer={
        <>
          <BaseButton
            variant="danger"
            size="sm"
            onClick={handleDelete}
            isLoading={deleting}
          >
            Hapus Kartu
          </BaseButton>
          <BaseButton variant="secondary" size="sm" onClick={onClose}>
            Batal
          </BaseButton>
          <BaseButton
            type="submit"
            form="card-detail-form"
            size="sm"
            isLoading={saving}
          >
            Simpan
          </BaseButton>
        </>
      }
    >
      <form id="card-detail-form" onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Judul Kartu</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Deskripsi</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </form>

      <div className="mt-5 border-t border-slate-200 pt-4">
        <CommentList
          cardId={card.id}
          comments={comments}
          onCommentAdded={(newComment) => setComments((prev) => [...prev, newComment])}
        />
      </div>
    </BaseModal>
  );
}