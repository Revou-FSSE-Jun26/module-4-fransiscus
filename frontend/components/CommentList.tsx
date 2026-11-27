"use client";

import React, { useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { toast } from "@/lib/toast";
import { useErrorHandler } from "@/hooks/useErrorHandler";
import { BaseButton } from "./shared/BaseButton";

export interface CardCommentItem {
  id: string;
  card_id?: string;
  author_id?: string;
  author_name?: string;
  content: string;
  created_at?: string;
}

interface CommentListProps {
  cardId: string;
  comments: CardCommentItem[];
  onCommentAdded: (comment: CardCommentItem) => void;
}

export function CommentList({ cardId, comments, onCommentAdded }: CommentListProps) {
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { handleError } = useErrorHandler();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;

    setSubmitting(true);
    try {
      const created = await apiClient<CardCommentItem>(`/cards/${cardId}/comments`, {
        method: "POST",
        body: { content: trimmed },
      });
      onCommentAdded(created);
      setContent("");
      toast.success("Komentar ditambahkan");
    } catch (err) {
      handleError(err, "Gagal mengirim komentar");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-slate-900">
        Komentar ({comments.length})
      </h3>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Tulis komentar..."
          aria-label="Tulis komentar"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
        />
        <BaseButton type="submit" size="sm" isLoading={submitting} disabled={!content.trim()}>
          Kirim
        </BaseButton>
      </form>

      {comments.length === 0 ? (
        <p className="text-xs text-slate-500">Belum ada komentar pada kartu ini.</p>
      ) : (
        <ul className="space-y-2">
          {comments.map((c) => (
            <li
              key={c.id}
              className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm"
            >
              <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
                <span className="font-medium text-slate-700">
                  {c.author_name || c.author_id || "Anggota Tim"}
                </span>
                {c.created_at ? (
                  <span>{new Date(c.created_at).toLocaleString("id-ID")}</span>
                ) : null}
              </div>
              <p className="text-slate-800">{c.content}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}