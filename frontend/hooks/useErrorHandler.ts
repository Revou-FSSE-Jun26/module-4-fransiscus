"use client";

import { useCallback } from "react";
import { ApiError, getErrorMessage } from "@/lib/errors";
import { toast } from "@/lib/toast";

export function useErrorHandler() {
  const handleError = useCallback(
    (error: unknown, fallbackMessage = "Terjadi kesalahan saat memproses permintaan") => {
      const message = getErrorMessage(error, fallbackMessage);
      toast.error(message);
      if (error instanceof ApiError && error.statusCode === 401 && typeof window !== "undefined") {
        localStorage.removeItem("revotask_token");
      }
      return message;
    },
    []
  );

  return { handleError };
}